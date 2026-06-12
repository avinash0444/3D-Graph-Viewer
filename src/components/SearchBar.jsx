import { useEffect, useRef } from 'react'
import useGraphStore from '../store/useGraphStore'

export default function SearchBar() {
  const { searchQuery, setSearchQuery } = useGraphStore()
  const inputRef = useRef(null)

  useEffect(() => {
    const handleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  return (
    <div className="fixed top-5 left-1/2 -translate-x-1/2 z-40" id="search-bar">
      <div className="relative">
        {/* Search icon */}
        <svg
          className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30"
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" strokeLinecap="round" />
        </svg>

        <input
          ref={inputRef}
          id="graph-search-input"
          type="text"
          placeholder="Search nodes..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-72 sm:w-80 pl-10 pr-16 py-2.5 rounded-xl bg-[rgba(10,10,26,0.75)] backdrop-blur-xl border border-white/[0.08] text-sm text-white/90 placeholder:text-white/25 focus:outline-none focus:border-[#00f5ff]/40 focus:shadow-[0_0_20px_rgba(0,245,255,0.1)] transition-all"
          aria-label="Search graph nodes"
        />

        {/* Keyboard shortcut badge */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
          {searchQuery ? (
            <button
              onClick={() => setSearchQuery('')}
              className="text-white/30 hover:text-white/60 transition-colors cursor-pointer"
              aria-label="Clear search"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M1 1l12 12M13 1L1 13" />
              </svg>
            </button>
          ) : (
            <kbd className="text-[10px] text-white/20 bg-white/[0.06] border border-white/[0.08] px-1.5 py-0.5 rounded font-mono">
              Ctrl+K
            </kbd>
          )}
        </div>
      </div>
    </div>
  )
}
