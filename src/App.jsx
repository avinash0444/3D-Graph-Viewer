import GraphCanvas from './components/GraphCanvas'
import Sidebar from './components/Sidebar'
import SearchBar from './components/SearchBar'
import Legend from './components/Legend'
import HUD from './components/HUD'

export default function App() {
  return (
    <main id="app-root" role="application" aria-label="3D Graph Explorer">
      {/* 3D Graph — fills viewport at z-0 */}
      <GraphCanvas />

      {/* UI Overlays — float above the graph */}
      <HUD />
      <SearchBar />
      <Legend />
      <Sidebar />
    </main>
  )
}
