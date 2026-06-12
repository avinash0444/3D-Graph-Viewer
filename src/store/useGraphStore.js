import { create } from 'zustand'

const useGraphStore = create((set, get) => ({
  // State
  activeNodeId: null,
  activeNode: null,
  hoveredNodeId: null,
  highlightNodes: new Set(),
  highlightLinks: new Set(),
  searchQuery: '',
  sidebarOpen: false,

  // Actions
  setActiveNode: (node, graphData) => {
    if (!node) {
      set({ activeNodeId: null, activeNode: null, sidebarOpen: false, highlightNodes: new Set(), highlightLinks: new Set() })
      return
    }
    // Compute neighbor nodes and connected links
    const neighborNodes = new Set()
    const neighborLinks = new Set()
    neighborNodes.add(node.id)
    graphData.links.forEach(link => {
      const sourceId = typeof link.source === 'object' ? link.source.id : link.source
      const targetId = typeof link.target === 'object' ? link.target.id : link.target
      if (sourceId === node.id) {
        neighborNodes.add(targetId)
        neighborLinks.add(link)
      }
      if (targetId === node.id) {
        neighborNodes.add(sourceId)
        neighborLinks.add(link)
      }
    })
    set({
      activeNodeId: node.id,
      activeNode: node,
      sidebarOpen: true,
      highlightNodes: neighborNodes,
      highlightLinks: neighborLinks,
    })
  },

  setHoveredNode: (node) => set({ hoveredNodeId: node ? node.id : null }),

  clearSelection: () => set({
    activeNodeId: null,
    activeNode: null,
    sidebarOpen: false,
    highlightNodes: new Set(),
    highlightLinks: new Set(),
  }),

  setSearchQuery: (query) => set({ searchQuery: query }),
}))

export default useGraphStore
