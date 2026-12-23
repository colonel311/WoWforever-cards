/** Browser calls your operator proxy (credentials stay server-side). */
export function isHostedApi(): boolean {
  return Boolean(import.meta.env.VITE_API_BASE?.trim())
}

/**
 * GitHub Pages portfolio build: no proxy, no token UI — demo data only.
 * Local `npm run dev` is not portfolio (operators can use BYO token or VITE_API_BASE).
 */
export function isPortfolioDemo(): boolean {
  if (isHostedApi()) return false
  if (import.meta.env.VITE_SHOW_TOKEN_UI === 'true') return false
  return import.meta.env.PROD
}

/** BYO token panel — local development / operator debugging only. */
export function showTokenUi(): boolean {
  if (isPortfolioDemo()) return false
  if (import.meta.env.VITE_SHOW_TOKEN_UI === 'true') return true
  return !isHostedApi()
}

export function requiresUserToken(): boolean {
  return !isHostedApi() && !isPortfolioDemo()
}