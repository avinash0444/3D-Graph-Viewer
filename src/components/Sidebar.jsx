import { useEffect, useRef } from 'react'
import useGraphStore from '../store/useGraphStore'
import graphData from '../data/graphData.json'

const TYPE_COLORS = {
  core: '#00f5ff',
  framework: '#ff00ff',
  tool: '#ffb300',
  database: '#00e676',
  service: '#7c4dff',
}

const STATUS_CONFIG = {
  active: { color: '#00e676', label: 'Active' },
  experimental: { color: '#ffb300', label: 'Experimental' },
  deprecated: { color: '#ff5252', label: 'Deprecated' },
}

export default function Sidebar() {
  const { activeNode, sidebarOpen, clearSelection, setActiveNode } = useGraphStore()
  const sidebarRef = useRef(null)

  // Close on Escape key
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') clearSelection() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [clearSelection])

  // Find connected nodes
  const connectedNodes = activeNode ? graphData.links
    .filter(l => l.source === activeNode.id || l.target === activeNode.id)
    .map(l => {
      const connectedId = l.source === activeNode.id ? l.target : l.source
      const node = graphData.nodes.find(n => n.id === connectedId)
      return { ...node, relationship: l.relationship, value: l.value }
    }) : []

  const handleConnectedClick = (nodeId) => {
    const node = graphData.nodes.find(n => n.id === nodeId)
    if (node) setActiveNode(node, graphData)
  }

  const typeColor = activeNode ? TYPE_COLORS[activeNode.type] : '#fff'
  const statusConfig = activeNode ? STATUS_CONFIG[activeNode.status] : null

  return (
    <aside
      ref={sidebarRef}
      id="node-detail-sidebar"
      role="complementary"
      aria-label="Node details"
      className={`fixed top-0 right-0 h-full z-50 transition-transform duration-500 ease-out
        ${ sidebarOpen ? 'translate-x-0' : 'translate-x-full' }`}
      style={{ width: 'min(400px, 90vw)' }}
    >
      {/* Inner content with glassmorphism */}
      <div className="h-full backdrop-blur-2xl bg-[rgba(10,10,26,0.88)] border-l border-white/[0.08] flex flex-col overflow-hidden">
        {/* Close button */}
        <button
          id="sidebar-close-btn"
          onClick={clearSelection}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] flex items-center justify-center text-white/60 hover:text-white transition-all cursor-pointer z-10"
          aria-label="Close sidebar"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M1 1l12 12M13 1L1 13" />
          </svg>
        </button>

        {activeNode && (
          <div className="flex-1 overflow-y-auto p-6 pt-8">
            {/* Node Type Badge */}
            <div className="mb-4">
              <span
                className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider"
                style={{
                  backgroundColor: `${typeColor}18`,
                  color: typeColor,
                  border: `1px solid ${typeColor}30`,
                  boxShadow: `0 0 12px ${typeColor}20`,
                }}
              >
                {activeNode.type}
              </span>
            </div>

            {/* Node Name */}
            <h2
              className="text-3xl font-bold mb-2 leading-tight"
              style={{ color: typeColor }}
            >
              {activeNode.name}
            </h2>

            {/* Status */}
            {statusConfig && (
              <div className="flex items-center gap-2 mb-5">
                <span
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ backgroundColor: statusConfig.color }}
                />
                <span className="text-sm text-white/50">{statusConfig.label}</span>
              </div>
            )}

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mb-5" />

            {/* Description */}
            <p className="text-sm text-white/70 leading-relaxed mb-6">
              {activeNode.description}
            </p>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-white/[0.04] rounded-xl p-4 border border-white/[0.06]">
                <div className="text-2xl font-bold text-white">{activeNode.connections}</div>
                <div className="text-xs text-white/40 mt-1">Connections</div>
              </div>
              <div className="bg-white/[0.04] rounded-xl p-4 border border-white/[0.06]">
                <div className="text-2xl font-bold text-white">{connectedNodes.length}</div>
                <div className="text-xs text-white/40 mt-1">Neighbors</div>
              </div>
            </div>

            {/* Connected Nodes */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white/30 mb-3">
                Connected Nodes
              </h3>
              <div className="space-y-2">
                {connectedNodes.map((cn) => (
                  <button
                    key={cn.id}
                    onClick={() => handleConnectedClick(cn.id)}
                    className="w-full flex items-center gap-3 p-3 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.05] hover:border-white/[0.12] transition-all text-left group cursor-pointer"
                  >
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{
                        backgroundColor: TYPE_COLORS[cn.type],
                        boxShadow: `0 0 8px ${TYPE_COLORS[cn.type]}60`,
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-white/80 group-hover:text-white truncate">
                        {cn.name}
                      </div>
                      <div className="text-xs text-white/30">{cn.relationship}</div>
                    </div>
                    {/* Value bar */}
                    <div className="w-12 h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${cn.value * 10}%`,
                          backgroundColor: TYPE_COLORS[cn.type],
                        }}
                      />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Bottom gradient fade */}
        <div className="h-16 bg-gradient-to-t from-[rgba(10,10,26,0.95)] to-transparent pointer-events-none" />
      </div>
    </aside>
  )
}
