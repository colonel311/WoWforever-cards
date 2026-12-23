import { getActiveRegionConfig } from './blizzardConfig'

export type BlizzardErrorKind = 'auth' | 'not_found' | 'namespace' | 'rate_limit' | 'network' | 'other'

export class BlizzardApiError extends Error {
  readonly kind: BlizzardErrorKind
  readonly status: number
  readonly slug?: string
  readonly requestPath: string

  constructor(
    kind: BlizzardErrorKind,
    message: string,
    options: { status: number; slug?: string; requestPath: string },
  ) {
    super(message)
    this.name = 'BlizzardApiError'
    this.kind = kind
    this.status = options.status
    this.slug = options.slug
    this.requestPath = options.requestPath
  }
}

export class ApiAuthError extends BlizzardApiError {
  constructor(message: string, options: { status: number; slug?: string; requestPath: string }) {
    super('auth', message, options)
    this.name = 'ApiAuthError'
  }
}

export class CharacterNotFoundError extends BlizzardApiError {
  constructor(slug: string, requestPath: string, options?: { hintNoToken?: boolean }) {
    const { apiHost, profileNamespace } = getActiveRegionConfig()
    const parts = [
      `Blizzard returned 404 for Forever character slug "${slug}".`,
      options?.hintNoToken
        ? 'No bearer token was sent — Blizzard may return 404 instead of 401. Paste a client-credentials access_token and save.'
        : 'Usual causes: wrong slug (must be {name}-{surname}, lowercase hyphens), character under level 10, has not logged out once after hitting level 10, or wrong region (this app uses ' +
          `${apiHost} / ${profileNamespace}).`,
      `Request: ${requestPath}`,
    ]
    super('not_found', parts.join(' '), { status: 404, slug, requestPath })
    this.name = 'CharacterNotFoundError'
  }
}

export function messageForWrongNamespace(status: number): string | null {
  if (status !== 403 && status !== 401) return null
  const { apiHost, profileNamespace } = getActiveRegionConfig()
  return (
    `Blizzard returned ${status}. If you used retail namespace (profile-us) in curl, Forever needs ` +
    `${profileNamespace} on ${apiHost}. Wrong or closed namespaces often return 403.`
  )
}

export function messageForAuth(status: number, hadToken: boolean): string {
  if (!hadToken) {
    return 'Missing Battle.net bearer token. Get one with client credentials, paste only the access_token value, then save.'
  }
  return `Invalid or expired Battle.net token (HTTP ${status}). Request a new access_token; tokens expire after about an hour.`
}