import AnimatedNumber from '../components/AnimatedNumber'
import Watermark from '../components/Watermark'
import { formatCurrency, formatDate, tr } from '../utils'

// Modern Bold: full-bleed colored header, white invoice title, strong totals block.
export default function TemplateModernBold({ formData, totals, language, theme }) {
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
      {/* Colored header block */}
      <div className="px-12 pt-12 pb-16 relative" style={{ background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent}cc)` }}>
        <div className="flex items-start justify-between">
          <div style={{ textAlign: ta }}>
            {formData.sender.logo && (
              <img src={formData.sender.logo} alt="Logo" className="h-12 object-contain mb-3 bg-white/20 rounded p-1" />
            )}
            <h1 className="text-2xl font-bold text-white">{formData.sender.company || formData.sender.name || '—'}</h1>
            {formData.sender.email && <p className="text-white/80 text-xs mt-1">{formData.sender.email}</p>}
            {formData.sender.phone && <p className="text-white/80 text-xs">{formData.sender.phone}</p>}
          </div>
          <div style={{ textAlign: rtl ? 'left' : 'right' }}>
            <h2
              className="text-5xl font-black text-white leading-none"
              style={{ fontFamily: rtl ? "'Noto Nastaliq Urdu', serif" : "'Syne', sans-serif" }}
            >
              {tr(language, 'invoice')}
            </h2>
            <p className="text-white/90 font-mono text-sm mt-2" dir="ltr">{formData.invoice.number}</p>
            {(effectiveStatus === 'paid' || effectiveStatus === 'overdue' || effectiveStatus === 'unpaid') && (
              <span
                className="inline-block mt-3 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-white"
                style={{ color: effectiveStatus === 'paid' ? '#10B981' : effectiveStatus === 'overdue' ? '#EF4444' : theme.accent }}
              >
                {tr(language, effectiveStatus)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Floating info card */}
      <div className="px-12 -mt-8 relative z-10">
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 grid grid-cols-3 gap-6">
          <div style={{ textAlign: ta }}>
            <p className="text-[9px] uppercase tracking-widest font-bold mb-1" style={{ color: theme.accent }}>{tr(language, 'billTo')}</p>
            <p className="text-sm font-bold text-gray-800">{formData.client.name || '—'}</p>
            {formData.client.company && <p className="text-xs text-gray-500">{formData.client.company}</p>}
            {formData.client.address && <p className="text-xs text-gray-500 whitespace-pre-wrap">{formData.client.address}</p>}
          </div>
          <div style={{ textAlign: ta }}>
            <p className="text-[9px] uppercase tracking-widest font-bold mb-1" style={{ color: theme.accent }}>{tr(language, 'issueDate')}</p>
            <p className="text-sm text-gray-800" dir="ltr">{formatDate(formData.invoice.issueDate)}</p>
            <p className="text-[9px] uppercase tracking-widest font-bold mb-1 mt-3" style={{ color: theme.accent }}>{tr(language, 'dueDate')}</p>
            <p className="text-sm text-gray-800" dir="ltr">{formatDate(formData.invoice.dueDate)}</p>
          </div>
          <div style={{ textAlign: ta }}>
            <p className="text-[9px] uppercase tracking-widest font-bold mb-1" style={{ color: theme.accent }}>{tr(language, 'grandTotal')}</p>
            <p className="text-2xl font-black" style={{ color: theme.accent }} dir="ltr">{formatCurrency(grandTotal, formData.invoice.currency)}</p>
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="px-12 py-8">
        <table className="w-full">
          <thead>
            <tr style={{ backgroundColor: `${theme.accent}12` }}>
              <th className="py-3 px-4 text-[10px] uppercase tracking-widest font-bold rounded-l-lg" style={{ color: theme.accent, textAlign: ta }}>{tr(language, 'description')}</th>
              <th className="py-3 px-4 text-[10px] uppercase tracking-widest font-bold text-right" style={{ color: theme.accent }}>{tr(language, 'qty')}</th>
              <th className="py-3 px-4 text-[10px] uppercase tracking-widest font-bold text-right" style={{ color: theme.accent }}>{tr(language, 'price')}</th>
              <th className="py-3 px-4 text-[10px] uppercase tracking-widest font-bold text-right" style={{ color: theme.accent }}>{tr(language, 'tax')}</th>
              <th className="py-3 px-4 text-[10px] uppercase tracking-widest font-bold text-right rounded-r-lg" style={{ color: theme.accent }}>{tr(language, 'amount')}</th>
            </tr>
          </thead>
          <tbody>
            {formData.items.map((item) => (
              <tr key={item.id} className="border-b border-gray-100">
                <td className="py-3 px-4 text-sm text-gray-800" style={{ textAlign: ta }}>{item.description || '—'}</td>
                <td className="py-3 px-4 text-sm text-gray-600 text-right font-mono" dir="ltr">{item.quantity}</td>
                <td className="py-3 px-4 text-sm text-gray-600 text-right font-mono" dir="ltr">{formatCurrency(item.unitPrice, formData.invoice.currency)}</td>
                <td className="py-3 px-4 text-sm text-gray-600 text-right font-mono" dir="ltr">{item.taxRate > 0 ? `${item.taxRate}%` : '—'}</td>
                <td className="py-3 px-4 text-sm text-gray-900 text-right font-mono font-semibold" dir="ltr">{formatCurrency(item.quantity * item.unitPrice, formData.invoice.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals block */}
      <div className="px-12 pb-8 flex justify-end">
        <div className="w-72 rounded-xl p-5 space-y-2" style={{ backgroundColor: `${theme.accent}0a` }}>
          <div className="flex justify-between text-sm text-gray-600">
            <span>{tr(language, 'subtotal')}</span>
            <span className="font-mono" dir="ltr"><AnimatedNumber value={subtotal} format={(v) => formatCurrency(v, formData.invoice.currency)} /></span>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>{tr(language, 'taxTotal')}</span>
            <span className="font-mono" dir="ltr"><AnimatedNumber value={totalTax} format={(v) => formatCurrency(v, formData.invoice.currency)} /></span>
          </div>
          {formData.discount.value > 0 && (
            <div className="flex justify-between text-sm text-gray-600">
              <span>{tr(language, 'discount')}</span>
              <span className="font-mono text-red-500" dir="ltr">-{formatCurrency(discountAmount, formData.invoice.currency)}</span>
            </div>
          )}
          {shipping > 0 && (
            <div className="flex justify-between text-sm text-gray-600">
              <span>{tr(language, 'shipping')}</span>
              <span className="font-mono" dir="ltr">{formatCurrency(shipping, formData.invoice.currency)}</span>
            </div>
          )}
          <div className="flex justify-between items-center pt-3 mt-1 border-t-2" style={{ borderColor: `${theme.accent}30` }}>
            <span className="font-bold text-gray-900">{tr(language, 'grandTotal')}</span>
            <span className="font-black font-mono text-xl" style={{ color: theme.accent }} dir="ltr">
              <AnimatedNumber value={grandTotal} format={(v) => formatCurrency(v, formData.invoice.currency)} />
            </span>
          </div>
        </div>
      </div>

      {/* Notes / terms / payment / signature */}
      <div className="px-12 pb-10 space-y-5">
        {(formData.notes || formData.terms) && (
          <div className="grid grid-cols-2 gap-6">
            {formData.notes && (
              <div style={{ textAlign: ta }}>
                <p className="text-[10px] uppercase tracking-widest font-bold mb-1" style={{ color: theme.accent }}>{tr(language, 'notes')}</p>
                <p className="text-xs text-gray-600 whitespace-pre-wrap leading-relaxed">{formData.notes}</p>
              </div>
            )}
            {formData.terms && (
              <div style={{ textAlign: ta }}>
                <p className="text-[10px] uppercase tracking-widest font-bold mb-1" style={{ color: theme.accent }}>{tr(language, 'terms')}</p>
                <p className="text-xs text-gray-600 whitespace-pre-wrap leading-relaxed">{formData.terms}</p>
              </div>
            )}
          </div>
        )}
        {formData.paymentInstructions && (
          <div style={{ textAlign: ta }}>
            <p className="text-[10px] uppercase tracking-widest font-bold mb-1" style={{ color: theme.accent }}>{tr(language, 'paymentDetails')}</p>
            <p className="text-xs text-gray-600 whitespace-pre-wrap">{formData.paymentInstructions}</p>
          </div>
        )}
        {formData.signature && (
          <div className="pt-6" style={{ textAlign: rtl ? 'right' : 'right' }}>
            <div className="inline-block border-t-2 pt-2 min-w-[200px]" style={{ borderColor: theme.accent }}>
              <p className="text-sm font-semibold text-gray-800">{formData.signature}</p>
              <p className="text-[10px] uppercase tracking-widest" style={{ color: theme.accent }}>{tr(language, 'authorizedSignature')}</p>
            </div>
          </div>
        )}
      </div>

      {/* Footer bar */}
      <div className="py-3 text-center text-[10px] text-white" style={{ backgroundColor: theme.accent }}>
        {tr(language, 'thankYou')}
      </div>
      </div>
    </div>
  )
}
