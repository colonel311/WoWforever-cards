import type { CharacterProfile } from '../api/types'
import { classColor } from '../lib/classColors'
import { FactionAccent } from './FactionAccent'

interface CharacterHeaderProps {
  profile: CharacterProfile
}

export function CharacterHeader({ profile }: CharacterHeaderProps) {
  const specs = profile.talentTrees.map((t) => t.specName).filter(Boolean)
  const specLabel =
    profile.activeSpec ?? (specs.length > 0 ? specs.join(' / ') : 'No spec data')

  return (
    <header className="char-header panel">
      <div className="char-header-portrait">
        {profile.portraitUrl ? (
          <img src={profile.portraitUrl} alt="" width={96} height={96} />
        ) : (
          <div className="portrait-placeholder" aria-hidden />
        )}
        <FactionAccent faction={profile.faction} />
      </div>
      <div className="char-header-meta">
        <h1 className="char-name" style={{ color: classColor(profile.className) }}>
          {profile.displayName}
        </h1>
        {profile.guildName && <p className="char-guild">{profile.guildName}</p>}
        <p className="char-subline">
          Level {profile.level} {profile.race} {profile.className}
        </p>
        <p className="char-spec">Spec: {specLabel}</p>
        {profile.gearLevel != null && (
          <p className="gear-level" title="Average required level of equipped gear (not Blizzard item level)">
            Gear level ~{profile.gearLevel}
          </p>
        )}
      </div>
    </header>
  )
}