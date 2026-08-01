// Persistent diagonal company-name watermark shown behind invoice content.
// Uses element-level opacity (not hex alpha) so html2canvas renders it in the PDF.
export default function Watermark({ text, color }) {
  const name = (text || 'INVOICE').toUpperCase()
  const size = name.length > 15 ? 46 : name.length > 10 ? 60 : 74
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none" style={{ zIndex: 0 }}>
      <div
        style={{
          transform: 'rotate(-30deg)',
          fontSize: size + 'px',
          fontFamily: "'Syne', sans-serif",
          fontWeight: 800,
          letterSpacing: '4px',
          whiteSpace: 'nowrap',
          color,
          opacity: 0.05,
          lineHeight: 1,
        }}
      >
        {name}
      </div>
    </div>
  )
}
