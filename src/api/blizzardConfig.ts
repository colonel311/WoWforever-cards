export {
  FOREVER_API_SMOKE_SLUG,
  buildCharacterProfilePath,
  buildCharacterProfileUrl,
  getDefaultRegion,
  getRegionConfig,
  type BlizzardRegion,
  type RegionConfig,
} from './regionConfig'
import { getRegionConfig } from './regionConfig'
import { getStoredRegion } from '../lib/regionStorage'

export function getActiveRegionConfig() {
  return getRegionConfig(getStoredRegion())
}