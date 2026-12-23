import { NavLink, Route, Routes } from 'react-router-dom'
import { MyCharacterPage } from './pages/MyCharacterPage'
import { PartyPage } from './pages/PartyPage'
import { OAuthCallbackPage } from './pages/OAuthCallbackPage'

export default function App() {
  return (
    <div className="app-shell">
      <nav className="main-nav panel" aria-label="Main">
        <span className="brand">WoW Forever · Character Cards</span>
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          My Character
        </NavLink>
        <NavLink
          to="/party"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          Party Session Guide
        </NavLink>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<MyCharacterPage />} />
          <Route path="/party" element={<PartyPage />} />
          <Route path="/oauth/callback" element={<OAuthCallbackPage />} />
        </Routes>
      </main>
    </div>
  )
}