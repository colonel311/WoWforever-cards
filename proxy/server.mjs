/**
 * Blizzard profile proxy — keeps CLIENT_SECRET server-side.
 *
 * Env:
 *   BLIZZARD_CLIENT_ID, BLIZZARD_CLIENT_SECRET (required)
 *   PORT (default 8787)
 *   ALLOWED_ORIGINS — comma-separated, e.g. https://you.github.io,http://localhost:5173
 *   PROXY_CACHE_TTL_MS — default 3600000 (1h)
 *   PROXY_MAX_REQUESTS_PER_MINUTE — default 40
 *   PROXY_MAX_FORCE_REFRESH_PER_DAY — default 8 per IP
 *
 */
import http from 'node:http'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..')

/** Load KEY=VALUE lines from repo `.env` when credentials are not already set. */
function loadRepoEnvIfNeeded() {
  if (process.env.BLIZZARD_CLIENT_ID && process.env.BLIZZARD_CLIENT_SECRET) return
  const path = join(repoRoot, '.env')
  if (!existsSync(path)) return
  const text = readFileSync(path, 'utf8')
  for (const line of text.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq === -1) continue
    const key = trimmed.slice(0, eq).trim()
    let val = trimmed.slice(eq + 1).trim()
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1)
    }
    if (process.env[key] === undefined) process.env[key] = val
  }
}

loadRepoEnvIfNeeded()

const PORT = Number(process.env.PORT) || 8787
const CLIENT_ID = process.env.BLIZZARD_CLIENT_ID
const CLIENT_SECRET = process.env.BLIZZARD_CLIENT_SECRET
const API_HOST = 'us.api.blizzard.com'
const CACHE_TTL_MS = Number(process.env.PROXY_CACHE_TTL_MS) || 60 * 60 * 1000
const MAX_PER_MINUTE = Number(process.env.PROXY_MAX_REQUESTS_PER_MINUTE) || 40
const MAX_FORCE_PER_DAY = Number(process.env.PROXY_MAX_FORCE_REFRESH_PER_DAY) || 8

const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS ?? 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('Set BLIZZARD_CLIENT_ID and BLIZZARD_CLIENT_SECRET')
  process.exit(1)
}

let cachedToken = null
let tokenExpires = 0

const responseCache = new Map()
const perMinute = new Map()
const forceRefreshLog = new Map()

async function getToken() {
  if (cachedToken && Date.now() < tokenExpires - 60_000) return cachedToken
  const creds = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')
  const res = await fetch('https://oauth.battle.net/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${creds}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  })
  if (!res.ok) throw new Error(`Token error ${res.status}`)
  const json = await res.json()
  cachedToken = json.access_token
  tokenExpires = Date.now() + (json.expires_in ?? 3600) * 1000
  return cachedToken
}

function clientIp(req) {
  const fwd = req.headers['x-forwarded-for']
  if (typeof fwd === 'string') return fwd.split(',')[0].trim()
  return req.socket.remoteAddress ?? 'unknown'
}

function corsOrigin(req) {
  const origin = req.headers.origin
  if (!origin) return ALLOWED_ORIGINS[0] ?? '*'
  if (ALLOWED_ORIGINS.includes(origin)) return origin
  return null
}

function bumpMinute(ip) {
  const now = Date.now()
  const windowStart = now - 60_000
  const arr = (perMinute.get(ip) ?? []).filter((t) => t > windowStart)
  arr.push(now)
  perMinute.set(ip, arr)
  return arr.length
}

function canForceRefresh(ip) {
  const now = Date.now()
  const dayAgo = now - 24 * 60 * 60 * 1000
  const arr = (forceRefreshLog.get(ip) ?? []).filter((t) => t > dayAgo)
  forceRefreshLog.set(ip, arr)
  return arr.length < MAX_FORCE_PER_DAY
}

function recordForceRefresh(ip) {
  const arr = forceRefreshLog.get(ip) ?? []
  arr.push(Date.now())
  forceRefreshLog.set(ip, arr)
}

function sendJson(res, status, body, origin) {
  const headers = { 'Content-Type': 'application/json' }
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin
    headers['Access-Control-Allow-Methods'] = 'GET, OPTIONS'
  }
  headers['Access-Control-Allow-Headers'] = 'Content-Type, X-Force-Refresh, Battlenet-Namespace'
  res.writeHead(status, headers)
  res.end(JSON.stringify(body))
}

const server = http.createServer(async (req, res) => {
  const origin = corsOrigin(req)

  if (req.method === 'OPTIONS') {
    if (!origin) {
      res.writeHead(403)
      res.end()
      return
    }
    res.writeHead(204, {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Force-Refresh, Battlenet-Namespace',
      'Access-Control-Max-Age': '86400',
    })
    res.end()
    return
  }

  if (req.method !== 'GET' || !req.url?.startsWith('/profile/')) {
    res.writeHead(404)
    res.end('Not found')
    return
  }

  if (!origin) {
    sendJson(res, 403, { error: 'Origin not allowed' }, null)
    return
  }

  const ip = clientIp(req)
  if (bumpMinute(ip) > MAX_PER_MINUTE) {
    sendJson(res, 429, { error: 'Too many requests' }, origin)
    return
  }

  const force = req.headers['x-force-refresh'] === '1'
  if (force) {
    if (!canForceRefresh(ip)) {
      sendJson(res, 429, { error: 'Daily force-refresh limit reached' }, origin)
      return
    }
    recordForceRefresh(ip)
  }

  const cacheKey = `${req.url}`
  if (!force) {
    const hit = responseCache.get(cacheKey)
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
      res.writeHead(hit.status, {
        'Content-Type': hit.contentType,
        'Access-Control-Allow-Origin': origin,
        'X-Proxy-Cache': 'HIT',
      })
      res.end(hit.body)
      return
    }
  }

  try {
    const token = await getToken()
    const upstream = new URL(`https://${API_HOST}${req.url}`)
    const upstreamRes = await fetch(upstream, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const body = Buffer.from(await upstreamRes.arrayBuffer())
    const contentType = upstreamRes.headers.get('content-type') ?? 'application/json'
    if (!force && upstreamRes.status === 200) {
      responseCache.set(cacheKey, {
        at: Date.now(),
        status: upstreamRes.status,
        contentType,
        body,
      })
    }
    res.writeHead(upstreamRes.status, {
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': origin,
      'X-Proxy-Cache': force ? 'BYPASS' : 'MISS',
    })
    res.end(body)
  } catch (e) {
    sendJson(res, 500, { error: String(e) }, origin)
  }
})

server.listen(PORT, () => {
  console.log(`Blizzard profile proxy on port ${PORT}`)
  console.log(`Allowed origins: ${ALLOWED_ORIGINS.join(', ')}`)
})