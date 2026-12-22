interface SyncBannerProps {
  syncedAt: number | null
  loading?: boolean
  onRefresh: () => void
  refreshBlockedReason?: string | null
}

export function SyncBanner({ syncedAt, loading, onRefresh, refreshBlockedReason }: SyncBannerProps) {
  const dateLabel =
    syncedAt != null
      ? new Date(syncedAt).toLocaleString(undefined, {
          dateStyle: 'medium',
          timeStyle: 'short',
        })
      : null

  return (
    <div className="sync-banner">
      <span className="sync-text">
        {loading
          ? 'Syncing…'
          : dateLabel
            ? `Synced ${dateLabel} · Data from Blizzard`
            : 'Not synced yet'}
      </span>
      <button
        type="button"
        className="btn btn-gold btn-sm"
        onClick={onRefresh}
        disabled={loading || Boolean(refreshBlockedReason)}
        title={refreshBlockedReason ?? undefined}
      >
        Refresh
      </button>
      {refreshBlockedReason && (
        <span className="sync-limit-hint" role="status">
          {refreshBlockedReason}
        </span>
      )}
    </div>
  )
}