import { useEffect, useMemo, useState } from 'react'
import { buildWhereToGoNext } from '../lib/suggestions'
import {
  getActiveCharacter,
  getStoredCharacters,
  setActiveCharacter,
  setStoredCharacters,
  setStoredToken,
} from '../lib/storage'
import { useBattleNetAuth } from '../hooks/useBattleNetAuth'
import { BattleNetLogin } from '../components/BattleNetLogin'
import { isValidDisplayName } from '../lib/slug'
import { useCharacterProfile } from '../hooks/useCharacterProfile'
import { CharacterHeader } from '../components/CharacterHeader'
import { GearList } from '../components/GearList'
import { SyncBanner } from '../components/SyncBanner'
import { Banner } from '../components/Banner'
import { WhereToGoPanel } from '../components/WhereToGoPanel'
import { TokenSettings } from '../components/TokenSettings'
import { RegionSelector, readInitialRegion } from '../components/RegionSelector'
import { CharacterNotFoundPanel } from '../components/CharacterNotFoundPanel'
import type { BlizzardRegion } from '../api/regionConfig'
import { showTokenUi } from '../lib/apiMode'
import { cacheClearAll } from '../lib/cache'
import { normalizeAccessToken } from '../lib/normalizeToken'
import { checkRefreshAllowed, clearRefreshLog } from '../lib/refreshLimit'

export function MyCharacterPage() {
  const [region, setRegion] = useState<BlizzardRegion>(readInitialRegion)
  const auth = useBattleNetAuth(region)
  const [characters, setCharacters] = useState<string[]>(() => {
    const stored = getStoredCharacters()
    const active = getActiveCharacter()
    if (active && !stored.includes(active)) return [...stored, active]
    return stored.length ? stored : active ? [active] : []
  })
  const [active, setActive] = useState(getActiveCharacter)
  const [nameInput, setNameInput] = useState(active)
  useEffect(() => {
    if (active) setNameInput(active)
  }, [active])

  const displayName = active || nameInput
  const { profile, loading, error, notFoundDiagnostics, syncedAt, refresh } = useCharacterProfile(
    displayName,
    auth.apiToken,
    region,
  )
  const refreshCheck = checkRefreshAllowed()

  const suggestions = useMemo(
    () => (profile && !profile.notFound ? buildWhereToGoNext(profile) : null),
    [profile],
  )

  const saveToken = (t: string) => {
    const normalized = normalizeAccessToken(t)
    setStoredToken(normalized)
    auth.setByoToken(normalized)
    clearRefreshLog()
    void cacheClearAll()
  }

  const pickAccountCharacter = (name: string) => {
    setNameInput(name)
    setActive(name)
    setActiveCharacter(name)
    if (!characters.includes(name)) {
      const next = [...characters, name]
      setCharacters(next)
      setStoredCharacters(next)
    }
  }

  const addCharacter = () => {
    const name = nameInput.trim()
    if (!isValidDisplayName(name)) return
    const next = characters.includes(name) ? characters : [...characters, name]
    setCharacters(next)
    setStoredCharacters(next)
    setActive(name)
    setActiveCharacter(name)
  }

  const switchChar = (name: string) => {
    setActive(name)
    setActiveCharacter(name)
    setNameInput(name)
  }

  const removeChar = (name: string) => {
    const next = characters.filter((c) => c !== name)
    setCharacters(next)
    setStoredCharacters(next)
    if (active === name) {
      const fallback = next[0] ?? ''
      setActive(fallback)
      setActiveCharacter(fallback)
    }
  }

  return (
    <div className="page my-character">
      {showTokenUi() && (
        <>
          <BattleNetLogin
            oauthReady={auth.oauthReady}
            loggedIn={auth.loggedInWithBattleNet}
            battleTag={auth.userSession?.battleTag}
            onLogin={() => void auth.login()}
            onLogout={auth.logout}
            characters={auth.characters}
            charactersLoading={auth.charactersLoading}
            onPickCharacter={pickAccountCharacter}
          />
          <RegionSelector region={region} onChange={setRegion} />
          {!auth.loggedInWithBattleNet && (
            <TokenSettings token={auth.byoToken} onSave={saveToken} advanced />
          )}
        </>
      )}
      <SyncBanner
        syncedAt={syncedAt}
        loading={loading}
        onRefresh={refresh}
        refreshBlockedReason={refreshCheck.allowed ? null : refreshCheck.reason}
      />

      <section className="panel alt-tabs" aria-label="Character tabs">
        <div className="tabs">
          {characters.map((c) => (
            <button
              key={c}
              type="button"
              className={`tab ${c === active ? 'active' : ''}`}
              onClick={() => switchChar(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="name-entry">
          <label htmlFor="char-name">Firstname Surname</label>
          <input
            id="char-name"
            className="input"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Thrall Son of Durotan"
          />
          <button type="button" className="btn btn-gold" onClick={addCharacter}>
            Save / add alt
          </button>
          {active && (
            <button type="button" className="btn btn-ghost" onClick={() => removeChar(active)}>
              Remove active
            </button>
          )}
        </div>
      </section>

      {notFoundDiagnostics && profile?.notFound && (
        <CharacterNotFoundPanel diagnostics={notFoundDiagnostics} />
      )}
      {error && !notFoundDiagnostics && (
        <Banner variant="error" title="Could not load character">
          <p>{error}</p>
        </Banner>
      )}

      {loading && !profile && <p className="loading">Loading character from Blizzard…</p>}

      {profile && !profile.notFound && (
        <>
          <CharacterHeader profile={profile} />
          <div className="stage-layout">
            <div className="stage panel">
              {profile.renderUrl ? (
                <img
                  className="char-render"
                  src={profile.renderUrl}
                  alt={`${profile.displayName} render`}
                />
              ) : (
                <p className="muted">No character render available.</p>
              )}
            </div>
            <div className="gear-panel panel">
              <h2>Equipment</h2>
              <GearList equipment={profile.equipment} />
            </div>
          </div>

          <div className="stats-grid">
            <section className="panel">
              <h2>Stats</h2>
              {Object.keys(profile.statistics).length === 0 ? (
                <p className="muted">No combat stats returned.</p>
              ) : (
                <dl className="stat-dl">
                  {Object.entries(profile.statistics)
                    .slice(0, 12)
                    .map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                </dl>
              )}
            </section>
            <section className="panel">
              <h2>Professions</h2>
              {profile.professions.length === 0 ? (
                <p className="muted">No professions listed.</p>
              ) : (
                profile.professions.map((p) => {
                  const pct = p.max > 0 ? Math.min(100, (p.current / p.max) * 100) : 0
                  return (
                    <div key={p.name} className="prof-bar-wrap">
                      <span>
                        {p.name} {p.current}/{p.max}
                      </span>
                      <div className="bar-track" role="progressbar" aria-valuenow={p.current} aria-valuemax={p.max}>
                        <div className="bar-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })
              )}
            </section>
            <section className="panel">
              <h2>Talents</h2>
              {profile.talentTrees.map((t) => (
                <div key={t.specName}>
                  <h3>{t.specName}</h3>
                  <ul>
                    {t.loadouts.length === 0 ? (
                      <li className="muted">No loadouts</li>
                    ) : (
                      t.loadouts.map((l) => <li key={l}>{l}</li>)
                    )}
                  </ul>
                </div>
              ))}
            </section>
            <section className="panel">
              <h2>Activity</h2>
              <ul className="activity-list">
                <li>Experience: {profile.experience.toLocaleString()}</li>
                <li>Honorable kills: {profile.honorableKills.toLocaleString()}</li>
                <li>
                  Last login:{' '}
                  {profile.lastLogin
                    ? new Date(profile.lastLogin).toLocaleString()
                    : 'Unknown'}
                </li>
              </ul>
            </section>
          </div>

          {suggestions && <WhereToGoPanel data={suggestions} />}
        </>
      )}

      <footer className="attribution">
        <p>
          World of Warcraft, WoW Forever, and Blizzard Entertainment are trademarks of Blizzard
          Entertainment, Inc. This fan-made tool uses the Blizzard Battle.net API. Not affiliated with
          or endorsed by Blizzard.
        </p>
      </footer>
    </div>
  )
}