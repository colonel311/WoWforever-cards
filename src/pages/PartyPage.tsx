import { useCallback, useState } from 'react'
import { fetchCharacterBundle } from '../api/client'
import type { CharacterProfile } from '../api/types'
import { nameToSlug, isValidDisplayName } from '../lib/slug'
import {
  getPartySlots,
  setPartySlots,
  setStoredToken,
  type PartySlot,
} from '../lib/storage'
import { evaluatePartyMembers, buildSessionGuide, type PartyMemberState } from '../lib/party'
import { TokenSettings } from '../components/TokenSettings'
import { BattleNetLogin } from '../components/BattleNetLogin'
import { useBattleNetAuth } from '../hooks/useBattleNetAuth'
import { SyncBanner } from '../components/SyncBanner'
import { Banner } from '../components/Banner'
import { PartyCard } from '../components/PartyCard'
import { WhereToGoPanel } from '../components/WhereToGoPanel'
import { requiresUserToken, showTokenUi } from '../lib/apiMode'
import { cacheClearAll } from '../lib/cache'
import { normalizeAccessToken } from '../lib/normalizeToken'
import { checkRefreshAllowed, clearRefreshLog, recordRefresh } from '../lib/refreshLimit'
import { RegionSelector, readInitialRegion } from '../components/RegionSelector'
import type { BlizzardRegion } from '../api/regionConfig'

export function PartyPage() {
  const [region, setRegion] = useState<BlizzardRegion>(readInitialRegion)
  const auth = useBattleNetAuth(region)
  const token = auth.apiToken
  const [pinnedMe, setPinnedMe] = useState('')
  const [slots, setSlots] = useState<PartySlot[]>(getPartySlots)
  const [profiles, setProfiles] = useState<(CharacterProfile | null)[]>([null, null, null, null])
  const [pinnedProfile, setPinnedProfile] = useState<CharacterProfile | null>(null)
  const [loading, setLoading] = useState(false)
  const [syncedAt, setSyncedAt] = useState<number | null>(null)
  const [errors, setErrors] = useState<(string | null)[]>([null, null, null, null])
  const persistSlots = (next: PartySlot[]) => {
    setSlots(next)
    setPartySlots(next)
  }

  const refreshCheck = checkRefreshAllowed()

  const loadParty = useCallback(
    async (force?: boolean) => {
      if (requiresUserToken() && !token.trim()) return
      setLoading(true)
      const nextProfiles: (CharacterProfile | null)[] = []
      const nextErrors: (string | null)[] = []
      let latestSync = 0

      if (pinnedMe.trim()) {
        const slug = nameToSlug(pinnedMe)
        if (slug) {
          const res = await fetchCharacterBundle(slug, pinnedMe.trim(), token, {
            forceRefresh: force,
            region,
          })
          setPinnedProfile(res.profile)
          latestSync = Math.max(latestSync, res.syncedAt)
        }
      }

      for (let i = 0; i < slots.length; i++) {
        const name = slots[i].displayName.trim()
        if (!name || !isValidDisplayName(name)) {
          nextProfiles.push(null)
          nextErrors.push(name ? 'Use Firstname Surname format.' : null)
          continue
        }
        const slug = nameToSlug(name)!
        try {
          const res = await fetchCharacterBundle(slug, name, token, { forceRefresh: force, region })
          nextProfiles.push(res.profile)
          latestSync = Math.max(latestSync, res.syncedAt)
          if (res.profile.notFound) {
            nextErrors.push(res.notFoundMessage ?? 'Not found or below level 10.')
          } else {
            nextErrors.push(null)
          }
        } catch (e) {
          nextProfiles.push(null)
          nextErrors.push(e instanceof Error ? e.message : 'Error')
        }
      }

      setProfiles(nextProfiles)
      setErrors(nextErrors)
      setSyncedAt(latestSync || null)
      setLoading(false)
    },
    [token, slots, pinnedMe, region],
  )

  const memberStates: PartyMemberState[] = slots.map((s, i) => {
    const name = s.displayName.trim()
    if (!name) return { status: 'missing', displayName: '' }
    const p = profiles[i]
    if (!p) return { status: 'missing', displayName: name }
    if (p.notFound) return { status: 'not_found', displayName: name }
    if (p.level > 0 && p.level < 10) return { status: 'below_ten', displayName: name, level: p.level }
    if (p.level === 0 && p.notFound) return { status: 'not_found', displayName: name }
    return { status: 'ok', profile: p }
  })

  if (pinnedProfile && !pinnedProfile.notFound) {
    memberStates.unshift({ status: 'ok', profile: pinnedProfile })
  }

  const compatibility = evaluatePartyMembers(memberStates)
  const guide = buildSessionGuide(memberStates, compatibility)

  const handleForceRefresh = () => {
    const check = checkRefreshAllowed()
    if (!check.allowed) return
    recordRefresh()
    void loadParty(true)
  }

  return (
    <div className="page party-page">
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
            onPickCharacter={(name) => setPinnedMe(name)}
          />
          <RegionSelector region={region} onChange={setRegion} />
          {!auth.loggedInWithBattleNet && (
            <TokenSettings
              token={auth.byoToken}
              advanced
              onSave={(t) => {
                const normalized = normalizeAccessToken(t)
                setStoredToken(normalized)
                auth.setByoToken(normalized)
                clearRefreshLog()
                void cacheClearAll()
              }}
            />
          )}
        </>
      )}
      <div className="party-toolbar">
        <label className="pinned-me">
          Pinned “my” character
          <input
            className="input"
            value={pinnedMe}
            onChange={(e) => setPinnedMe(e.target.value)}
            placeholder="Firstname Surname"
          />
        </label>
        <button type="button" className="btn btn-gold" onClick={() => void loadParty()} disabled={loading}>
          Load party
        </button>
        <SyncBanner
          syncedAt={syncedAt}
          loading={loading}
          onRefresh={handleForceRefresh}
          refreshBlockedReason={refreshCheck.allowed ? null : refreshCheck.reason}
        />
      </div>

      <div className="party-grid">
        {pinnedProfile && (
          <PartyCard profile={pinnedProfile} displayName={pinnedMe} compact />
        )}
        {slots.map((slot, i) => (
          <div key={i} className="party-slot">
            <input
              className="input"
              aria-label={`Party member ${i + 1}`}
              value={slot.displayName}
              onChange={(e) => {
                const next = [...slots]
                next[i] = { displayName: e.target.value }
                persistSlots(next)
              }}
              placeholder="Lookup name"
            />
            <PartyCard
              profile={profiles[i]}
              displayName={slot.displayName}
              error={errors[i]}
              loading={loading}
              compact
            />
          </div>
        ))}
      </div>

      {compatibility.hardFail && (
        <Banner variant="error" title="Session blocked">
          <ul>
            {compatibility.hardFailReasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          {compatibility.factions.size > 1 && (
            <p>Swap to characters on the same faction to generate a session plan.</p>
          )}
        </Banner>
      )}

      {compatibility.warn && !compatibility.hardFail && (
        <Banner variant="warn" title="Compatibility warning">
          <ul>
            {compatibility.warnReasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </Banner>
      )}

      {guide && (
        <section className="panel session-guide">
          <h2>Play session guide</h2>
          <p className="session-headline">{guide.headline}</p>
          <p>
            <strong>Why:</strong> {guide.why}
          </p>
          <h3>Session shape</h3>
          <ol>
            {guide.sessionShape.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <p>
            <strong>Profession synergy:</strong> {guide.professionSynergy}
          </p>
          <p>
            <strong>Leveling tracker:</strong> {guide.levelingTracker}
          </p>
          <p>
            <strong>Fallback:</strong> {guide.fallback}
          </p>
          {guide.whereToGo && <WhereToGoPanel data={guide.whereToGo} />}
        </section>
      )}

      <footer className="attribution">
        <p>Data from Blizzard Battle.net API · Fan-made, not endorsed by Blizzard.</p>
      </footer>
    </div>
  )
}