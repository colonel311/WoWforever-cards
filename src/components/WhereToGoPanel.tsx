import type { WhereToGoNext } from '../lib/suggestions'

export function WhereToGoPanel({ data }: { data: WhereToGoNext }) {
  return (
    <section className="panel where-next" aria-labelledby="where-next-heading">
      <h2 id="where-next-heading">Where to go next</h2>
      <div className="where-grid">
        <div>
          <h3>Gear upgrades</h3>
          <ul>
            {data.gearUpgrades.map((g) => (
              <li key={g.slot}>
                <strong>{g.label}</strong>
                <ul>
                  {g.sources.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Quests</h3>
          {data.questZone ? (
            <p>
              <strong>{data.questZone.zoneName}</strong> — {data.questZone.reason}
            </p>
          ) : (
            <p className="muted">No zone suggestion for this level.</p>
          )}
          <h3>Next dungeon</h3>
          {data.nextDungeon ? (
            <p>
              <strong>{data.nextDungeon.dungeonName}</strong>
              {data.nextDungeon.levelsIn > 0
                ? ` — ${data.nextDungeon.levelsIn} levels until min ${data.nextDungeon.minLevel}`
                : ` (bracket ${data.nextDungeon.minLevel}–${data.nextDungeon.maxLevel})`}
            </p>
          ) : (
            <p className="muted">No dungeon bracket matched.</p>
          )}
        </div>
        <div>
          <h3>Profession milestones</h3>
          {data.professionMilestones.length === 0 ? (
            <p className="muted">No upcoming milestones detected.</p>
          ) : (
            <ul>
              {data.professionMilestones.map((m) => (
                <li key={`${m.profession}-${m.skill}`}>
                  <strong>
                    {m.profession}: {m.title}
                  </strong>{' '}
                  ({m.current}/{m.skill}) — {m.note}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}