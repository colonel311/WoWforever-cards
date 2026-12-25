/**
 * Ensures `.env.local` exists for Vite when running `npm run local`.
 */
import { existsSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const envLocal = join(repoRoot, '.env.local')

if (!existsSync(envLocal)) {
  writeFileSync(envLocal, 'VITE_API_BASE=http://localhost:8787\n', 'utf8')
  console.log('Created .env.local with VITE_API_BASE=http://localhost:8787')
}