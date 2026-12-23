/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE?: string
  readonly VITE_BNET_CLIENT_ID?: string
  readonly VITE_OAUTH_TOKEN_PROXY?: string
  readonly VITE_BLIZZARD_REGION?: string
  readonly VITE_SHOW_TOKEN_UI?: string
  readonly VITE_REFRESH_COOLDOWN_MS?: string
  readonly VITE_REFRESH_DAILY_MAX?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}