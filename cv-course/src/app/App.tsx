import { Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { allEntries } from '../content/registry'
import { SPLIT_ROUTES } from '../content/redirects'
import { TrackContext } from '../track/context'
import { TrackHome } from '../track/TrackHome'
import { TrackPage } from '../track/TrackPage'
import { DeepOverview } from './DeepOverview'
import { Glossary } from './Glossary'
import { Home } from './Home'
import { Layout } from './Layout'
import { MiniToc } from './MiniToc'
import { NotFound } from './NotFound'
import { PageShell } from './PageShell'
import { SplitRedirect } from './SplitRedirect'
import { track } from './track'

export function App() {
  return (
    <TrackContext.Provider value={track}>
      <Suspense fallback={null}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            {allEntries.map((e) => (
              <Route key={e.path} path={e.path} element={<PageShell entry={e} />} />
            ))}
            {SPLIT_ROUTES.map((r) => (
              <Route key={r.from} path={r.from} element={<SplitRedirect parts={r.parts} />} />
            ))}
            <Route path="/deep/shelf" element={<DeepOverview group="shelf" />} />
            <Route path="/deep/fall" element={<DeepOverview group="fall" />} />
            <Route path="/deep/food" element={<DeepOverview group="food" />} />
            <Route path="/snowman" element={<TrackHome />} />
            {track.entries.map((e) => (
              <Route key={e.path} path={e.path} element={<TrackPage key={e.path} entry={e} aside={<MiniToc headings={e.headings} />} />} />
            ))}
            <Route path="/glossary" element={<Glossary />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </TrackContext.Provider>
  )
}
