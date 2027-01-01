import { useCallback, useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { ScrollManager } from './ScrollManager'
import { SearchPalette } from './SearchPalette'
import { Link } from 'react-router-dom'
import { TrackSidebar } from '../track/TrackSidebar'
import { TopBar } from './TopBar'
import { useMediaQuery } from './useMediaQuery'
import { useTheme } from './theme'

const COLLAPSE_KEY = 'llms-sidebar-collapsed'

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === '1'
  } catch {
    return false
  }
}

function Brand({ onNavigate }: { onNavigate: () => void }) {
  return (
    <Link to="/" className="brand" onClick={onNavigate}>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 22 22" width="18" height="18">
          <rect className="bm-dot" x="2" y="4" width="10" height="5" rx="1.5" />
          <rect className="bm-dot" x="13.5" y="4" width="6.5" height="5" rx="1.5" />
          <rect className="bm-dot" x="2" y="13" width="6" height="5" rx="1.5" />
          <rect className="bm-dot heat" x="9.5" y="13" width="8" height="5" rx="1.5" />
        </svg>
      </span>
      <span>
        <span className="brand-name">Tokens to Agents</span>
        <span className="brand-sub">LLMs and language</span>
      </span>
    </Link>
  )
}

export function Layout() {
  const [theme, toggleTheme] = useTheme()
  const mobile = useMediaQuery('(max-width: 959px)')
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const [drawerAt, setDrawerAt] = useState<string | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const { pathname } = useLocation()
  const drawer = drawerAt === pathname // closes automatically on navigation

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((o) => !o)
      } else if (e.key === 'Escape') setDrawerAt(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const toggleSidebar = useCallback(() => {
    if (mobile) setDrawerAt((d) => (d === pathname ? null : pathname))
    else
      setCollapsed((c) => {
        try {
          localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1')
        } catch {
          /* ignore */
        }
        return !c
      })
  }, [mobile, pathname])

  const sidebarOpen = mobile ? drawer : !collapsed
  const closeDrawer = useCallback(() => setDrawerAt(null), [])

  return (
    <div className="app" data-sidebar={sidebarOpen ? 'open' : 'closed'} data-mobile={mobile ? 'true' : 'false'}>
      <a className="skip" href="#main">Skip to content</a>
      <TopBar theme={theme} onToggleTheme={toggleTheme} onToggleSidebar={toggleSidebar} sidebarOpen={sidebarOpen} onSearch={() => setSearchOpen(true)} />
      <aside id="sidebar" className="sidebar" aria-hidden={!sidebarOpen} inert={!sidebarOpen}>
        <TrackSidebar brand={<Brand onNavigate={closeDrawer} />} onNavigate={closeDrawer}>
          <p className="group-h">Reference</p>
          <ol className="modules">
            <li>
              <NavLink to="/glossary" className="nav-item nav-ref" onClick={closeDrawer}>
                <span className="t">Words</span>
              </NavLink>
            </li>
          </ol>
        </TrackSidebar>
      </aside>
      <div className="scrim" onClick={closeDrawer} aria-hidden="true" />
      <main id="main" className="main" tabIndex={-1}>
        <Outlet />
      </main>
      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      <ScrollManager />
    </div>
  )
}
