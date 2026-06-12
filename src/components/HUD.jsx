import graphData from '../data/graphData.json'

export default function HUD() {
  return (
    <>
      {/* Top-left: App Title */}
      <header className="fixed top-5 left-5 z-40" id="app-header">
        <h1 className="text-xl font-bold tracking-tight">
          <span className="text-white/90">3D Graph</span>{' '}
          <span
            className="text-transparent bg-clip-text bg-gradient-to-r from-[#00f5ff] to-[#7c4dff]"
            style={{ filter: 'drop-shadow(0 0 12px rgba(0,245,255,0.4))' }}
          >
            Explorer
          </span>
        </h1>
        <p className="text-[11px] text-white/25 mt-0.5 tracking-wide">
          Interactive Network Visualization
        </p>
      </header>

      {/* Bottom-right: Stats */}
      <div className="fixed bottom-5 right-5 z-40 flex items-center gap-3" id="graph-stats">
        <div className="backdrop-blur-xl bg-[rgba(10,10,26,0.65)] border border-white/[0.06] rounded-lg px-3 py-1.5 flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00f5ff]" />
            <span className="text-[11px] text-white/40 font-mono">{graphData.nodes.length} nodes</span>
          </div>
          <div className="w-px h-3 bg-white/10" />
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7c4dff]" />
            <span className="text-[11px] text-white/40 font-mono">{graphData.links.length} links</span>
          </div>
        </div>
      </div>
    </>
  )
}
