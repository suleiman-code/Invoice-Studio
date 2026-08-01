import { CURRENCIES, LANG } from './constants'

export const getCurrency = (code) => CURRENCIES.find((c) => c.code === code) || CURRENCIES[0]

// Indian/Pakistani grouping: last 3 digits, then groups of 2 (e.g. 12,34,567.00)
const formatIndian = (num) => {
  const abs = Math.abs(num)
  const [int, dec] = abs.toFixed(2).split('.')
  const last3 = int.slice(-3)
  const rest = int.slice(0, -3)
  const groups = []
  if (rest) {
    let remaining = rest
    while (remaining.length > 0) {
      groups.push(remaining.slice(-2))
      remaining = remaining.slice(0, -2)
    }
    groups.reverse()
    groups.push(last3)
  } else {
    groups.push(last3)
  }
  return groups.join(',') + '.' + dec
}

export const formatCurrency = (amount, currencyCode) => {
  const c = getCurrency(currencyCode)
  if (c.grouping === 'indian') {
    return `${c.symbol} ${formatIndian(amount)}`
  }
  return `${c.symbol}${Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export const tr = (lang, key) => LANG[lang]?.[key] ?? key

export const generateId = () => Math.random().toString(36).substring(2, 10)

export const defaultItem = () => ({ id: generateId(), description: '', quantity: 1, unitPrice: 0, taxRate: 0 })

// ---- Business profile: saved once, auto-filled into every new invoice ----
export const loadBusinessProfile = () => {
  try { return JSON.parse(localStorage.getItem('invoice_business') || 'null') } catch { return null }
}

export const saveBusinessProfile = (sender) => {
  try { localStorage.setItem('invoice_business', JSON.stringify(sender)) } catch { /* ignore */ }
}

export const defaultFormState = () => {
  const now = new Date()
  const due = new Date(now)
  due.setDate(due.getDate() + 30)
  const profile = loadBusinessProfile()
  return {
    sender: profile
      ? { name: '', company: '', email: '', phone: '', address: '', logo: '', ...profile }
      : { name: '', company: '', email: '', phone: '', address: '', logo: '' },
    client: { name: '', company: '', email: '', address: '' },
    invoice: {
      number: `INV-${String(Math.floor(Math.random() * 9000) + 1000)}`,
      issueDate: now.toISOString().slice(0, 10),
      dueDate: due.toISOString().slice(0, 10),
      currency: 'PKR',
      status: 'draft',
    },
    items: [defaultItem()],
    discount: { type: 'flat', value: 0 },
    shipping: 0,
    notes: 'Thank you for your business!',
    terms: 'Payment due within 30 days.',
    paymentInstructions: 'Bank transfer or PayPal',
    signature: '',
  }
}

// Derive all monetary totals from the form data in one place.
export const computeTotals = (formData) => {
  const subtotal = formData.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  const totalTax = formData.items.reduce((sum, item) => sum + item.quantity * item.unitPrice * (item.taxRate / 100), 0)
  const discountAmount = formData.discount.type === 'flat'
    ? formData.discount.value
    : subtotal * (formData.discount.value / 100)
  const shipping = Number(formData.shipping) || 0
  const grandTotal = subtotal + totalTax - discountAmount + shipping
  return { subtotal, totalTax, discountAmount, shipping, grandTotal }
}

export const isInvoiceOverdue = (invoice) =>
  invoice.status !== 'paid' &&
  invoice.dueDate &&
  new Date(invoice.dueDate) < new Date(new Date().toISOString().slice(0, 10))

export const loadAutosave = () => {
  try { return JSON.parse(localStorage.getItem('invoice_autosave') || 'null') } catch { return null }
}

export const loadDrafts = () => {
  try { return JSON.parse(localStorage.getItem('invoice_drafts') || '[]') } catch { return [] }
}

export const formatDate = (dateStr) =>
  dateStr
    ? new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    : '—'
