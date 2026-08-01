import AnimatedNumber from '../components/AnimatedNumber'
import Watermark from '../components/Watermark'
import { formatCurrency, formatDate, tr } from '../utils'

// Corporate: formal, structured, double-rule header, boxed totals. Traditional business look.
export default function TemplateCorporate({ formData, totals, language, theme }) {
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
      <div className="p-12 relative" style={{ zIndex: 10 }}>
        {/* Header */}
        <div className="flex items-start justify-between pb-5">
          <div className="flex items-center gap-4">
            {formData.sender.logo && <img src={formData.sender.logo} alt="Logo" className="h-16 object-contain" />}
            <div style={{ textAlign: ta }}>
              <h1 className="text-xl font-bold text-gray-900 uppercase tracking-wide">{formData.sender.company || formData.sender.name || '—'}</h1>
              {formData.sender.name && formData.sender.company && <p className="text-xs text-gray-500">{formData.sender.name}</p>}
              {formData.sender.address && <p className="text-xs text-gray-500 whitespace-pre-wrap max-w-[220px]">{formData.sender.address}</p>}
              {formData.sender.email && <p className="text-xs text-gray-500" dir="ltr">{formData.sender.email}</p>}
              {formData.sender.phone && <p className="text-xs text-gray-500" dir="ltr">{formData.sender.phone}</p>}
            </div>
          </div>
          <div style={{ textAlign: rtl ? 'left' : 'right' }}>
            <h2 className="text-3xl font-bold tracking-widest text-gray-900" style={{ fontFamily: rtl ? "'Noto Nastaliq Urdu', serif" : "'Syne', sans-serif" }}>
              {tr(language, 'invoice')}
            </h2>
            <p className="text-sm text-gray-600 font-mono mt-1" dir="ltr">{formData.invoice.number}</p>
          </div>
        </div>

        {/* Double rule */}
        <div className="border-t-2 border-b-2 py-0.5" style={{ borderColor: theme.accent }}>
          <div className="h-px" />
        </div>

        {/* Bill to + dates row */}
        <div className="grid grid-cols-2 gap-8 py-6">
          <div style={{ textAlign: ta }}>
            <p className="text-[10px] uppercase tracking-widest font-bold mb-2 text-gray-400">{tr(language, 'billTo')}</p>
            <p className="text-sm font-bold text-gray-900">{formData.client.name || '—'}</p>
            {formData.client.company && <p className="text-xs text-gray-600">{formData.client.company}</p>}
            {formData.client.email && <p className="text-xs text-gray-600" dir="ltr">{formData.client.email}</p>}
            {formData.client.address && <p className="text-xs text-gray-600 whitespace-pre-wrap">{formData.client.address}</p>}
          </div>
          <div style={{ textAlign: rtl ? 'left' : 'right' }}>
            <table className={rtl ? 'ml-0 mr-auto' : 'ml-auto'}>
              <tbody className="text-xs">
                <tr>
                  <td className="py-1 pr-4 text-gray-400 uppercase tracking-wider">{tr(language, 'issueDate')}</td>
                  <td className="py-1 font-medium text-gray-800" dir="ltr">{formatDate(formData.invoice.issueDate)}</td>
                </tr>
                <tr>
                  <td className="py-1 pr-4 text-gray-400 uppercase tracking-wider">{tr(language, 'dueDate')}</td>
                  <td className="py-1 font-medium text-gray-800" dir="ltr">{formatDate(formData.invoice.dueDate)}</td>
                </tr>
                <tr>
                  <td className="py-1 pr-4 text-gray-400 uppercase tracking-wider">{tr(language, 'status')}</td>
                  <td className="py-1 font-bold uppercase" style={{ color: effectiveStatus === 'paid' ? '#10B981' : effectiveStatus === 'overdue' ? '#EF4444' : theme.accent }}>
                    {tr(language, effectiveStatus)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Items table */}
        <table className="w-full border-collapse">
          <thead>
            <tr style={{ backgroundColor: theme.accent }}>
              <th className="py-2.5 px-3 text-[10px] uppercase tracking-widest font-bold text-white border" style={{ borderColor: theme.accent, textAlign: ta }}>{tr(language, 'description')}</th>
              <th className="py-2.5 px-3 text-[10px] uppercase tracking-widest font-bold text-white text-right border" style={{ borderColor: theme.accent }}>{tr(language, 'qty')}</th>
              <th className="py-2.5 px-3 text-[10px] uppercase tracking-widest font-bold text-white text-right border" style={{ borderColor: theme.accent }}>{tr(language, 'price')}</th>
              <th className="py-2.5 px-3 text-[10px] uppercase tracking-widest font-bold text-white text-right border" style={{ borderColor: theme.accent }}>{tr(language, 'tax')}</th>
              <th className="py-2.5 px-3 text-[10px] uppercase tracking-widest font-bold text-white text-right border" style={{ borderColor: theme.accent }}>{tr(language, 'amount')}</th>
            </tr>
          </thead>
          <tbody>
            {formData.items.map((item) => (
              <tr key={item.id}>
                <td className="py-2.5 px-3 text-sm text-gray-800 border border-gray-200" style={{ textAlign: ta }}>{item.description || '—'}</td>
                <td className="py-2.5 px-3 text-sm text-gray-600 text-right font-mono border border-gray-200" dir="ltr">{item.quantity}</td>
                <td className="py-2.5 px-3 text-sm text-gray-600 text-right font-mono border border-gray-200" dir="ltr">{formatCurrency(item.unitPrice, formData.invoice.currency)}</td>
                <td className="py-2.5 px-3 text-sm text-gray-600 text-right font-mono border border-gray-200" dir="ltr">{item.taxRate > 0 ? `${item.taxRate}%` : '—'}</td>
                <td className="py-2.5 px-3 text-sm text-gray-900 text-right font-mono font-semibold border border-gray-200" dir="ltr">{formatCurrency(item.quantity * item.unitPrice, formData.invoice.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end mt-5">
          <table className="w-72">
            <tbody className="text-sm">
              <tr>
                <td className="py-1.5 text-gray-500" style={{ textAlign: ta }}>{tr(language, 'subtotal')}</td>
                <td className="py-1.5 text-right font-mono text-gray-800" dir="ltr"><AnimatedNumber value={subtotal} format={(v) => formatCurrency(v, formData.invoice.currency)} /></td>
              </tr>
              <tr>
                <td className="py-1.5 text-gray-500" style={{ textAlign: ta }}>{tr(language, 'taxTotal')}</td>
                <td className="py-1.5 text-right font-mono text-gray-800" dir="ltr"><AnimatedNumber value={totalTax} format={(v) => formatCurrency(v, formData.invoice.currency)} /></td>
              </tr>
              {formData.discount.value > 0 && (
                <tr>
                  <td className="py-1.5 text-gray-500" style={{ textAlign: ta }}>{tr(language, 'discount')}</td>
                  <td className="py-1.5 text-right font-mono text-red-500" dir="ltr">-{formatCurrency(discountAmount, formData.invoice.currency)}</td>
                </tr>
              )}
              {shipping > 0 && (
                <tr>
                  <td className="py-1.5 text-gray-500" style={{ textAlign: ta }}>{tr(language, 'shipping')}</td>
                  <td className="py-1.5 text-right font-mono text-gray-800" dir="ltr">{formatCurrency(shipping, formData.invoice.currency)}</td>
                </tr>
              )}
              <tr style={{ backgroundColor: `${theme.accent}12` }}>
                <td className="py-2.5 px-2 font-bold text-gray-900" style={{ textAlign: ta }}>{tr(language, 'grandTotal')}</td>
                <td className="py-2.5 px-2 text-right font-bold font-mono text-lg" style={{ color: theme.accent }} dir="ltr">
                  <AnimatedNumber value={grandTotal} format={(v) => formatCurrency(v, formData.invoice.currency)} />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Notes / terms */}
        {(formData.notes || formData.terms) && (
          <div className="grid grid-cols-2 gap-8 mt-8 pt-6 border-t border-gray-200">
            {formData.notes && (
              <div style={{ textAlign: ta }}>
                <p className="text-[10px] uppercase tracking-widest font-bold mb-1 text-gray-400">{tr(language, 'notes')}</p>
                <p className="text-xs text-gray-600 whitespace-pre-wrap leading-relaxed">{formData.notes}</p>
              </div>
            )}
            {formData.terms && (
              <div style={{ textAlign: ta }}>
                <p className="text-[10px] uppercase tracking-widest font-bold mb-1 text-gray-400">{tr(language, 'terms')}</p>
                <p className="text-xs text-gray-600 whitespace-pre-wrap leading-relaxed">{formData.terms}</p>
              </div>
            )}
          </div>
        )}

        {/* Payment + signature */}
        <div className="flex items-end justify-between mt-8 pt-6 border-t border-gray-200">
          <div style={{ textAlign: ta }}>
            {formData.paymentInstructions && (
              <>
                <p className="text-[10px] uppercase tracking-widest font-bold mb-1 text-gray-400">{tr(language, 'paymentDetails')}</p>
                <p className="text-xs text-gray-600 whitespace-pre-wrap max-w-[280px]">{formData.paymentInstructions}</p>
              </>
            )}
          </div>
          {formData.signature && (
            <div className="text-center">
              <div className="border-t-2 border-gray-800 pt-2 min-w-[180px]">
                <p className="text-sm font-semibold text-gray-800">{formData.signature}</p>
                <p className="text-[10px] uppercase tracking-widest text-gray-400">{tr(language, 'authorizedSignature')}</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-10 pt-4 border-t border-gray-200 text-[10px] text-gray-400">
          {tr(language, 'thankYou')}
        </div>
      </div>
    </div>
  )
}
