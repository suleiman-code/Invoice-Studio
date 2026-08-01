import { useState, useEffect, useRef } from 'react'

// Currency dropdown. Theme-aware so it renders correctly in light and dark editor modes.
export default function CustomSelect({ options, value, onChange, className, theme, darkMode = true }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const handle = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  const selected = options.find((c) => c.code === value) || options[0]
  const accent = theme?.accent || '#f97316'
  const textColor = darkMode ? '#ffffff' : '#1e293b'
  const menuBg = theme?.sidebarCard || (darkMode ? '#151f31' : '#ffffff')
  const border = theme?.borderColor || 'rgba(255,255,255,0.08)'
  const idleBorder = darkMode ? 'rgba(107,114,128,0.3)' : 'rgba(148,163,184,0.4)'

  return (
    <div ref={ref} className={`relative ${className || ''}`}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-2 bg-transparent py-2 text-sm focus:outline-none transition-colors"
        style={{ color: textColor, borderBottom: `1px solid ${idleBorder}` }}
      >
        {selected.flag && <span className="text-base leading-none">{selected.flag}</span>}
        <span className="font-mono">{selected.symbol}</span>
        <span>{selected.code}</span>
        <svg
          className={`ml-auto w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`}
          style={{ color: '#9ca3af' }}
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div
          className="absolute top-full left-0 right-0 mt-1 rounded-lg overflow-hidden z-50 border shadow-2xl animate-float-up max-h-56 overflow-y-auto scrollbar-sidebar"
          style={{ backgroundColor: menuBg, borderColor: border }}
        >
          {options.map((opt) => {
            const isActive = opt.code === value
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => { onChange(opt.code); setOpen(false) }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors"
                style={{
                  color: isActive ? accent : (darkMode ? '#d1d5db' : '#374151'),
                  backgroundColor: isActive ? `${accent}1a` : 'transparent',
                }}
                onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = darkMode ? 'rgba(107,114,128,0.15)' : 'rgba(0,0,0,0.04)' }}
                onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = 'transparent' }}
              >
                {opt.flag && <span className="text-base leading-none">{opt.flag}</span>}
                <span className="font-mono">{opt.symbol}</span>
                <span>{opt.code}</span>
                {opt.label && <span className="text-[10px] ml-auto" style={{ color: '#9ca3af' }}>{opt.label}</span>}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
