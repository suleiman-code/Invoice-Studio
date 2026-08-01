import { useState } from 'react'

// Floating-label text input used throughout the sidebar form.
// Accepts theme + darkMode so it renders correctly in both editor modes.
// Kept visually neutral: the accent only tints the underline/label while focused,
// so changing the invoice color doesn't repaint the whole form.
export default function FloatField({
  value, onChange, onFocus, onBlur, label, icon: Icon,
  type, placeholder, isActive, name, theme, darkMode = true,
}) {
  const [focused, setFocused] = useState(false)
  const floated = isActive || (typeof value === 'string' ? value.length > 0 : value > 0)
  const accent = theme?.accent || '#f97316'
  const textColor = darkMode ? '#ffffff' : '#1e293b'
  const idleBorder = darkMode ? 'rgba(107,114,128,0.3)' : 'rgba(148,163,184,0.4)'
  const filledBorder = darkMode ? 'rgba(148,163,184,0.5)' : 'rgba(100,116,139,0.5)'
  const labelColor = floated ? (darkMode ? '#cbd5e1' : '#64748b') : '#9ca3af'
  const borderColor = focused ? accent : floated ? filledBorder : idleBorder

  return (
    <div className="relative">
      {Icon && (
        <Icon
          size={14}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 transition-colors"
          style={{ color: focused ? accent : '#9ca3af' }}
        />
      )}
      <input
        name={name}
        type={type || 'text'}
        value={value}
        onChange={onChange}
        onFocus={(e) => { setFocused(true); onFocus?.(e) }}
        onBlur={(e) => { setFocused(false); onBlur?.(e) }}
        placeholder={placeholder}
        className={`peer w-full bg-transparent pt-6 pb-2 text-sm focus:outline-none transition-all placeholder-transparent ${Icon ? 'pl-5' : ''}`}
        style={{ color: textColor, borderBottom: `2px solid ${borderColor}` }}
      />
      <span
        className={`absolute left-0 transition-all pointer-events-none ${Icon ? 'pl-5' : ''} ${floated ? 'text-[10px] top-0 font-medium' : 'text-sm top-[22px]'}`}
        style={{ color: labelColor }}
      >
        {label}
      </span>
    </div>
  )
}
