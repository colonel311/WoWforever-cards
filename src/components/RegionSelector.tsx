import { getRegionConfig, type BlizzardRegion } from '../api/regionConfig'
import { cacheClearAll } from '../lib/cache'
import { getStoredRegion, setStoredRegion } from '../lib/regionStorage'

const OPTIONS: BlizzardRegion[] = ['us', 'eu', 'kr', 'tw']

interface RegionSelectorProps {
  region: BlizzardRegion
  onChange: (region: BlizzardRegion) => void
}

export function RegionSelector({ region, onChange }: RegionSelectorProps) {
  return (
    <div className="region-selector panel">
      <label htmlFor="bnet-region">Forever region</label>
      <select
        id="bnet-region"
        className="input"
        value={region}
        onChange={(e) => {
          const next = e.target.value as BlizzardRegion
          setStoredRegion(next)
          void cacheClearAll()
          onChange(next)
        }}
      >
        {OPTIONS.map((r) => {
          const cfg = getRegionConfig(r)
          return (
            <option key={r} value={r}>
              {cfg.label} — {cfg.profileNamespace}
            </option>
          )
        })}
      </select>
      <p className="hint">Americas use US. Characters are not shared across regions.</p>
    </div>
  )
}

export function readInitialRegion(): BlizzardRegion {
  return getStoredRegion()
}