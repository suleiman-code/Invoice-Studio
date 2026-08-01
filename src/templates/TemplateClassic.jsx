import AnimatedNumber from '../components/AnimatedNumber'
import Watermark from '../components/Watermark'
import { formatCurrency, formatDate, tr } from '../utils'
import { STATUS_OPTIONS } from '../constants'

export default function TemplateClassic({ formData, totals, language, theme }) {
  const { subtotal, totalTax, discountAmount, shipping, grandTotal } = totals
  const StatusIcon = STATUS_OPTIONS.find((s) => s.value === formData.invoice.status)?.icon
  const statusColor = STATUS_OPTIONS.find((s) => s.value === formData.invoice.status)?.color || '#6B7280'

  const isOverdue =
    formData.invoice.status !== 'paid' &&
    formData.invoice.dueDate &&
    new Date(formData.invoice.dueDate) < new Date(new Date().toISOString().slice(0, 10))

  const effectiveStatus = isOverdue ? 'overdue' : formData.invoice.status
  const watermarkText = formData.sender.company || formData.sender.name || 'INVOICE'

  const columns = [
    { key: 'description', label: tr(language, 'description'), numeric: false },
    { key: 'qty', label: tr(language, 'qty'), numeric: true },
    { key: 'price', label: tr(language, 'price'), numeric: true },
    { key: 'tax', label: tr(language, 'tax'), numeric: true },
    { key: 'amount', label: tr(language, 'amount'), numeric: true },
  ]

  return (
    <div
      className="w-[210mm] min-h-[297mm] bg-white shadow-2xl mx-auto relative overflow-hidden"
      style={{ fontFamily: language === 'ur' ? "'Noto Nastaliq Urdu', serif" : "'DM Sans', sans-serif" }}
    >
      {/* Persistent company watermark */}
      <Watermark text={watermarkText} color={theme.accent} />

      <div className="relative" style={{ zIndex: 10 }}>
      {/* Header */}
      <div
        className="px-8 py-6 flex justify-between items-start border-b-4"
        style={{ borderColor: theme.accent, backgroundColor: '#fafafa' }}
        dir={language === 'ur' ? 'rtl' : 'ltr'}
      >
        <div className={language === 'ur' ? 'text-right' : ''}>
          <h1
            className={`text-4xl font-black mb-1 ${language === 'ur' ? '' : 'tracking-tight'}`}
            style={{ color: theme.accent, fontFamily: language === 'ur' ? "'Noto Nastaliq Urdu', serif" : "'Syne', sans-serif" }}
          >
            {tr(language, 'invoice')}
          </h1>
          {formData.sender.logo && (
            <img src={formData.sender.logo} alt="Logo" className="h-12 object-contain mt-2" />
          )}
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${language === 'ur' ? 'flex-row-reverse' : ''}`} style={{ backgroundColor: `${statusColor}15`, border: `2px solid ${statusColor}40` }}>
          {StatusIcon && <StatusIcon size={16} style={{ color: statusColor }} />}
          <span className="text-sm font-bold uppercase" style={{ color: statusColor }}>
            {tr(language, effectiveStatus)}
          </span>
        </div>
      </div>

      {/* From / Bill To */}
      <div className="px-8 py-6 grid grid-cols-2 gap-8" dir={language === 'ur' ? 'rtl' : 'ltr'}>
        <div style={{ textAlign: language === 'ur' ? 'right' : 'left' }}>
          <p className={`text-[10px] uppercase font-bold mb-2 ${language === 'ur' ? '' : 'tracking-widest'}`} style={{ color: theme.accent }}>
            {tr(language, 'from')}
          </p>
          {formData.sender.name && <p className="text-sm font-bold text-gray-800">{formData.sender.name}</p>}
          {formData.sender.company && <p className="text-xs text-gray-600">{formData.sender.company}</p>}
          {formData.sender.email && <p className="text-xs text-gray-600">{formData.sender.email}</p>}
          {formData.sender.phone && <p className="text-xs text-gray-600">{formData.sender.phone}</p>}
          {formData.sender.address && <p className="text-xs text-gray-600 whitespace-pre-wrap mt-1">{formData.sender.address}</p>}
        </div>
        <div style={{ textAlign: language === 'ur' ? 'right' : 'left' }}>
          <p className={`text-[10px] uppercase font-bold mb-2 ${language === 'ur' ? '' : 'tracking-widest'}`} style={{ color: theme.accent }}>
            {tr(language, 'billTo')}
          </p>
          {formData.client.name && <p className="text-sm font-bold text-gray-800">{formData.client.name}</p>}
          {formData.client.company && <p className="text-xs text-gray-600">{formData.client.company}</p>}
          {formData.client.email && <p className="text-xs text-gray-600">{formData.client.email}</p>}
          {formData.client.address && <p className="text-xs text-gray-600 whitespace-pre-wrap mt-1">{formData.client.address}</p>}
        </div>
      </div>

      {/* Invoice Details */}
      <div className="px-8 py-4 grid grid-cols-3 gap-4 bg-gray-50 border-y border-gray-200" dir={language === 'ur' ? 'rtl' : 'ltr'}>
        <div style={{ textAlign: language === 'ur' ? 'right' : 'left' }}>
          <p className={`text-[10px] uppercase font-bold mb-1 ${language === 'ur' ? '' : 'tracking-widest'}`} style={{ color: theme.accent }}>
            {tr(language, 'invoiceNo')}
          </p>
          <p className="text-sm font-mono font-medium text-gray-800" dir="ltr">{formData.invoice.number}</p>
        </div>
        <div style={{ textAlign: language === 'ur' ? 'right' : 'left' }}>
          <p className={`text-[10px] uppercase font-bold mb-1 ${language === 'ur' ? '' : 'tracking-widest'}`} style={{ color: theme.accent }}>
            {tr(language, 'issueDate')}
          </p>
          <p className="text-sm text-gray-800" dir="ltr">{formatDate(formData.invoice.issueDate)}</p>
        </div>
        <div style={{ textAlign: language === 'ur' ? 'right' : 'left' }}>
          <p className={`text-[10px] uppercase font-bold mb-1 ${language === 'ur' ? '' : 'tracking-widest'}`} style={{ color: theme.accent }}>
            {tr(language, 'dueDate')}
          </p>
          <p className="text-sm text-gray-800" dir="ltr">{formatDate(formData.invoice.dueDate)}</p>
        </div>
      </div>

      {/* Line Items Table */}
      <div className="px-8 py-4">
        <table className="w-full" dir={language === 'ur' ? 'rtl' : 'ltr'}>
          <thead>
            <tr style={{ backgroundColor: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`py-2.5 px-3 text-[10px] uppercase font-bold ${language === 'ur' ? 'text-right' : col.numeric ? 'text-right' : 'text-left'} ${language === 'ur' ? '' : 'tracking-widest'}`}
                  style={{ color: theme.accent }}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {formData.items.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-8 text-center text-sm text-gray-400">
                  {tr(language, 'noItems')}
                </td>
              </tr>
            ) : (
              formData.items.map((item, idx) => (
                <tr key={item.id} style={{ borderBottom: idx < formData.items.length - 1 ? '1px solid #f3f4f6' : 'none' }}>
                  {columns.map((col) => {
                    let content = ''
                    let cls = ''
                    switch (col.key) {
                      case 'description':
                        content = item.description || '—'
                        cls = `py-2.5 px-3 text-sm text-gray-700 ${language === 'ur' ? 'text-right' : ''}`
                        break
                      case 'qty':
                        content = item.quantity
                        cls = 'py-2.5 px-3 text-sm text-gray-700 text-right font-mono'
                        break
                      case 'price':
                        content = formatCurrency(item.unitPrice, formData.invoice.currency)
                        cls = 'py-2.5 px-3 text-sm text-gray-700 text-right font-mono'
                        break
                      case 'tax':
                        content = item.taxRate > 0 ? `${item.taxRate}%` : '—'
                        cls = 'py-2.5 px-3 text-sm text-gray-700 text-right font-mono'
                        break
                      case 'amount':
                        content = formatCurrency(item.quantity * item.unitPrice, formData.invoice.currency)
                        cls = 'py-2.5 px-3 text-sm font-medium text-right font-mono text-gray-800'
                        break
                    }
                    return (
                      <td key={col.key} className={cls} dir={col.numeric ? 'ltr' : undefined}>
                        {content}
                      </td>
                    )
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="px-8 py-4 flex justify-end" dir={language === 'ur' ? 'rtl' : 'ltr'}>
        <div className="w-64 space-y-1.5">
          <div className="flex justify-between text-sm py-1">
            <span className={`text-gray-500 ${language === 'ur' ? 'text-right' : ''}`}>{tr(language, 'subtotal')}</span>
            <span className="font-mono font-medium text-gray-800" dir="ltr">
              <AnimatedNumber value={subtotal} format={(v) => formatCurrency(v, formData.invoice.currency)} />
            </span>
          </div>
          <div className="flex justify-between text-sm py-1">
            <span className={`text-gray-500 ${language === 'ur' ? 'text-right' : ''}`}>{tr(language, 'taxTotal')}</span>
            <span className="font-mono font-medium text-gray-800" dir="ltr">
              <AnimatedNumber value={totalTax} format={(v) => formatCurrency(v, formData.invoice.currency)} />
            </span>
          </div>
          {formData.discount.value > 0 && (
            <div className="flex justify-between text-sm py-1">
              <span className={`text-gray-500 ${language === 'ur' ? 'text-right' : ''}`}>
                {tr(language, 'discount')}
                {formData.discount.type === 'percentage' ? ` (${formData.discount.value}%)` : ''}
              </span>
              <span className="font-mono font-medium text-red-600" dir="ltr">
                -{formatCurrency(discountAmount, formData.invoice.currency)}
              </span>
            </div>
          )}
          {shipping > 0 && (
            <div className="flex justify-between text-sm py-1">
              <span className={`text-gray-500 ${language === 'ur' ? 'text-right' : ''}`}>{tr(language, 'shipping')}</span>
              <span className="font-mono font-medium text-gray-800" dir="ltr">
                <AnimatedNumber value={shipping} format={(v) => formatCurrency(v, formData.invoice.currency)} />
              </span>
            </div>
          )}
          <div className="border-t-2 pt-2 mt-2 border-gray-300">
            <div className="flex justify-between text-base">
              <span className="font-bold text-gray-800">{tr(language, 'grandTotal')}</span>
              <span className="font-bold font-mono text-lg" style={{ color: theme.accent }} dir="ltr">
                <AnimatedNumber value={grandTotal} format={(v) => formatCurrency(v, formData.invoice.currency)} />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Notes & Terms */}
      {(formData.notes || formData.terms) && (
        <div className="px-8 py-6 grid grid-cols-2 gap-6 border-t border-gray-200">
          {formData.notes && (
            <div style={{ textAlign: language === 'ur' ? 'right' : 'left' }}>
              <p className={`text-[10px] uppercase font-bold mb-1.5 ${language === 'ur' ? '' : 'tracking-widest'}`} style={{ color: theme.accent }}>
                {tr(language, 'notes')}
              </p>
              <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-wrap" dir={language === 'ur' ? 'rtl' : 'ltr'}>
                {formData.notes}
              </p>
            </div>
          )}
          {formData.terms && (
            <div style={{ textAlign: language === 'ur' ? 'right' : 'left' }}>
              <p className={`text-[10px] uppercase font-bold mb-1.5 ${language === 'ur' ? '' : 'tracking-widest'}`} style={{ color: theme.accent }}>
                {tr(language, 'terms')}
              </p>
              <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-wrap" dir={language === 'ur' ? 'rtl' : 'ltr'}>
                {formData.terms}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Payment */}
      {formData.paymentInstructions && (
        <div className="px-8 pb-4" style={{ textAlign: language === 'ur' ? 'right' : 'left' }}>
          <p className={`text-[10px] uppercase font-bold mb-1.5 ${language === 'ur' ? '' : 'tracking-widest'}`} style={{ color: theme.accent }}>
            {tr(language, 'paymentDetails')}
          </p>
          <p className="text-xs text-gray-600 whitespace-pre-wrap" dir={language === 'ur' ? 'rtl' : 'ltr'}>
            {formData.paymentInstructions}
          </p>
        </div>
      )}

      {/* Signature */}
      {formData.signature && (
        <div className="px-8 pb-4" style={{ textAlign: language === 'ur' ? 'right' : 'left' }}>
          <p className={`text-[10px] uppercase font-bold mb-1.5 ${language === 'ur' ? '' : 'tracking-widest'}`} style={{ color: theme.accent }}>
            {tr(language, 'authorizedSignature')}
          </p>
          <div className="mt-8 pt-3 border-t border-gray-400 inline-block min-w-[200px]">
            <p className="text-sm font-medium text-gray-700">{formData.signature}</p>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="text-center py-4 text-[10px] text-gray-400 border-t border-gray-200 mt-auto">
        {tr(language, 'thankYou')}
      </div>
      </div>
    </div>
  )
}
