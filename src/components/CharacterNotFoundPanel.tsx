import {
  MUSE_AUTH_DOC,
  README_TROUBLESHOOTING,
  SELF_HOST_DOC,
  buildNotFoundChecklist,
  type NotFoundDiagnostics,
} from '../lib/notFoundDiagnostics'
import { Banner } from './Banner'

interface CharacterNotFoundPanelProps {
  diagnostics: NotFoundDiagnostics
  compact?: boolean
}

export function CharacterNotFoundPanel({ diagnostics: d, compact }: CharacterNotFoundPanelProps) {
  const items = buildNotFoundChecklist(d)

  return (
    <Banner variant="error" title="Character not found in Blizzard API">
      {!compact && <p>{d.summaryUrl}</p>}
      <ul className="not-found-checklist">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className="not-found-links">
        <a href={README_TROUBLESHOOTING} target="_blank" rel="noreferrer">
          Terminal smoke test (README)
        </a>
        {' · '}
        <a href={SELF_HOST_DOC} target="_blank" rel="noreferrer">
          Self-hosting guide
        </a>
        {' · '}
        <a href={MUSE_AUTH_DOC} target="_blank" rel="noreferrer">
          Muse vs operator credentials
        </a>
      </p>
    </Banner>
  )
}