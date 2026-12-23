import { Banner } from './Banner'

const REPO = 'https://github.com/colonel311/WoWforever-cards'

export function PortfolioBanner() {
  return (
    <Banner variant="info" title="Portfolio demo — not live Blizzard API">
      <p>
        This GitHub Pages site shows <strong>sample data</strong> so you can explore the UI. To load real
        characters (e.g. Patrick Beefers), <strong>clone the repo</strong> and run locally with the included{' '}
        <code>proxy/server.mjs</code> — visitors only type character names; your Client ID and Secret stay in{' '}
        <code>.env</code> on your machine.
      </p>
      <p>
        <a href={REPO}>View source on GitHub</a> · See README → Self-hosting
      </p>
    </Banner>
  )
}