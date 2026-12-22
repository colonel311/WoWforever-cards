/** When set, browser talks to your proxy instead of Blizzard directly (no user token required). */
export function isHostedApi(): boolean {
  return Boolean(import.meta.env.VITE_API_BASE?.trim())
}

/** Show bring-your-own-token panel (local dev or debugging a hosted build). */
export function showTokenUi(): boolean {
  if (import.meta.env.VITE_SHOW_TOKEN_UI === 'true') return true
  return !isHostedApi()
}

export function requiresUserToken(): boolean {
  return !isHostedApi()
}