import { useCallback, useMemo, useRef, useEffect } from 'react'
import ForceGraph3D from 'react-force-graph-3d'
import * as THREE from 'three'
import graphData from '../data/graphData.json'
import useGraphStore from '../store/useGraphStore'

const TYPE_COLORS = {
  core: '#00f5ff',
  framework: '#ff00ff',
  tool: '#ffb300',
  database: '#00e676',
  service: '#7c4dff',
}

// Note: react-force-graph-3d bundles three internally, but we import THREE
// from the same bundle path for creating custom objects via nodeThreeObject.
// We use SpriteText-free approach: just colored spheres with glow.

export default function GraphCanvas() {
  const fgRef = useRef()
  const {
    activeNodeId,
    hoveredNodeId,
    highlightNodes,
    highlightLinks,
    searchQuery,
    setActiveNode,
    setHoveredNode,
    clearSelection,
  } = useGraphStore()

  // Deep clone graphData to avoid mutation issues with force simulation
  const data = useMemo(() => ({
    nodes: graphData.nodes.map(n => ({ ...n })),
    links: graphData.links.map(l => ({ ...l })),
  }), [])

  // Auto-fit on mount
  useEffect(() => {
    const fg = fgRef.current
    if (fg) {
      setTimeout(() => {
        fg.zoomToFit(1000, 80)
      }, 1500)
    }
  }, [])

  // Node click handler
  const handleNodeClick = useCallback((node) => {
    setActiveNode(node, graphData)
    // Zoom to the clicked node
    const fg = fgRef.current
    if (fg) {
      const distance = 120
      const distRatio = 1 + distance / Math.hypot(node.x, node.y, node.z)
      fg.cameraPosition(
        { x: node.x * distRatio, y: node.y * distRatio, z: node.z * distRatio },
        node,
        1200
      )
    }
  }, [setActiveNode])

  // Node hover handler
  const handleNodeHover = useCallback((node) => {
    setHoveredNode(node)
    document.body.style.cursor = node ? 'pointer' : 'default'
  }, [setHoveredNode])

  // Background click handler
  const handleBackgroundClick = useCallback(() => {
    clearSelection()
  }, [clearSelection])

  // Custom node rendering with glow
  const nodeThreeObject = useCallback((node) => {
    const isHighlighted = highlightNodes.size > 0 ? highlightNodes.has(node.id) : true
    const isHovered = hoveredNodeId === node.id
    const isActive = activeNodeId === node.id
    const isSearchMatch = searchQuery
      ? node.name.toLowerCase().includes(searchQuery.toLowerCase())
      : true

    const color = TYPE_COLORS[node.type] || '#ffffff'
    const baseSize = Math.max(3, Math.sqrt(node.connections || 1) * 2.5)
    const size = isHovered ? baseSize * 1.4 : isActive ? baseSize * 1.3 : baseSize
    const opacity = (!isHighlighted || !isSearchMatch) ? 0.12 : 1

    const group = new THREE.Group()

    // Core sphere
    const geometry = new THREE.SphereGeometry(size, 24, 24)
    const material = new THREE.MeshPhongMaterial({
      color: new THREE.Color(color),
      transparent: true,
      opacity: opacity,
      emissive: new THREE.Color(color),
      emissiveIntensity: isHovered ? 0.8 : isActive ? 0.6 : 0.3,
      shininess: 100,
    })
    const sphere = new THREE.Mesh(geometry, material)
    group.add(sphere)

    // Outer glow sprite
    if (opacity > 0.5) {
      const spriteMaterial = new THREE.SpriteMaterial({
        map: createGlowTexture(),
        color: new THREE.Color(color),
        transparent: true,
        opacity: isHovered ? 0.5 : isActive ? 0.4 : 0.2,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const sprite = new THREE.Sprite(spriteMaterial)
      const glowScale = size * (isHovered ? 5 : isActive ? 4.5 : 3.5)
      sprite.scale.set(glowScale, glowScale, 1)
      group.add(sprite)
    }

    // Ring for active node
    if (isActive) {
      const ringGeometry = new THREE.RingGeometry(size * 1.6, size * 1.8, 32)
      const ringMaterial = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color),
        transparent: true,
        opacity: 0.6,
        side: THREE.DoubleSide,
      })
      const ring = new THREE.Mesh(ringGeometry, ringMaterial)
      ring.lookAt(new THREE.Vector3(0, 0, 1))
      group.add(ring)
    }

    return group
  }, [highlightNodes, hoveredNodeId, activeNodeId, searchQuery])

  // Link styling
  const linkColor = useCallback((link) => {
    if (highlightLinks.size > 0 && highlightLinks.has(link)) {
      return 'rgba(255,255,255,0.5)'
    }
    if (highlightNodes.size > 0) {
      return 'rgba(255,255,255,0.03)'
    }
    return 'rgba(255,255,255,0.08)'
  }, [highlightLinks, highlightNodes])

  const linkWidth = useCallback((link) => {
    if (highlightLinks.size > 0 && highlightLinks.has(link)) {
      return (link.value || 1) * 0.4
    }
    return 0.3
  }, [highlightLinks])

  // Node label
  const nodeLabel = useCallback((node) => {
    return `<div style="
      background: rgba(10,10,26,0.9);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 8px;
      padding: 8px 12px;
      font-family: 'Inter', sans-serif;
      font-size: 12px;
      color: white;
      box-shadow: 0 4px 20px rgba(0,0,0,0.4);
      pointer-events: none;
    ">
      <div style="font-weight:600;color:${TYPE_COLORS[node.type]};margin-bottom:2px;">${node.name}</div>
      <div style="color:rgba(255,255,255,0.4);font-size:10px;text-transform:uppercase;letter-spacing:1px;">${node.type}</div>
    </div>`
  }, [])

  return (
    <div className="fixed inset-0 z-0" id="graph-canvas">
      <ForceGraph3D
        ref={fgRef}
        graphData={data}
        backgroundColor="#060612"
        showNavInfo={false}
        nodeThreeObject={nodeThreeObject}
        nodeThreeObjectExtend={false}
        onNodeClick={handleNodeClick}
        onNodeHover={handleNodeHover}
        onBackgroundClick={handleBackgroundClick}
        nodeLabel={nodeLabel}
        linkColor={linkColor}
        linkWidth={linkWidth}
        linkOpacity={0.6}
        linkDirectionalParticles={link =>
          highlightLinks.size > 0 && highlightLinks.has(link) ? 3 : 0
        }
        linkDirectionalParticleWidth={1.5}
        linkDirectionalParticleSpeed={0.005}
        linkDirectionalParticleColor={link => {
          const sourceId = typeof link.source === 'object' ? link.source.id : link.source
          const sourceNode = graphData.nodes.find(n => n.id === sourceId)
          return TYPE_COLORS[sourceNode?.type] || '#ffffff'
        }}
        d3AlphaDecay={0.02}
        d3VelocityDecay={0.3}
        warmupTicks={80}
        cooldownTicks={100}
      />
    </div>
  )
}

// Glow texture generator (cached)
let _glowTexture = null
function createGlowTexture() {
  if (_glowTexture) return _glowTexture
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const center = size / 2
  const gradient = ctx.createRadialGradient(center, center, 0, center, center, center)
  gradient.addColorStop(0, 'rgba(255,255,255,0.6)')
  gradient.addColorStop(0.2, 'rgba(255,255,255,0.3)')
  gradient.addColorStop(0.5, 'rgba(255,255,255,0.08)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  _glowTexture = new THREE.CanvasTexture(canvas)
  return _glowTexture
}
