import { useState, useEffect, useCallback, useRef } from 'react'
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'
import {
  Building2, Mail, Phone, MapPin, Upload, Plus, Trash2,
  Download, Save, FolderOpen, FilePlus, Hash,
  Percent, Tag, FileText, CreditCard, CheckCircle2, XCircle, Clock,
  AlertTriangle, X, Calendar, Sun, Moon
} from 'lucide-react'

const THEMES = {
  classic: {
    name: 'Classic',
    dark: {
      primary: '#0f1623', accent: '#f97316', accentLight: '#fed7aa',
      text: '#ffffff', bg: '#0f1623', sidebar: '#0f1623',
      sidebarCard: '#151f31', sidebarMuted: '#1a2740',
      tableBorder: '#334155', tableHead: '#1e293b',
      headerBg: '#0b101c', previewBg: '#0a0e17', actionBarBg: 'rgba(11,16,28,0.85)',
      borderColor: 'rgba(255,255,255,0.06)', mutedText: '#9CA3AF',
    },
    light: {
      primary: '#ffffff', accent: '#f97316', accentLight: '#fed7aa',
      text: '#1e293b', bg: '#f8fafc', sidebar: '#f1f5f9',
      sidebarCard: '#ffffff', sidebarMuted: '#94a3b8',
      tableBorder: '#E2E8F0', tableHead: '#FFF7ED',
      headerBg: '#e2e8f0', previewBg: '#f1f5f9', actionBarBg: 'rgba(226,232,240,0.85)',
      borderColor: 'rgba(0,0,0,0.08)', mutedText: '#6B7280',
    },
  },
  modern: {
    name: 'Modern',
    dark: {
      primary: '#0c0f1a', accent: '#f59e0b', accentLight: '#fde68a',
      text: '#ffffff', bg: '#0c0f1a', sidebar: '#0c0f1a',
      sidebarCard: '#141828', sidebarMuted: '#1c2137',
      tableBorder: '#334155', tableHead: '#1e293b',
      headerBg: '#080a12', previewBg: '#080b14', actionBarBg: 'rgba(8,10,18,0.85)',
      borderColor: 'rgba(255,255,255,0.06)', mutedText: '#9CA3AF',
    },
    light: {
      primary: '#ffffff', accent: '#f59e0b', accentLight: '#fde68a',
      text: '#1e293b', bg: '#fffbeb', sidebar: '#fef3c7',
      sidebarCard: '#ffffff', sidebarMuted: '#94a3b8',
      tableBorder: '#E2E8F0', tableHead: '#FFFBEB',
      headerBg: '#fde68a', previewBg: '#fffbeb', actionBarBg: 'rgba(253,230,138,0.85)',
      borderColor: 'rgba(0,0,0,0.08)', mutedText: '#6B7280',
    },
  },
  teal: {
    name: 'Teal',
    dark: {
      primary: '#0d1a1a', accent: '#14b8a6', accentLight: '#5eead4',
      text: '#ffffff', bg: '#0d1a1a', sidebar: '#0d1a1a',
      sidebarCard: '#132a28', sidebarMuted: '#183534',
      tableBorder: '#334155', tableHead: '#132a28',
      headerBg: '#071212', previewBg: '#071212', actionBarBg: 'rgba(7,18,18,0.85)',
      borderColor: 'rgba(255,255,255,0.06)', mutedText: '#9CA3AF',
    },
    light: {
      primary: '#ffffff', accent: '#14b8a6', accentLight: '#5eead4',
      text: '#1e293b', bg: '#f0fdfa', sidebar: '#ccfbf1',
      sidebarCard: '#ffffff', sidebarMuted: '#94a3b8',
      tableBorder: '#E2E8F0', tableHead: '#ccfbf1',
      headerBg: '#99f6e4', previewBg: '#f0fdfa', actionBarBg: 'rgba(153,246,228,0.85)',
      borderColor: 'rgba(0,0,0,0.08)', mutedText: '#6B7280',
    },
  },
  rose: {
    name: 'Rose',
    dark: {
      primary: '#1a0f12', accent: '#f43f5e', accentLight: '#fda4af',
      text: '#ffffff', bg: '#1a0f12', sidebar: '#1a0f12',
      sidebarCard: '#2a1620', sidebarMuted: '#351a22',
      tableBorder: '#334155', tableHead: '#2a1620',
      headerBg: '#120a0c', previewBg: '#120a0c', actionBarBg: 'rgba(18,10,12,0.85)',
      borderColor: 'rgba(255,255,255,0.06)', mutedText: '#9CA3AF',
    },
    light: {
      primary: '#ffffff', accent: '#f43f5e', accentLight: '#fda4af',
      text: '#1e293b', bg: '#fff1f2', sidebar: '#ffe4e6',
      sidebarCard: '#ffffff', sidebarMuted: '#94a3b8',
      tableBorder: '#E2E8F0', tableHead: '#ffe4e6',
      headerBg: '#fecdd3', previewBg: '#fff1f2', actionBarBg: 'rgba(254,205,211,0.85)',
      borderColor: 'rgba(0,0,0,0.08)', mutedText: '#6B7280',
    },
  },
}

const CURRENCIES = [
  { code: 'PKR', symbol: '₨', name: 'Pakistani Rupee', label: 'روپے', flag: '🇵🇰' },
  { code: 'USD', symbol: '$', name: 'US Dollar', flag: '🇺🇸' },
  { code: 'EUR', symbol: '€', name: 'Euro', flag: '🇪🇺' },
]

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft', icon: Clock, color: '#6B7280' },
  { value: 'unpaid', label: 'Unpaid', icon: XCircle, color: '#f97316' },
  { value: 'paid', label: 'Paid', icon: CheckCircle2, color: '#10B981' },
]

const getCurrency = (code) => CURRENCIES.find((c) => c.code === code) || CURRENCIES[0]

const formatPKR = (num) => {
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

const formatCurrency = (amount, currencyCode) => {
  const c = getCurrency(currencyCode)
  if (c.code === 'PKR') {
    return `${c.symbol} ${formatPKR(amount)}`
  }
  return `${c.symbol}${Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

const LANG = {
  en: {
    invoice: 'INVOICE', from: 'From', billTo: 'Bill To',
    invoiceNo: 'Invoice #', issueDate: 'Issue Date', dueDate: 'Due Date',
    description: 'Description', qty: 'Qty', price: 'Price', tax: 'Tax', amount: 'Amount',
    subtotal: 'Subtotal', taxTotal: 'Tax Total', discount: 'Discount', grandTotal: 'Grand Total',
    notes: 'Notes', terms: 'Terms', paymentDetails: 'Payment Details',
    thankYou: 'Thank you for your business!',
    noItems: 'No line items added yet.',
    paid: 'PAID', unpaid: 'UNPAID', draft: 'DRAFT', overdue: 'OVERDUE',
    status: 'Status', sender: 'Sender', client: 'Client',
    details: 'Details', lineItems: 'Line Items',
    payment: 'Payment', downloadPdf: 'Download PDF',
    preview: 'Preview',
    new: 'New', save: 'Save', drafts: 'Drafts',
    addItem: 'Add Item', uploadLogo: 'Upload Logo', remove: 'Remove',
    yourName: 'Your name', company: 'Company', email: 'Email',
    phone: 'Phone', address: 'Address', clientName: 'Client name',
    currency: 'Currency', flat: 'Flat', percentage: 'Percentage',
    notesPlaceholder: 'Notes to client...', termsPlaceholder: 'Terms & conditions...',
    paymentPlaceholder: 'Bank account details, PayPal email...',
    noDrafts: 'No saved drafts', draftName: 'Draft name...',
    discount: 'Discount', item: 'Item',
    backToForm: 'Back to Form',
    logoDrop: 'Click or drag logo here',
  },
  ur: {
    invoice: 'رسید', from: 'از', billTo: 'وصول کنندہ',
    invoiceNo: 'رسید نمبر', issueDate: 'تاریخ اجراء', dueDate: 'واجب الادا تاریخ',
    description: 'تفصیل', qty: 'تعداد', price: 'قیمت', tax: 'ٹیکس', amount: 'رقم',
    subtotal: 'ذیلی کل', taxTotal: 'کل ٹیکس', discount: 'رعایت', grandTotal: 'کل رقم',
    notes: 'نوٹس', terms: 'شرائط', paymentDetails: 'ادائیگی کی تفصیلات',
    thankYou: 'آپ کے کاروبار کا شکریہ!',
    noItems: 'ابھی تک کوئی آئٹم شامل نہیں کیا گیا۔',
    paid: 'ادا شدہ', unpaid: 'غیر ادا شدہ', draft: 'مسودہ', overdue: 'مدت گزر گئی',
    status: 'حیثیت', sender: 'ارسال کنندہ', client: 'موکل',
    details: 'تفصیلات', lineItems: 'اشیاء',
    payment: 'ادائیگی', downloadPdf: 'پی ڈی ایف ڈاؤن لوڈ',
    preview: 'نمایاں',
    new: 'نیا', save: 'محفوظ', drafts: 'مسودے',
    addItem: 'آئٹم شامل کریں', uploadLogo: 'لوگو اپ لوڈ', remove: 'ہٹائیں',
    yourName: 'آپ کا نام', company: 'کمپنی', email: 'ای میل',
    phone: 'فون', address: 'پتہ', clientName: 'موکل کا نام',
    currency: 'کرنسی', flat: 'فلیٹ', percentage: 'فیصد',
    notesPlaceholder: 'موکل کے لیے نوٹس...', termsPlaceholder: 'شرائط و ضوابط...',
    paymentPlaceholder: 'بینک اکاؤنٹ کی تفصیلات، پے پال ای میل...',
    noDrafts: 'کوئی مسودہ محفوظ نہیں', draftName: 'مسودے کا نام...',
    discount: 'رعایت', item: 'آئٹم',
    backToForm: 'فارم پر واپس جائیں',
    logoDrop: 'لوگو یہاں کلک کریں یا کھینچیں',
  },
}

const tr = (lang, key) => LANG[lang]?.[key] ?? key
const generateId = () => Math.random().toString(36).substring(2, 10)
const defaultItem = () => ({ id: generateId(), description: '', quantity: 1, unitPrice: 0, taxRate: 0 })

const defaultFormState = () => {
  const now = new Date()
  const due = new Date(now)
  due.setDate(due.getDate() + 30)
  return {
    sender: { name: '', company: '', email: '', phone: '', address: '', logo: '' },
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
    notes: 'Thank you for your business!',
    terms: 'Payment due within 30 days.',
    paymentInstructions: 'Bank transfer or PayPal',
  }
}

function AnimatedNumber({ value, format }) {
  const [display, setDisplay] = useState(value)
  const frameRef = useRef(null)
  useEffect(() => {
    const start = display
    const diff = value - start
    const duration = 200
    const startTime = performance.now()
    const animate = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(start + diff * eased)
      if (progress < 1) frameRef.current = requestAnimationFrame(animate)
    }
    frameRef.current = requestAnimationFrame(animate)
    return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current) }
  }, [value])
  return <span>{format ? format(display) : display.toFixed(2)}</span>
}

function CustomSelect({ options, value, onChange, className }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const handle = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])
  const selected = options.find((c) => c.code === value) || options[0]
  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center gap-2 bg-transparent border-b py-2 text-sm focus:outline-none transition-colors text-white`}
      >
        {selected.flag && <span className="text-base leading-none">{selected.flag}</span>}
        <span className="font-mono">{selected.symbol}</span>
        <span>{selected.code}</span>
        <svg className={`ml-auto w-3 h-3 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
      </button>
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 rounded-lg overflow-hidden z-50 border shadow-2xl animate-float-up" style={{ backgroundColor: '#151f31', borderColor: 'rgba(255,255,255,0.08)' }}>
          {options.map((opt) => (
              <button
              key={opt.code}
              type="button"
              onClick={() => { onChange(opt.code); setOpen(false) }}
              className={`w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors ${opt.code === value ? 'text-orange-400 bg-orange-500/10' : 'text-gray-300 hover:bg-gray-700/30'}`}
            >
              {opt.flag && <span className="text-base leading-none">{opt.flag}</span>}
              <span className="font-mono">{opt.symbol}</span>
              <span>{opt.code}</span>
              {opt.label && <span className="text-[10px] text-gray-500 ml-auto">{opt.label}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function FloatField({ value, onChange, onFocus, onBlur, label, icon: Icon, type, placeholder, isActive, name }) {
  const floated = isActive || (typeof value === 'string' ? value.length > 0 : value > 0)
  return (
    <div className="relative">
      {Icon && <Icon size={14} className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 transition-colors ${floated ? 'text-orange-400' : 'text-gray-500'}`} />}
      <input
        type={type || 'text'}
        value={value}
        onChange={onChange}
        onFocus={onFocus}
        onBlur={onBlur}
        placeholder={placeholder}
        className={`peer w-full bg-transparent text-white pt-5 pb-1.5 text-sm focus:outline-none transition-all placeholder-transparent ${Icon ? 'pl-5' : ''} ${floated ? 'border-b-2 border-orange-500/60' : 'border-b border-gray-600/30'} focus:border-b-2 focus:border-orange-500`}
      />
      <span className={`absolute left-0 transition-all pointer-events-none ${Icon ? 'pl-5' : ''} ${floated ? 'text-[10px] -top-0.5 text-orange-400 font-medium' : 'text-sm top-[18px] text-gray-500'}`}>
        {label}
      </span>
    </div>
  )
}

export default function App() {
  const [formData, setFormData] = useState(defaultFormState)
  const [themeKey, setThemeKey] = useState('classic')
  const darkMode = true
  const [language, setLanguage] = useState('en')
  const [focusedField, setFocusedField] = useState(null)
  const [draftName, setDraftName] = useState('')
  const [savedDrafts, setSavedDrafts] = useState([])
  const [showDrafts, setShowDrafts] = useState(false)
  const [showMobilePreview, setShowMobilePreview] = useState(false)
  const previewRef = useRef(null)

  const theme = THEMES[themeKey].dark
  const currency = getCurrency(formData.invoice.currency)

  const isOverdue = formData.invoice.status !== 'paid' &&
    formData.invoice.dueDate &&
    new Date(formData.invoice.dueDate) < new Date(new Date().toISOString().slice(0, 10))

  const effectiveStatus = isOverdue ? 'overdue' : formData.invoice.status

  const setField = useCallback((section, field, value) => {
    setFormData((prev) => ({ ...prev, [section]: { ...prev[section], [field]: value } }))
  }, [])

  const setNested = useCallback((path, value) => {
    setFormData((prev) => {
      const keys = path.split('.')
      const result = { ...prev }
      let obj = result
      for (let i = 0; i < keys.length - 1; i++) obj = obj[keys[i]]
      obj[keys[keys.length - 1]] = value
      return result
    })
  }, [])

  const updateItem = useCallback((id, field, value) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, [field]: ['quantity', 'unitPrice', 'taxRate'].includes(field) ? Number(value) || 0 : value } : item
      ),
    }))
  }, [])

  const addItem = useCallback(() => {
    setFormData((prev) => ({ ...prev, items: [...prev.items, defaultItem()] }))
  }, [])

  const removeItem = useCallback((id) => {
    setFormData((prev) => {
      if (prev.items.length <= 1) return prev
      return { ...prev, items: prev.items.filter((item) => item.id !== id) }
    })
  }, [])

  const handleLogoUpload = useCallback((e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setField('sender', 'logo', ev.target?.result || '')
    reader.readAsDataURL(file)
  }, [setField])

  const newInvoice = useCallback(() => {
    setFormData(defaultFormState())
    setShowMobilePreview(false)
  }, [])

  const lineItemSubtotals = formData.items.map((item) => item.quantity * item.unitPrice)
  const subtotal = lineItemSubtotals.reduce((a, b) => a + b, 0)
  const taxTotals = formData.items.map((item) => item.quantity * item.unitPrice * (item.taxRate / 100))
  const totalTax = taxTotals.reduce((a, b) => a + b, 0)
  let discountAmount = 0
  if (formData.discount.type === 'flat') {
    discountAmount = formData.discount.value
  } else {
    discountAmount = subtotal * (formData.discount.value / 100)
  }
  const grandTotal = subtotal + totalTax - discountAmount

  const handleLogoRemove = useCallback(() => setField('sender', 'logo', ''), [setField])

  const [isGenerating, setIsGenerating] = useState(false)

  const exportPDF = useCallback(async () => {
    const input = previewRef.current
    if (!input) return
    setIsGenerating(true)
    try {
      await document.fonts.load("700 16px 'Noto Nastaliq Urdu'")
      await document.fonts.load("400 16px 'Noto Nastaliq Urdu'")
      await document.fonts.ready
      await new Promise(resolve => setTimeout(resolve, 500))

      const canvas = await html2canvas(input, {
        scale: 2.5,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        allowTaint: true,
        onclone: (clonedDoc) => {
          const style = clonedDoc.createElement('style')
          style.innerHTML = `
            @import url('https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;500;600;700&display=swap');
            .urdu-text, [lang="ur"], [dir="rtl"] * {
              font-family: 'Noto Nastaliq Urdu', serif !important;
              line-height: 2 !important;
              letter-spacing: 0 !important;
            }
          `
          clonedDoc.head.appendChild(style)
          return new Promise(resolve => setTimeout(resolve, 800))
        },
      })
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = pdf.internal.pageSize.getHeight()
      const imgHeight = (canvas.height * pdfWidth) / canvas.width
      let heightLeft = imgHeight
      let position = 0
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight)
      heightLeft -= pdfHeight
      while (heightLeft > 0) {
        position -= pdfHeight
        pdf.addPage()
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight)
        heightLeft -= pdfHeight
      }
      const clientName = formData.client.name.replace(/[^a-zA-Z0-9]/g, '_') || 'Client'
      const invNum = formData.invoice.number.replace(/[^a-zA-Z0-9]/g, '_')
      pdf.save(`Invoice_${invNum}_${clientName}.pdf`)
    } catch (err) { console.error('PDF export error:', err) }
    finally { setIsGenerating(false) }
  }, [formData])

  const saveDraft = useCallback(() => {
    const name = draftName.trim() || `Draft ${savedDrafts.length + 1}`
    const drafts = JSON.parse(localStorage.getItem('invoice_drafts') || '[]')
    const existing = drafts.findIndex((d) => d.name === name)
    const entry = { name, data: formData, theme: themeKey, language, updatedAt: new Date().toISOString() }
    if (existing >= 0) { drafts[existing] = entry } else { drafts.push(entry) }
    localStorage.setItem('invoice_drafts', JSON.stringify(drafts))
    setSavedDrafts(drafts)
    setDraftName('')
  }, [formData, themeKey, language, draftName, savedDrafts])

  const loadDraft = useCallback((draft) => {
    setFormData(draft.data)
    if (draft.theme) setThemeKey(draft.theme)
    if (draft.language) setLanguage(draft.language)
    setShowDrafts(false)
    setShowMobilePreview(false)
  }, [])

  const deleteDraft = useCallback((name) => {
    const drafts = JSON.parse(localStorage.getItem('invoice_drafts') || '[]').filter((d) => d.name !== name)
    localStorage.setItem('invoice_drafts', JSON.stringify(drafts))
    setSavedDrafts(drafts)
  }, [])

  const autoSaveTimer = useRef(null)
  useEffect(() => {
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current)
    autoSaveTimer.current = setTimeout(() => {
      localStorage.setItem('invoice_autosave', JSON.stringify({ data: formData, theme: themeKey, language, darkMode }))
    }, 800)
  }, [formData, themeKey, language, darkMode])

  useEffect(() => {
    try {
      const auto = localStorage.getItem('invoice_autosave')
        if (auto) {
        const parsed = JSON.parse(auto)
        if (parsed.data) setFormData(parsed.data)
        if (parsed.theme) setThemeKey(parsed.theme)
        if (parsed.language) setLanguage(parsed.language)
        
      }
      const drafts = JSON.parse(localStorage.getItem('invoice_drafts') || '[]')
      setSavedDrafts(drafts)
    } catch { }
  }, [])

  const focus = (name) => setFocusedField(name)
  const blur = () => setFocusedField(null)
  const isFocused = (name) => focusedField === name
  const floated = (name, val) => isFocused(name) || (typeof val === 'string' ? val.length > 0 : val > 0)

  const colDefs = [
    { key: 'description', labelKey: 'description', numeric: false },
    { key: 'qty', labelKey: 'qty', numeric: true },
    { key: 'price', labelKey: 'price', numeric: true },
    { key: 'tax', labelKey: 'tax', numeric: true },
    { key: 'amount', labelKey: 'amount', numeric: true },
  ]
  const orderedCols = language === 'ur' ? [...colDefs].reverse() : colDefs

  const sectionTitleClass = 'text-[11px] font-bold uppercase tracking-[0.15em] mb-4 flex items-center gap-2.5'
  const sidebarBg = theme.sidebar
  const sidebarText = darkMode ? 'text-white' : 'text-gray-800'
  const sidebarMuted = darkMode ? 'text-gray-400' : 'text-gray-500'
  const sidebarInput = darkMode ? 'text-white border-gray-600/30' : 'text-gray-800 border-gray-300'
  const sidebarCard = theme.sidebarCard
  const sidebarCardBorder = darkMode ? 'border-gray-700/30' : 'border-gray-200'
  const subtleCardBg = theme.text === '#ffffff' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)'
  const draftHoverClass = theme.text === '#ffffff' ? 'hover:bg-gray-700/30' : 'hover:bg-gray-100'

  const statusPills = [
    { value: 'draft', color: '#6B7280', bg: 'bg-gray-500/15', dot: 'bg-gray-500' },
    { value: 'unpaid', color: '#f97316', bg: 'bg-orange-500/15', dot: 'bg-orange-500' },
    { value: 'paid', color: '#10B981', bg: 'bg-emerald-500/15', dot: 'bg-emerald-500' },
  ]
  if (isOverdue) {
    statusPills.push({ value: 'overdue', color: '#EF4444', bg: 'bg-red-500/15', dot: 'bg-red-500' })
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex grain" style={{ fontFamily: "'DM Sans', system-ui, sans-serif", background: theme.bg, color: theme.text, transition: 'all 0.3s ease' }}>
      {/* ===== SIDEBAR FORM ===== */}
      <div className={`form-panel ${showMobilePreview ? 'hidden' : 'flex'} lg:flex flex-col w-full lg:w-[42%] xl:w-[38%] overflow-hidden transition-colors duration-300`} style={{ backgroundColor: sidebarBg }}>
        {/* HEADER */}
        <div className="relative flex items-center justify-between px-5 py-3.5 shrink-0 border-b" style={{ backgroundColor: theme.headerBg, borderColor: theme.borderColor }}>
            <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full shadow-lg" style={{ backgroundColor: theme.accent, boxShadow: `0 0 8px ${theme.accent}80` }} />
            <span className="font-heading text-lg font-bold tracking-tight" style={{ color: theme.text }}>Invoice</span>
            <span className="font-heading font-light italic text-lg text-gray-500">Studio</span>
          </div>
          <div className="flex items-center gap-2">
            {Object.entries(THEMES).map(([key, t]) => (
              <button
                key={key}
                onClick={() => setThemeKey(key)}
                className={`w-5 h-5 rounded-full border-2 transition-all ${themeKey === key ? 'border-orange-400 scale-110 shadow-[0_0_6px_rgba(249,115,22,0.5)]' : 'border-transparent opacity-50 hover:opacity-100'}`}
                style={{ backgroundColor: t.dark.accent }}
                title={t.name}
              />
            ))}

            <div className="w-px h-4" style={{ backgroundColor: theme.borderColor }} />
            
            <button
              onClick={() => setLanguage(language === 'en' ? 'ur' : 'en')}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider transition-all uppercase border ${language === 'ur' ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' : (darkMode ? 'text-gray-400 border-gray-600 hover:text-white hover:border-gray-400' : 'text-gray-500 border-gray-300 hover:text-gray-800 hover:border-gray-500')}`}
            >
              {language === 'en' ? 'EN' : 'اردو'}
            </button>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-px">
            <div className="h-full animate-glow-line" style={{ background: `linear-gradient(90deg, transparent, ${theme.accent}, transparent)`, opacity: 0.5 }} />
          </div>
        </div>

        {/* FORM BODY */}
        <div className="flex-1 overflow-y-auto scrollbar-sidebar px-5 py-5 space-y-7">
          {/* STATUS PILLS */}
          <div className="status-bar flex gap-2 flex-wrap">
            {statusPills.map((pill) => {
              const isActive = effectiveStatus === pill.value
              const label = tr(language, pill.value)
              return (
                <button
                  key={pill.value}
                  onClick={() => {
                    if (pill.value === 'overdue') return
                    setNested('invoice.status', pill.value)
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold tracking-wider transition-all duration-200 ${pill.value === 'overdue' ? 'cursor-default' : ''}`}
                  style={{
                    backgroundColor: isActive ? pill.color + '20' : 'transparent',
                    color: isActive ? pill.color : '#6B7280',
                    border: `1px solid ${isActive ? pill.color + '50' : 'transparent'}`,
                    boxShadow: isActive ? `0 0 12px ${pill.color}30` : 'none',
                  }}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${isActive ? '' : 'opacity-40'}`} style={{ backgroundColor: pill.color }} />
                  {label}
                </button>
              )
            })}
          </div>

          {/* SENDER */}
          <div className={`rounded-xl p-4 border transition-colors sidebarCardBorder`} style={{ backgroundColor: sidebarCard }}>
            <h3 className={sectionTitleClass} style={{ color: theme.accent }}><Building2 size={13} /> {tr(language, 'sender')}</h3>
            <div className="h-px w-8 mb-4 rounded" style={{ backgroundColor: theme.accent, opacity: 0.5 }} />
            <div className="space-y-3">
              <FloatField name="sender.name" label={tr(language, 'yourName')} value={formData.sender.name} onChange={(e) => setField('sender', 'name', e.target.value)} onFocus={() => focus('sender.name')} onBlur={blur} isActive={floated('sender.name', formData.sender.name)} />
              <FloatField name="sender.company" label={tr(language, 'company')} value={formData.sender.company} onChange={(e) => setField('sender', 'company', e.target.value)} onFocus={() => focus('sender.company')} onBlur={blur} isActive={floated('sender.company', formData.sender.company)} />
              <FloatField name="sender.email" label={tr(language, 'email')} icon={Mail} value={formData.sender.email} onChange={(e) => setField('sender', 'email', e.target.value)} onFocus={() => focus('sender.email')} onBlur={blur} isActive={floated('sender.email', formData.sender.email)} />
              <FloatField name="sender.phone" label={tr(language, 'phone')} icon={Phone} value={formData.sender.phone} onChange={(e) => setField('sender', 'phone', e.target.value)} onFocus={() => focus('sender.phone')} onBlur={blur} isActive={floated('sender.phone', formData.sender.phone)} />
              <FloatField name="sender.address" label={tr(language, 'address')} icon={MapPin} value={formData.sender.address} onChange={(e) => setField('sender', 'address', e.target.value)} onFocus={() => focus('sender.address')} onBlur={blur} isActive={floated('sender.address', formData.sender.address)} />
              {/* Logo Upload */}
              <div>
                {formData.sender.logo ? (
                  <div className="relative inline-block mt-2">
                    <img src={formData.sender.logo} alt="Logo" className="h-16 w-16 object-contain rounded-lg border border-dashed border-gray-600/40 p-1" />
                    <button onClick={handleLogoRemove} className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors shadow-lg">
                      <X size={10} />
                    </button>
                  </div>
                ) : (
                  <label className={`flex flex-col items-center justify-center mt-2 border-2 border-dashed rounded-xl py-4 px-3 cursor-pointer transition-all hover:border-orange-500/50 ${darkMode ? 'border-gray-600/30' : 'border-gray-300'}`}>
                    <Upload size={18} className="text-gray-500 mb-1.5" />
                    <span className="text-[11px] text-gray-500">{tr(language, 'logoDrop')}</span>
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* CLIENT */}
          <div className={`rounded-xl p-4 border transition-colors sidebarCardBorder`} style={{ backgroundColor: sidebarCard }}>
            <h3 className={sectionTitleClass} style={{ color: theme.accent }}><Mail size={13} /> {tr(language, 'client')}</h3>
            <div className="h-px w-8 mb-4 rounded" style={{ backgroundColor: theme.accent, opacity: 0.5 }} />
            <div className="space-y-3">
              <FloatField name="client.name" label={tr(language, 'clientName')} value={formData.client.name} onChange={(e) => setField('client', 'name', e.target.value)} onFocus={() => focus('client.name')} onBlur={blur} isActive={floated('client.name', formData.client.name)} />
              <FloatField name="client.company" label={tr(language, 'company')} value={formData.client.company} onChange={(e) => setField('client', 'company', e.target.value)} onFocus={() => focus('client.company')} onBlur={blur} isActive={floated('client.company', formData.client.company)} />
              <FloatField name="client.email" label={tr(language, 'email')} icon={Mail} value={formData.client.email} onChange={(e) => setField('client', 'email', e.target.value)} onFocus={() => focus('client.email')} onBlur={blur} isActive={floated('client.email', formData.client.email)} />
              <FloatField name="client.address" label={tr(language, 'address')} icon={MapPin} value={formData.client.address} onChange={(e) => setField('client', 'address', e.target.value)} onFocus={() => focus('client.address')} onBlur={blur} isActive={floated('client.address', formData.client.address)} />
            </div>
          </div>

          {/* DETAILS */}
          <div className={`rounded-xl p-4 border transition-colors sidebarCardBorder`} style={{ backgroundColor: sidebarCard }}>
            <h3 className={sectionTitleClass} style={{ color: theme.accent }}><Hash size={13} /> {tr(language, 'details')}</h3>
            <div className="h-px w-8 mb-4 rounded" style={{ backgroundColor: theme.accent, opacity: 0.5 }} />
            <div className="space-y-3">
              <div className="form-row-2col grid grid-cols-2 gap-3">
                <div>
                  <label className={`text-[10px] uppercase tracking-widest mb-1 block ${sidebarMuted}`}>{tr(language, 'invoiceNo')}</label>
                  <input value={formData.invoice.number} onChange={(e) => setField('invoice', 'number', e.target.value)} className={`w-full bg-transparent border-b py-1.5 text-sm focus:outline-none focus:border-orange-500 transition-colors ${sidebarInput}`} />
                </div>
                <div>
                  <label className={`text-[10px] uppercase tracking-widest mb-1 block ${sidebarMuted}`}>{tr(language, 'currency')}</label>
                  <CustomSelect options={CURRENCIES} value={formData.invoice.currency} onChange={(v) => setField('invoice', 'currency', v)} />
                </div>
              </div>
              <div className="form-row-2col grid grid-cols-2 gap-3">
                <div className="relative">
                  <label className={`text-[10px] uppercase tracking-widest mb-1 block ${sidebarMuted}`}>{tr(language, 'issueDate')}</label>
                  <div className="relative">
                    <Calendar size={14} className="absolute left-0 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                    <input type="date" value={formData.invoice.issueDate} onChange={(e) => setField('invoice', 'issueDate', e.target.value)} className={`w-full bg-transparent border-b py-1.5 pl-5 pr-1 text-sm focus:outline-none focus:border-orange-500 transition-all ${sidebarInput} ${darkMode ? '[color-scheme:dark] [&::-webkit-calendar-picker-indicator]:invert' : '[color-scheme:light]'}`} />

                    <input type="date" value={formData.invoice.dueDate} onChange={(e) => setField('invoice', 'dueDate', e.target.value)} className={`w-full bg-transparent border-b py-1.5 pl-5 pr-1 text-sm focus:outline-none focus:border-orange-500 transition-all ${sidebarInput} ${darkMode ? '[color-scheme:dark] [&::-webkit-calendar-picker-indicator]:invert' : '[color-scheme:light]'}`} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* LINE ITEMS */}
          <div className={`rounded-xl p-4 border transition-colors sidebarCardBorder`} style={{ backgroundColor: sidebarCard }}>
            <div className="flex items-center justify-between mb-1">
              <h3 className={sectionTitleClass} style={{ color: theme.accent }}><Tag size={13} /> {tr(language, 'lineItems')}</h3>
              <button onClick={addItem} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all hover:shadow-lg" style={{ backgroundColor: theme.accent + '20', color: theme.accent }}>
                <Plus size={12} /> {tr(language, 'addItem')}
              </button>
            </div>
            <div className="h-px w-8 mb-3 rounded" style={{ backgroundColor: theme.accent, opacity: 0.5 }} />
            <div className="space-y-2.5">
              {formData.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="animate-slide-in rounded-xl border p-3.5 transition-all hover:shadow-md"
                  style={{ backgroundColor: subtleCardBg, borderColor: theme.borderColor }}
                >
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider" style={{ backgroundColor: theme.accent + '20', color: theme.accent }}>
                      {tr(language, 'item')} {idx + 1}
                    </span>
                    {formData.items.length > 1 && (
                      <button onClick={() => removeItem(item.id)} className="text-gray-500 hover:text-red-400 hover:scale-110 transition-all">
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                  <input
                    placeholder={tr(language, 'description')}
                    value={item.description}
                    onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                    className={`w-full bg-transparent border-b py-1.5 text-sm mb-2.5 focus:outline-none focus:border-orange-500 transition-colors placeholder-gray-500 ${sidebarInput}`}
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className={`text-[9px] uppercase tracking-widest ${sidebarMuted}`}>{tr(language, 'qty')}</label>
                      <input type="number" min="0" step="1" value={item.quantity} onChange={(e) => updateItem(item.id, 'quantity', e.target.value)} className={`w-full bg-transparent border-b py-1 text-xs focus:outline-none focus:border-orange-500 transition-colors ${sidebarInput}`} />
                    </div>
                    <div>
                      <label className={`text-[9px] uppercase tracking-widest ${sidebarMuted}`}>{tr(language, 'price')}</label>
                      <input type="number" min="0" step="0.01" value={item.unitPrice} onChange={(e) => updateItem(item.id, 'unitPrice', e.target.value)} className={`w-full bg-transparent border-b py-1 text-xs focus:outline-none focus:border-orange-500 transition-colors ${sidebarInput}`} />
                    </div>
                    <div>
                      <label className={`text-[9px] uppercase tracking-widest ${sidebarMuted}`}>{tr(language, 'tax')} %</label>
                      <input type="number" min="0" max="100" step="0.1" value={item.taxRate} onChange={(e) => updateItem(item.id, 'taxRate', e.target.value)} className={`w-full bg-transparent border-b py-1 text-xs focus:outline-none focus:border-orange-500 transition-colors ${sidebarInput}`} />
                    </div>
                  </div>
                  <div className="text-right text-xs mt-2 font-semibold" style={{ color: theme.accent }}>
                    = {formatCurrency(item.quantity * item.unitPrice, formData.invoice.currency)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* DISCOUNT */}
          <div className={`rounded-xl p-4 border transition-colors sidebarCardBorder`} style={{ backgroundColor: sidebarCard }}>
            <h3 className={sectionTitleClass} style={{ color: theme.accent }}><Percent size={13} /> {tr(language, 'discount')}</h3>
            <div className="h-px w-8 mb-4 rounded" style={{ backgroundColor: theme.accent, opacity: 0.5 }} />
            <div className="flex gap-3">
              <select value={formData.discount.type} onChange={(e) => setNested('discount.type', e.target.value)} className={`bg-transparent border-b py-2 text-sm focus:outline-none focus:border-orange-500 transition-colors cursor-pointer ${sidebarInput}`}>
                <option value="flat" className={darkMode ? 'bg-gray-900' : 'bg-white'}>{tr(language, 'flat')} ({currency.symbol})</option>
                <option value="percentage" className={darkMode ? 'bg-gray-900' : 'bg-white'}>{tr(language, 'percentage')} (%)</option>
              </select>
              <input type="number" min="0" step="0.01" value={formData.discount.value} onChange={(e) => setNested('discount.value', Number(e.target.value) || 0)} className={`flex-1 bg-transparent border-b py-2 text-sm focus:outline-none focus:border-orange-500 transition-colors ${sidebarInput}`} placeholder="0" />
            </div>
          </div>

          {/* NOTES & TERMS */}
          <div className="form-row-2col grid grid-cols-2 gap-3">
            <div className={`rounded-xl p-4 border transition-colors sidebarCardBorder`} style={{ backgroundColor: sidebarCard }}>
              <h3 className={sectionTitleClass} style={{ color: theme.accent }}><FileText size={13} /> {tr(language, 'notes')}</h3>
              <div className="h-px w-8 mb-3 rounded" style={{ backgroundColor: theme.accent, opacity: 0.5 }} />
              <textarea value={formData.notes} onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))} className={`w-full bg-transparent border rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-orange-500 transition-colors placeholder-gray-500 resize-none h-20 ${sidebarInput}`} placeholder={tr(language, 'notesPlaceholder')} />
            </div>
            <div className={`rounded-xl p-4 border transition-colors sidebarCardBorder`} style={{ backgroundColor: sidebarCard }}>
              <h3 className={sectionTitleClass} style={{ color: theme.accent }}><FileText size={13} /> {tr(language, 'terms')}</h3>
              <div className="h-px w-8 mb-3 rounded" style={{ backgroundColor: theme.accent, opacity: 0.5 }} />
              <textarea value={formData.terms} onChange={(e) => setFormData((prev) => ({ ...prev, terms: e.target.value }))} className={`w-full bg-transparent border rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-orange-500 transition-colors placeholder-gray-500 resize-none h-20 ${sidebarInput}`} placeholder={tr(language, 'termsPlaceholder')} />
            </div>
          </div>

          {/* PAYMENT */}
          <div className={`rounded-xl p-4 border transition-colors sidebarCardBorder`} style={{ backgroundColor: sidebarCard }}>
            <h3 className={sectionTitleClass} style={{ color: theme.accent }}><CreditCard size={13} /> {tr(language, 'payment')}</h3>
            <div className="h-px w-8 mb-3 rounded" style={{ backgroundColor: theme.accent, opacity: 0.5 }} />
            <textarea value={formData.paymentInstructions} onChange={(e) => setFormData((prev) => ({ ...prev, paymentInstructions: e.target.value }))} className={`w-full bg-transparent border rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-orange-500 transition-colors placeholder-gray-500 resize-none h-14 ${sidebarInput}`} placeholder={tr(language, 'paymentPlaceholder')} />
          </div>
        </div>

        {/* BOTTOM ACTION BAR */}
        <div className="bottom-action-bar shrink-0 px-4 py-3 flex items-center gap-2 flex-wrap" style={{
          background: theme.actionBarBg,
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderTop: `1px solid ${theme.borderColor}`,
        }}>
          <button onClick={newInvoice} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all hover:-translate-y-0.5 hover:shadow-lg" style={{ color: theme.mutedText }}>
            <FilePlus size={14} /> {tr(language, 'new')}
          </button>
          <button onClick={saveDraft} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all hover:-translate-y-0.5 hover:shadow-lg" style={{ color: theme.mutedText }}>
            <Save size={14} /> {tr(language, 'save')}
          </button>
          <div className="relative">
            <button onClick={() => setShowDrafts(!showDrafts)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all hover:-translate-y-0.5 hover:shadow-lg" style={{ color: theme.mutedText }}>
              <FolderOpen size={14} /> {tr(language, 'drafts')} ({savedDrafts.length})
            </button>
              {showDrafts && (
              <div className="absolute bottom-full left-0 mb-2 w-64 rounded-xl overflow-hidden shadow-2xl border z-50 animate-float-up" style={{ backgroundColor: theme.sidebarCard, borderColor: theme.borderColor }}>
                <div className={`p-3 border-b ${'border-gray-700/50'}`}>
                  <input placeholder={tr(language, 'draftName')} value={draftName} onChange={(e) => setDraftName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') saveDraft() }} className={`w-full bg-transparent border-b py-1 text-xs focus:outline-none focus:border-orange-500 transition-colors placeholder-gray-500 ${sidebarInput}`} />
                </div>
                {savedDrafts.length === 0 ? (
                  <div className={`p-4 text-center text-xs ${sidebarMuted}`}>{tr(language, 'noDrafts')}</div>
                ) : (
                  savedDrafts.map((d) => (
                    <div key={d.name} className={`flex items-center justify-between px-3 py-2 transition-colors cursor-pointer group ${draftHoverClass}`} onClick={() => loadDraft(d)}>
                      <div>
                        <div className="text-xs" style={{ color: theme.text }}>{d.name}</div>
                        <div className={`text-[10px] ${sidebarMuted}`}>{new Date(d.updatedAt).toLocaleDateString()}</div>
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); deleteDraft(d.name) }} className={`opacity-0 group-hover:opacity-100 transition-all ${'text-gray-600 hover:text-red-400'}`}>
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
          <div className="flex-1" />
          <button onClick={() => setShowMobilePreview(true)} className="lg:hidden flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all hover:-translate-y-0.5" style={{ background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent}dd)`, color: '#fff' }}>
            {tr(language, 'preview')}
          </button>
          <button onClick={exportPDF} disabled={isGenerating} className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition-all hover:-translate-y-0.5 animate-pulse-glow disabled:opacity-50 disabled:hover:-translate-y-0" style={{ background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent}cc)`, color: '#fff', boxShadow: `0 4px 15px ${theme.accent}40` }}>
            <Download size={14} /> {isGenerating ? '⏳' : tr(language, 'downloadPdf')}
          </button>
        </div>
      </div>

      {/* ===== PREVIEW PANEL ===== */}
      <div className={`${showMobilePreview ? 'flex' : 'hidden'} lg:flex flex-col flex-1 overflow-hidden`} style={{ backgroundColor: theme.previewBg }}>
        {/* Mobile preview header */}
        <div className="lg:hidden flex items-center justify-between px-4 py-3 no-print" style={{ backgroundColor: theme.headerBg, borderBottom: `1px solid ${theme.borderColor}` }}>
          <button onClick={() => setShowMobilePreview(false)} className="text-sm transition-colors" style={{ color: theme.mutedText }}>&larr; {tr(language, 'backToForm')}</button>
          <div className="flex items-center gap-2">
            <button onClick={exportPDF} disabled={isGenerating} className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all disabled:opacity-50" style={{ background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent}cc)`, color: '#fff' }}>
              <Download size={14} /> {isGenerating ? '⏳' : tr(language, 'downloadPdf')}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-preview p-4 lg:p-8 xl:p-12 flex justify-center">
          <div
            id="invoice-preview"
            ref={previewRef}
            className="w-full print-area relative overflow-hidden"
            style={{ width: '210mm', minHeight: '297mm', backgroundColor: '#fff', boxShadow: `0 25px 50px -12px rgba(0,0,0,0.4), 0 0 0 1px rgba(0,0,0,0.05)`, borderTop: `3px solid ${theme.accent}` }}
          >
            {/* Company watermark */}
            {(() => {
              const name = (formData.sender.company || formData.sender.name || 'INVOICE').toUpperCase()
              const size = name.length > 15 ? 48 : name.length > 10 ? 60 : 72
              return (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-[30deg] font-bold pointer-events-none select-none z-0 leading-none" style={{ fontSize: size + 'px', color: theme.accent + '08', fontFamily: "'Syne', sans-serif", letterSpacing: '4px', whiteSpace: 'nowrap' }}>
                  {name}
                </div>
              )
            })()}

            <div
              dir={language === 'ur' ? 'rtl' : 'ltr'}
              className="relative z-10"
              style={{
                fontFamily: language === 'ur' ? "'Noto Nastaliq Urdu', serif" : "'DM Sans', system-ui, sans-serif",
                lineHeight: language === 'ur' ? 2 : undefined,
                letterSpacing: language === 'ur' ? 0 : undefined,
                wordSpacing: language === 'ur' ? '2px' : undefined,
              }}
            >
              {/* Status Badge */}
              {(effectiveStatus === 'paid' || effectiveStatus === 'unpaid' || effectiveStatus === 'overdue') && (
                <div className="flex justify-end px-8 pt-6">
                  <div className="px-4 py-1 rounded-md text-xs font-bold uppercase tracking-widest" style={{ backgroundColor: effectiveStatus === 'paid' ? '#10B981' : effectiveStatus === 'overdue' ? '#EF4444' : '#f97316', color: '#fff' }}>
                    {tr(language, effectiveStatus)}
                  </div>
                </div>
              )}

              {/* Header */}
              <div className="px-8 pt-8 pb-4" style={{ backgroundColor: theme.headerBg }}>
                <div className="flex items-start justify-between" style={{ flexDirection: language === 'ur' ? 'row-reverse' : 'row' }}>
                  <div className="flex items-center gap-4" style={{ flexDirection: language === 'ur' ? 'row-reverse' : 'row' }}>
                    {formData.sender.logo && (
                      <img src={formData.sender.logo} alt="Logo" className="w-14 h-14 object-contain rounded-lg bg-white/10 p-1" />
                    )}
                    <div style={{ textAlign: language === 'ur' ? 'right' : 'left' }}>
                      <h1 className="text-2xl font-heading font-bold text-white leading-tight">{formData.sender.company || formData.sender.name || 'Your Company'}</h1>
                      {formData.sender.name && formData.sender.company && (
                        <p className="text-white/60 text-xs mt-0.5">{formData.sender.name}</p>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px', textAlign: 'right' }}>
                    <span style={{
                      fontFamily: language === 'ur' ? "'Noto Nastaliq Urdu', serif" : "'Syne', sans-serif",
                      fontSize: language === 'ur' ? '30px' : '28px',
                      fontWeight: language === 'ur' ? '600' : '700',
                      color: theme.accent,
                      lineHeight: language === 'ur' ? 2 : 1.3,
                      letterSpacing: language === 'ur' ? 0 : undefined,
                      direction: language === 'ur' ? 'rtl' : 'ltr',
                      textShadow: `0 0 20px ${theme.accent}20`,
                    }}>
                      {tr(language, 'invoice')}
                    </span>
                    <span style={{ direction: 'ltr', unicodeBidi: 'embed', fontSize: '13px', color: '#94a3b8', fontFamily: "'DM Sans', sans-serif", letterSpacing: '0.5px' }}>
                      {formData.invoice.number}
                    </span>
                  </div>
                </div>
              </div>
              <div className="h-1" style={{ backgroundColor: theme.accent }} />

              {/* Info */}
              <div className="px-8 py-6 grid grid-cols-2 gap-8">
                <div style={{ textAlign: language === 'ur' ? 'right' : 'left' }}>
                  <p className={`text-[10px] uppercase font-bold mb-2 ${language === 'ur' ? '' : 'tracking-widest'}`} style={{ color: theme.accent }}>{tr(language, 'from')}</p>
                  <p className="text-sm font-medium text-gray-900">{formData.sender.name || formData.sender.company || '—'}</p>
                  {formData.sender.name && formData.sender.company && <p className="text-xs text-gray-500">{formData.sender.company}</p>}
                  {formData.sender.email && <p className="text-xs text-gray-500 mt-0.5" dir="ltr">{formData.sender.email}</p>}
                  {formData.sender.phone && <p className="text-xs text-gray-500" dir="ltr">{formData.sender.phone}</p>}
                  {formData.sender.address && <p className="text-xs text-gray-500 mt-0.5 max-w-[200px]" dir="ltr">{formData.sender.address}</p>}
                </div>
                <div style={{ textAlign: language === 'ur' ? 'right' : 'left' }}>
                  <p className={`text-[10px] uppercase font-bold mb-2 ${language === 'ur' ? '' : 'tracking-widest'}`} style={{ color: theme.accent }}>{tr(language, 'billTo')}</p>
                  <p className="text-sm font-medium text-gray-900">{formData.client.name || '—'}</p>
                  {formData.client.company && <p className="text-xs text-gray-500">{formData.client.company}</p>}
                  {formData.client.email && <p className="text-xs text-gray-500 mt-0.5" dir="ltr">{formData.client.email}</p>}
                  {formData.client.address && <p className="text-xs text-gray-500 mt-0.5 max-w-[200px]" dir="ltr">{formData.client.address}</p>}
                </div>
              </div>

              {/* Dates */}
              <div className="px-8 pb-4 grid grid-cols-2 gap-8 text-xs" style={{ direction: language === 'ur' ? 'rtl' : 'ltr' }}>
                <div><span className="text-gray-400">{tr(language, 'issueDate')}:</span> <span className="font-medium text-gray-700" dir="ltr">{formData.invoice.issueDate ? new Date(formData.invoice.issueDate + 'T12:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}</span></div>
                <div><span className="text-gray-400">{tr(language, 'dueDate')}:</span> <span className="font-medium text-gray-700" dir="ltr">{formData.invoice.dueDate ? new Date(formData.invoice.dueDate + 'T12:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}</span></div>
              </div>

              {/* Table */}
              <div className="px-8 py-4">
                <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: theme.tableHead, borderBottom: `2px solid ${theme.accent}` }}>
                      {orderedCols.map((col) => (
                        <th key={col.key} className={`py-2.5 px-3 text-[10px] uppercase font-bold ${language === 'ur' ? '' : 'tracking-widest'} ${col.numeric || language === 'ur' ? 'text-right' : 'text-left'}`} style={{ color: theme.text }}>
                          {tr(language, col.labelKey)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {formData.items.length === 0 || formData.items.every((i) => !i.description) ? (
                      <tr><td colSpan={5} className="text-center py-8 text-gray-400 text-sm italic">{tr(language, 'noItems')}</td></tr>
                    ) : (
                      formData.items.map((item) => (
                        <tr key={item.id} className="border-b" style={{ borderColor: theme.tableBorder }}>
                          {orderedCols.map((col) => {
                            let content, cls
                            switch (col.key) {
                              case 'description':
                                content = item.description || '—'
                                cls = `py-2.5 px-3 text-sm text-gray-800 ${language === 'ur' ? 'text-right' : 'text-left'}`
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
                                cls = 'py-2.5 px-3 text-sm font-medium text-right font-mono'
                                break
                            }
                            return (
                              <td key={col.key} className={cls} style={col.key === 'amount' ? { color: theme.text } : {}} dir={col.numeric ? 'ltr' : undefined}>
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
                    <span className="font-mono font-medium text-gray-800" dir="ltr"><AnimatedNumber value={subtotal} format={(v) => formatCurrency(v, formData.invoice.currency)} /></span>
                  </div>
                  <div className="flex justify-between text-sm py-1">
                    <span className={`text-gray-500 ${language === 'ur' ? 'text-right' : ''}`}>{tr(language, 'taxTotal')}</span>
                    <span className="font-mono font-medium text-gray-800" dir="ltr"><AnimatedNumber value={totalTax} format={(v) => formatCurrency(v, formData.invoice.currency)} /></span>
                  </div>
                  {formData.discount.value > 0 && (
                    <div className="flex justify-between text-sm py-1">
                      <span className={`text-gray-500 ${language === 'ur' ? 'text-right' : ''}`}>{tr(language, 'discount')}{formData.discount.type === 'percentage' ? ` (${formData.discount.value}%)` : ''}</span>
                      <span className="font-mono font-medium text-red-600" dir="ltr">-{formatCurrency(discountAmount, formData.invoice.currency)}</span>
                    </div>
                  )}
                  <div className="border-t-2 pt-2 mt-2" style={{ borderColor: theme.borderColor }}>
                    <div className="flex justify-between text-base">
                      <span className="font-bold" style={{ color: theme.text }}>{tr(language, 'grandTotal')}</span>
                      <span className="font-bold font-mono text-lg" style={{ color: theme.accent }} dir="ltr"><AnimatedNumber value={grandTotal} format={(v) => formatCurrency(v, formData.invoice.currency)} /></span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notes & Terms */}
              {(formData.notes || formData.terms) && (
                <div className="px-8 py-6 grid grid-cols-2 gap-6 border-t" style={{ borderColor: theme.tableBorder }}>
                  {formData.notes && (
                    <div style={{ textAlign: language === 'ur' ? 'right' : 'left' }}>
                      <p className={`text-[10px] uppercase font-bold mb-1.5 ${language === 'ur' ? '' : 'tracking-widest'}`} style={{ color: theme.accent }}>{tr(language, 'notes')}</p>
                      <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-wrap" dir={language === 'ur' ? 'rtl' : 'ltr'}>{formData.notes}</p>
                    </div>
                  )}
                  {formData.terms && (
                    <div style={{ textAlign: language === 'ur' ? 'right' : 'left' }}>
                      <p className={`text-[10px] uppercase font-bold mb-1.5 ${language === 'ur' ? '' : 'tracking-widest'}`} style={{ color: theme.accent }}>{tr(language, 'terms')}</p>
                      <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-wrap" dir={language === 'ur' ? 'rtl' : 'ltr'}>{formData.terms}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Payment */}
              {formData.paymentInstructions && (
                <div className="px-8 pb-8" style={{ textAlign: language === 'ur' ? 'right' : 'left' }}>
                  <p className={`text-[10px] uppercase font-bold mb-1.5 ${language === 'ur' ? '' : 'tracking-widest'}`} style={{ color: theme.accent }}>{tr(language, 'paymentDetails')}</p>
                  <p className="text-xs text-gray-600 whitespace-pre-wrap" dir={language === 'ur' ? 'rtl' : 'ltr'}>{formData.paymentInstructions}</p>
                </div>
              )}

              {/* Footer */}
              <div className="text-center py-4 text-[10px] text-gray-400 border-t" style={{ borderColor: theme.tableBorder }}>
                {tr(language, 'thankYou')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
