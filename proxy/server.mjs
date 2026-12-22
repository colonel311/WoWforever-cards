/**
 * Optional tiny proxy: keeps BLIZZARD_CLIENT_SECRET off the browser.
 * Usage: BLIZZARD_CLIENT_ID=... BLIZZARD_CLIENT_SECRET=... node proxy/server.mjs
 * Point Vite at http://localhost:8787 via VITE_API_BASE or vite proxy config.
 */
import http from 'node:http'

const PORT = Number(process.env.PORT) || 8787
const CLIENT_ID = process.env.BLIZZARD_CLIENT_ID
const CLIENT_SECRET = process.env.BLIZZARD_CLIENT_SECRET
const API_HOST = 'us.api.blizzard.com'

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('Set BLIZZARD_CLIENT_ID and BLIZZARD_CLIENT_SECRET')
  process.exit(1)
}

let cachedToken = null
let tokenExpires = 0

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

const server = http.createServer(async (req, res) => {
  if (!req.url?.startsWith('/profile/')) {
    res.writeHead(404)
    res.end('Not found')
    return
  }
  try {
    const token = await getToken()
    const upstream = new URL(`https://${API_HOST}${req.url}`)
    const upstreamRes = await fetch(upstream, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const body = await upstreamRes.arrayBuffer()
    res.writeHead(upstreamRes.status, {
      'Content-Type': upstreamRes.headers.get('content-type') ?? 'application/json',
      'Access-Control-Allow-Origin': '*',
    })
    res.end(Buffer.from(body))
  } catch (e) {
    res.writeHead(500)
    res.end(String(e))
  }
})

server.listen(PORT, () => {
  console.log(`Blizzard profile proxy on http://localhost:${PORT}`)
})