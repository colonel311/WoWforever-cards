import type { CharacterProfile } from '../api/types'
import { classColor } from '../lib/classColors'
import { FactionAccent } from './FactionAccent'

interface PartyCardProps {
  profile?: CharacterProfile | null
  displayName?: string
  loading?: boolean
  error?: string | null
  compact?: boolean
}

export function PartyCard({ profile, displayName, loading, error, compact }: PartyCardProps) {
  if (loading) {
    return <div className="party-card panel party-loading">Loading…</div>
  }
  if (error || profile?.notFound) {
    return (
      <div className="party-card panel party-error" role="alert">
        <span className="party-name">{displayName ?? 'Unknown'}</span>
        <p>{error ?? 'Not found or below level 10'}</p>
      </div>
    )
  }
  if (!profile) {
    return (
      <div className="party-card panel party-empty">
        <span className="muted">Enter Firstname Surname</span>
      </div>
    )
  }

  return (
    <div className={`party-card panel ${compact ? 'compact' : ''}`}>
      <div className="party-card-top">
        {profile.portraitUrl && (
          <img src={profile.portraitUrl} alt="" width={compact ? 40 : 56} height={compact ? 40 : 56} />
        )}
        <div>
          <span className="party-name" style={{ color: classColor(profile.className) }}>
            {profile.displayName}
            <FactionAccent faction={profile.faction} />
          </span>
          <span className="party-meta">
            Lv {profile.level} {profile.className}
          </span>
        </div>
      </div>
    </div>
  )
}