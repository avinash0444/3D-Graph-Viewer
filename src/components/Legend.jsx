import { useState } from 'react'

const TYPES = [
  { type: 'core', color: '#00f5ff', label: 'Core' },
  { type: 'framework', color: '#ff00ff', label: 'Framework' },
  { type: 'tool', color: '#ffb300', label: 'Tool' },
  { type: 'database', color: '#00e676', label: 'Database' },
  { type: 'service', color: '#7c4dff', label: 'Service' },
]

export default function Legend() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="fixed bottom-5 left-5 z-40" id="graph-legend">
      <div className="backdrop-blur-xl bg-[rgba(10,10,26,0.75)] border border-white/[0.08] rounded-xl overflow-hidden transition-all duration-300">
        {/* Header */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center gap-2 px-4 py-2.5 w-full text-left cursor-pointer hover:bg-white/[0.03] transition-colors"
          aria-label={collapsed ? 'Expand legend' : 'Collapse legend'}
        >
          <svg
            className={`w-3 h-3 text-white/40 transition-transform duration-300 ${collapsed ? '-rotate-90' : ''}`}
            fill="currentColor" viewBox="0 0 12 12"
          >
            <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-xs font-semibold uppercase tracking-wider text-white/40">Legend</span>
        </button>

        {/* Items */}
        <div
          className={`transition-all duration-300 overflow-hidden ${collapsed ? 'max-h-0 opacity-0' : 'max-h-60 opacity-100'}`}
        >
          <div className="px-4 pb-3 space-y-1.5">
            {TYPES.map(({ type, color, label }) => (
              <div key={type} className="flex items-center gap-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: color,
                    boxShadow: `0 0 6px ${color}60`,
                  }}
                />
                <span className="text-xs text-white/50">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
