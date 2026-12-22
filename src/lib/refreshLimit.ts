const LOG_KEY = 'wowforever.refreshLog'

export interface RefreshLimitConfig {
  cooldownMs: number
  dailyMax: number
}

export function getRefreshLimitConfig(): RefreshLimitConfig {
  const cooldown = Number(import.meta.env.VITE_REFRESH_COOLDOWN_MS)
  const daily = Number(import.meta.env.VITE_REFRESH_DAILY_MAX)
  return {
    cooldownMs: Number.isFinite(cooldown) && cooldown > 0 ? cooldown : 60 * 60 * 1000,
    dailyMax: Number.isFinite(daily) && daily > 0 ? daily : 8,
  }
}

interface RefreshLog {
  timestamps: number[]
}

function loadLog(): RefreshLog {
  try {
    const raw = localStorage.getItem(LOG_KEY)
    if (!raw) return { timestamps: [] }
    const parsed = JSON.parse(raw) as RefreshLog
    return Array.isArray(parsed.timestamps) ? parsed : { timestamps: [] }
  } catch {
    return { timestamps: [] }
  }
}

function saveLog(log: RefreshLog): void {
  localStorage.setItem(LOG_KEY, JSON.stringify(log))
}

function prune(timestamps: number[], now: number): number[] {
  const dayAgo = now - 24 * 60 * 60 * 1000
  return timestamps.filter((t) => t > dayAgo)
}

export interface RefreshCheck {
  allowed: boolean
  reason?: string
  retryAt?: number
  remainingToday?: number
}

export function checkRefreshAllowed(now = Date.now()): RefreshCheck {
  const { cooldownMs, dailyMax } = getRefreshLimitConfig()
  const timestamps = prune(loadLog().timestamps, now)

  if (timestamps.length >= dailyMax) {
    const oldest = Math.min(...timestamps)
    const retryAt = oldest + 24 * 60 * 60 * 1000
    return {
      allowed: false,
      retryAt,
      remainingToday: 0,
      reason: `Daily refresh limit (${dailyMax}) used. Next slot after ${new Date(retryAt).toLocaleString()}.`,
    }
  }

  const last = timestamps[timestamps.length - 1]
  if (last != null && now - last < cooldownMs) {
    const retryAt = last + cooldownMs
    return {
      allowed: false,
      retryAt,
      remainingToday: dailyMax - timestamps.length,
      reason: `Refresh cooldown — try again at ${new Date(retryAt).toLocaleString()}.`,
    }
  }

  return {
    allowed: true,
    remainingToday: dailyMax - timestamps.length,
  }
}

export function recordRefresh(now = Date.now()): void {
  const timestamps = prune(loadLog().timestamps, now)
  timestamps.push(now)
  saveLog({ timestamps })
}

/** For tests: reset browser refresh budget. */
export function clearRefreshLog(): void {
  localStorage.removeItem(LOG_KEY)
}