import AnimatedNumber from '../components/AnimatedNumber'
import Watermark from '../components/Watermark'
import { formatCurrency, formatDate, tr } from '../utils'

// Minimal: airy, monochrome, thin rules. Accent used sparingly.
export default function TemplateMinimal({ formData, totals, language, theme }) {
  const { subtotal, totalTax, discountAmount, shipping, grandTotal } = totals
  const rtl = language === 'ur'
  const ta = rtl ? 'right' : 'left'

  const isOverdue =
    formData.invoice.status !== 'paid' &&
    formData.invoice.dueDate &&
    new Date(formData.invoice.dueDate) < new Date(new Date().toISOString().slice(0, 10))
  const effectiveStatus = isOverdue ? 'overdue' : formData.invoice.status
  const watermarkText = formData.sender.company || formData.sender.name || 'INVOICE'

  return (
    <div
      className="w-[210mm] min-h-[297mm] bg-white shadow-2xl mx-auto relative overflow-hidden"
      style={{ fontFamily: rtl ? "'Noto Nastaliq Urdu', serif" : "'DM Sans', sans-serif" }}
      dir={rtl ? 'rtl' : 'ltr'}
    >
      <Watermark text={watermarkText} color={theme.accent} />
      <div className="relative" style={{ zIndex: 10 }}>
      {/* Header */}
      <div className="px-14 pt-16 pb-10 flex items-start justify-between">
        <div style={{ textAlign: ta }}>
          {formData.sender.logo && (
            <img src={formData.sender.logo} alt="Logo" className="h-10 object-contain mb-4" />
          )}
          <h1 className="text-lg font-semibold text-gray-900">{formData.sender.company || formData.sender.name || '—'}</h1>
          {formData.sender.company && formData.sender.name && (
            <p className="text-xs text-gray-400 mt-0.5">{formData.sender.name}</p>
          )}
        </div>
        <div style={{ textAlign: rtl ? 'left' : 'right' }}>
          <h2
            className="text-[42px] font-light leading-none text-gray-900"
            style={{ fontFamily: rtl ? "'Noto Nastaliq Urdu', serif" : "'Syne', sans-serif", letterSpacing: rtl ? 0 : '0.05em' }}
          >
            {tr(language, 'invoice')}
          </h2>
          <p className="text-sm text-gray-400 mt-2 font-mono" dir="ltr">{formData.invoice.number}</p>
          {(effectiveStatus === 'paid' || effectiveStatus === 'overdue') && (
            <span
              className="inline-block mt-3 text-[10px] font-bold uppercase tracking-widest"
              style={{ color: effectiveStatus === 'paid' ? '#10B981' : '#EF4444' }}
            >
              • {tr(language, effectiveStatus)}
            </span>
          )}
        </div>
      </div>

      <div className="mx-14 h-px bg-gray-200" />

      {/* Meta grid */}
      <div className="px-14 py-8 grid grid-cols-4 gap-6">
        {[
          { label: tr(language, 'billTo'), value: formData.client.name || '—', sub: [formData.client.company, formData.client.email, formData.client.address] },
          { label: tr(language, 'issueDate'), value: formatDate(formData.invoice.issueDate) },
          { label: tr(language, 'dueDate'), value: formatDate(formData.invoice.dueDate) },
          { label: tr(language, 'grandTotal'), value: formatCurrency(grandTotal, formData.invoice.currency), accent: true },
        ].map((cell, i) => (
          <div key={i} style={{ textAlign: ta }}>
            <p className="text-[9px] uppercase tracking-[0.2em] text-gray-400 mb-1.5">{cell.label}</p>
            <p className={`text-sm ${cell.accent ? 'font-bold' : 'font-medium text-gray-800'}`} style={cell.accent ? { color: theme.accent } : {}} dir={cell.accent || cell.label !== tr(language, 'billTo') ? 'ltr' : undefined}>
              {cell.value}
            </p>
            {cell.sub && cell.sub.filter(Boolean).map((s, si) => (
              <p key={si} className="text-[11px] text-gray-400">{s}</p>
            ))}
          </div>
        ))}
      </div>

      {/* Items */}
      <div className="px-14 py-4">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-900">
              <th className="py-2 text-[9px] uppercase tracking-[0.2em] text-gray-500" style={{ textAlign: ta }}>{tr(language, 'description')}</th>
              <th className="py-2 text-[9px] uppercase tracking-[0.2em] text-gray-500 text-right">{tr(language, 'qty')}</th>
              <th className="py-2 text-[9px] uppercase tracking-[0.2em] text-gray-500 text-right">{tr(language, 'price')}</th>
              <th className="py-2 text-[9px] uppercase tracking-[0.2em] text-gray-500 text-right">{tr(language, 'amount')}</th>
            </tr>
          </thead>
          <tbody>
            {formData.items.map((item) => (
              <tr key={item.id} className="border-b border-gray-100">
                <td className="py-3 text-sm text-gray-800" style={{ textAlign: ta }}>{item.description || '—'}</td>
                <td className="py-3 text-sm text-gray-600 text-right font-mono" dir="ltr">{item.quantity}</td>
                <td className="py-3 text-sm text-gray-600 text-right font-mono" dir="ltr">{formatCurrency(item.unitPrice, formData.invoice.currency)}</td>
                <td className="py-3 text-sm text-gray-900 text-right font-mono font-medium" dir="ltr">{formatCurrency(item.quantity * item.unitPrice, formData.invoice.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="px-14 py-6 flex justify-end">
        <div className="w-56 space-y-2">
          <div className="flex justify-between text-xs text-gray-500">
            <span>{tr(language, 'subtotal')}</span>
            <span className="font-mono" dir="ltr"><AnimatedNumber value={subtotal} format={(v) => formatCurrency(v, formData.invoice.currency)} /></span>
          </div>
          <div className="flex justify-between text-xs text-gray-500">
            <span>{tr(language, 'taxTotal')}</span>
            <span className="font-mono" dir="ltr"><AnimatedNumber value={totalTax} format={(v) => formatCurrency(v, formData.invoice.currency)} /></span>
          </div>
          {formData.discount.value > 0 && (
            <div className="flex justify-between text-xs text-gray-500">
              <span>{tr(language, 'discount')}</span>
              <span className="font-mono text-red-500" dir="ltr">-{formatCurrency(discountAmount, formData.invoice.currency)}</span>
            </div>
          )}
          {shipping > 0 && (
            <div className="flex justify-between text-xs text-gray-500">
              <span>{tr(language, 'shipping')}</span>
              <span className="font-mono" dir="ltr">{formatCurrency(shipping, formData.invoice.currency)}</span>
            </div>
          )}
          <div className="flex justify-between pt-3 border-t border-gray-900">
            <span className="text-sm font-semibold text-gray-900">{tr(language, 'grandTotal')}</span>
            <span className="text-sm font-bold font-mono" style={{ color: theme.accent }} dir="ltr">
              <AnimatedNumber value={grandTotal} format={(v) => formatCurrency(v, formData.invoice.currency)} />
            </span>
          </div>
        </div>
      </div>

      {/* Notes / payment / signature */}
      <div className="px-14 pb-14 pt-6 space-y-5">
        {formData.notes && (
          <div style={{ textAlign: ta }}>
            <p className="text-[9px] uppercase tracking-[0.2em] text-gray-400 mb-1">{tr(language, 'notes')}</p>
            <p className="text-xs text-gray-600 whitespace-pre-wrap leading-relaxed">{formData.notes}</p>
          </div>
        )}
        {formData.paymentInstructions && (
          <div style={{ textAlign: ta }}>
            <p className="text-[9px] uppercase tracking-[0.2em] text-gray-400 mb-1">{tr(language, 'paymentDetails')}</p>
            <p className="text-xs text-gray-600 whitespace-pre-wrap">{formData.paymentInstructions}</p>
          </div>
        )}
        {formData.signature && (
          <div className="pt-8" style={{ textAlign: ta }}>
            <div className="inline-block border-t border-gray-400 pt-2 min-w-[180px]">
              <p className="text-sm text-gray-700">{formData.signature}</p>
              <p className="text-[9px] uppercase tracking-[0.2em] text-gray-400 mt-0.5">{tr(language, 'authorizedSignature')}</p>
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  )
}
