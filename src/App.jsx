import { useState, useEffect, useCallback, useRef } from 'react'
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'
import {
  Building2, Mail, Phone, MapPin, Upload, Plus, Trash2,
  Download, Save, FolderOpen, FilePlus, Hash,
  Percent, Tag, FileText, CreditCard, X, Calendar,
  Sun, Moon, LayoutTemplate, Truck, PenLine, Check,
} from 'lucide-react'

import { THEMES, CURRENCIES } from './constants'
import {
  getCurrency, formatCurrency, tr, defaultItem, defaultFormState, computeTotals,
  loadAutosave, loadDrafts, saveBusinessProfile,
} from './utils'
import FloatField from './components/FloatField'
import CustomSelect from './components/CustomSelect'
import { TEMPLATES } from './templates/registry'
import { TemplateRenderer } from './templates'

const AUTO = loadAutosave()

export default function App() {
  const [formData, setFormData] = useState(() => (AUTO?.data ? { ...defaultFormState(), ...AUTO.data } : defaultFormState()))
  const [themeKey, setThemeKey] = useState(() => AUTO?.theme || 'classic')
  const [darkMode, setDarkMode] = useState(() => (typeof AUTO?.darkMode === 'boolean' ? AUTO.darkMode : true))
  const [templateKey, setTemplateKey] = useState(() => AUTO?.template || 'classic')
  const [language, setLanguage] = useState(() => AUTO?.language || 'en')
  const [focusedField, setFocusedField] = useState(null)
  const [draftName, setDraftName] = useState('')
  const [savedDrafts, setSavedDrafts] = useState(() => loadDrafts())
  const [showDrafts, setShowDrafts] = useState(false)
  const [showMobilePreview, setShowMobilePreview] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [businessSaved, setBusinessSaved] = useState(false)
  const previewRef = useRef(null)

  const theme = THEMES[themeKey][darkMode ? 'dark' : 'light']
  const currency = getCurrency(formData.invoice.currency)
  const totals = computeTotals(formData)

  const t = (key) => tr(language, key)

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
      for (let i = 0; i < keys.length - 1; i++) {
        obj[keys[i]] = { ...obj[keys[i]] }
        obj = obj[keys[i]]
      }
      obj[keys[keys.length - 1]] = value
      return result
    })
  }, [])

  const updateItem = useCallback((id, field, value) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id
          ? { ...item, [field]: ['quantity', 'unitPrice', 'taxRate'].includes(field) ? Number(value) || 0 : value }
          : item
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

  const handleLogoRemove = useCallback(() => setField('sender', 'logo', ''), [setField])

  const newInvoice = useCallback(() => {
    setFormData(defaultFormState())
    setShowMobilePreview(false)
  }, [])

  // Save the sender details once; defaultFormState auto-fills them into every new invoice.
  const saveBusiness = useCallback(() => {
    saveBusinessProfile(formData.sender)
    setBusinessSaved(true)
    setTimeout(() => setBusinessSaved(false), 2000)
  }, [formData.sender])

  const exportPDF = useCallback(async () => {
    const input = previewRef.current
    if (!input) return
    setIsGenerating(true)
    try {
      // Make sure fonts (esp. Urdu) are loaded before we rasterize.
      try {
        await document.fonts.load("700 16px 'Noto Nastaliq Urdu'")
        await document.fonts.load("400 16px 'Noto Nastaliq Urdu'")
        await document.fonts.ready
      } catch { /* font API best-effort */ }
      await new Promise((resolve) => setTimeout(resolve, 300))

      const canvas = await html2canvas(input, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      })

      if (!canvas.width || !canvas.height) {
        throw new Error('Rendered canvas is empty')
      }

      const imgData = canvas.toDataURL('image/jpeg', 0.95)
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = pdf.internal.pageSize.getHeight()
      const imgHeight = (canvas.height * pdfWidth) / canvas.width
      let heightLeft = imgHeight
      let position = 0
      pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, imgHeight)
      heightLeft -= pdfHeight
      while (heightLeft > 0) {
        position -= pdfHeight
        pdf.addPage()
        pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, imgHeight)
        heightLeft -= pdfHeight
      }
      const clientName = (formData.client.name || 'Client').replace(/[^a-zA-Z0-9]/g, '_')
      const invNum = (formData.invoice.number || 'invoice').replace(/[^a-zA-Z0-9]/g, '_')
      pdf.save(`Invoice_${invNum}_${clientName}.pdf`)
    } catch (err) {
      console.error('PDF export error:', err)
      alert('Could not generate the PDF. Please try again.\n\n' + (err?.message || err))
    } finally {
      setIsGenerating(false)
    }
  }, [formData])

  const saveDraft = useCallback(() => {
    const name = draftName.trim() || `Draft ${savedDrafts.length + 1}`
    const drafts = JSON.parse(localStorage.getItem('invoice_drafts') || '[]')
    const existing = drafts.findIndex((d) => d.name === name)
    const entry = { name, data: formData, theme: themeKey, template: templateKey, language, darkMode, updatedAt: new Date().toISOString() }
    if (existing >= 0) { drafts[existing] = entry } else { drafts.push(entry) }
    localStorage.setItem('invoice_drafts', JSON.stringify(drafts))
    setSavedDrafts(drafts)
    setDraftName('')
  }, [formData, themeKey, templateKey, language, darkMode, draftName, savedDrafts])

  const loadDraft = useCallback((draft) => {
    setFormData({ ...defaultFormState(), ...draft.data })
    if (draft.theme) setThemeKey(draft.theme)
    if (draft.template) setTemplateKey(draft.template)
    if (draft.language) setLanguage(draft.language)
    if (typeof draft.darkMode === 'boolean') setDarkMode(draft.darkMode)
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
      localStorage.setItem('invoice_autosave', JSON.stringify({ data: formData, theme: themeKey, template: templateKey, language, darkMode }))
    }, 800)
  }, [formData, themeKey, templateKey, language, darkMode])

  // Note: initial hydration from localStorage happens in the useState lazy
  // initializers above, so no load effect is needed here.

  const focus = (name) => setFocusedField(name)
  const blur = () => setFocusedField(null)
  const isFocused = (name) => focusedField === name
  const floated = (name, val) => isFocused(name) || (typeof val === 'string' ? val.length > 0 : val > 0)

  // ---- derived UI styling ----
  const sectionTitleClass = 'text-[11px] font-bold uppercase tracking-[0.15em] mb-4 flex items-center gap-2.5'
  const sidebarMuted = darkMode ? 'text-gray-400' : 'text-gray-500'
  const sidebarInputStyle = { color: darkMode ? '#ffffff' : '#1e293b', borderColor: darkMode ? 'rgba(107,114,128,0.3)' : 'rgba(148,163,184,0.4)' }
  const subtleCardBg = darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)'
  const draftHoverClass = darkMode ? 'hover:bg-gray-700/30' : 'hover:bg-gray-100'

  const statusPills = [
    { value: 'draft', color: '#6B7280' },
    { value: 'unpaid', color: '#f97316' },
    { value: 'paid', color: '#10B981' },
  ]
  if (isOverdue) statusPills.push({ value: 'overdue', color: '#EF4444' })

  const fieldProps = { theme, darkMode, onBlur: blur }

  return (
    <div
      className="h-screen w-screen overflow-hidden flex grain"
      style={{ fontFamily: "'DM Sans', system-ui, sans-serif", background: theme.bg, color: theme.text, transition: 'all 0.3s ease' }}
    >
      {/* ===== SIDEBAR FORM ===== */}
      <div
        className={`form-panel ${showMobilePreview ? 'hidden' : 'flex'} lg:flex flex-col w-full lg:w-[42%] xl:w-[38%] overflow-hidden transition-colors duration-300`}
        style={{ backgroundColor: theme.sidebar }}
      >
        {/* HEADER */}
        <div className="relative flex items-center justify-between px-5 py-3.5 shrink-0 border-b" style={{ backgroundColor: theme.headerBg, borderColor: theme.borderColor }}>
          <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full shadow-lg" style={{ backgroundColor: theme.accent, boxShadow: `0 0 8px ${theme.accent}80` }} />
            <span className="font-heading text-lg font-bold tracking-tight" style={{ color: theme.text }}>Invoice</span>
            <span className="font-heading font-light italic text-lg text-gray-500">Studio</span>
          </div>
          <div className="flex items-center gap-2">
            {Object.entries(THEMES).map(([key, th]) => (
              <button
                key={key}
                onClick={() => setThemeKey(key)}
                className={`w-5 h-5 rounded-full border-2 transition-all ${themeKey === key ? 'scale-110' : 'border-transparent opacity-50 hover:opacity-100'}`}
                style={{ backgroundColor: th.dark.accent, borderColor: themeKey === key ? th.dark.accent : 'transparent', boxShadow: themeKey === key ? `0 0 6px ${th.dark.accent}80` : 'none' }}
                title={th.name}
              />
            ))}
            <div className="w-px h-4" style={{ backgroundColor: theme.borderColor }} />
            {/* Light/Dark toggle */}
            <button
              onClick={() => setDarkMode((d) => !d)}
              className="w-7 h-7 flex items-center justify-center rounded-full transition-all hover:scale-110"
              style={{ color: theme.accent, backgroundColor: `${theme.accent}18` }}
              title={darkMode ? 'Light mode' : 'Dark mode'}
            >
              {darkMode ? <Sun size={14} /> : <Moon size={14} />}
            </button>
            {/* Language toggle */}
            <button
              onClick={() => setLanguage(language === 'en' ? 'ur' : 'en')}
              className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider transition-all uppercase border"
              style={{
                color: language === 'ur' ? theme.accent : theme.mutedText,
                borderColor: language === 'ur' ? `${theme.accent}50` : theme.borderColor,
                backgroundColor: language === 'ur' ? `${theme.accent}20` : 'transparent',
              }}
            >
              {language === 'en' ? 'EN' : 'اردو'}
            </button>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-px">
            <div className="h-full animate-glow-line" style={{ background: `linear-gradient(90deg, transparent, ${theme.accent}, transparent)`, opacity: 0.5 }} />
          </div>
        </div>

        {/* FORM BODY */}
        <div className="flex-1 overflow-y-auto scrollbar-sidebar px-5 py-5 space-y-5">
          {/* STATUS PILLS */}
          <div className="status-bar flex gap-2 flex-wrap">
            {statusPills.map((pill) => {
              const isActive = effectiveStatus === pill.value
              return (
                <button
                  key={pill.value}
                  onClick={() => { if (pill.value !== 'overdue') setNested('invoice.status', pill.value) }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold tracking-wider transition-all duration-200 ${pill.value === 'overdue' ? 'cursor-default' : ''}`}
                  style={{
                    backgroundColor: isActive ? pill.color + '20' : 'transparent',
                    color: isActive ? pill.color : '#6B7280',
                    border: `1px solid ${isActive ? pill.color + '50' : 'transparent'}`,
                    boxShadow: isActive ? `0 0 12px ${pill.color}30` : 'none',
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: pill.color, opacity: isActive ? 1 : 0.4 }} />
                  {t(pill.value)}
                </button>
              )
            })}
          </div>

          {/* TEMPLATE PICKER */}
          <div className="rounded-xl p-4 border" style={{ backgroundColor: theme.sidebarCard, borderColor: theme.borderColor }}>
            <h3 className={sectionTitleClass} style={{ color: theme.accent }}><LayoutTemplate size={13} /> {t('template')}</h3>
            <div className="h-px w-8 mb-4 rounded" style={{ backgroundColor: theme.accent, opacity: 0.5 }} />
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(TEMPLATES).map(([key, tpl]) => {
                const active = templateKey === key
                return (
                  <button
                    key={key}
                    onClick={() => setTemplateKey(key)}
                    className="px-3 py-2.5 rounded-lg text-xs font-semibold transition-all border text-left"
                    style={{
                      backgroundColor: active ? `${theme.accent}18` : subtleCardBg,
                      color: active ? theme.accent : theme.mutedText,
                      borderColor: active ? `${theme.accent}50` : theme.borderColor,
                    }}
                  >
                    {tpl.name}
                  </button>
                )
              })}
            </div>
          </div>

          {/* SENDER */}
          <div className="rounded-xl p-4 border" style={{ backgroundColor: theme.sidebarCard, borderColor: theme.borderColor }}>
            <div className="flex items-center justify-between mb-1">
              <h3 className={sectionTitleClass} style={{ color: theme.accent }}><Building2 size={13} /> {t('sender')}</h3>
              <button
                onClick={saveBusiness}
                title={t('saveBusinessHint')}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all hover:shadow-lg"
                style={{ backgroundColor: businessSaved ? '#10B98120' : theme.accent + '20', color: businessSaved ? '#10B981' : theme.accent }}
              >
                {businessSaved ? <Check size={11} /> : <Save size={11} />}
                {businessSaved ? t('savedBusiness') : t('saveBusiness')}
              </button>
            </div>
            <div className="h-px w-8 mb-2 rounded" style={{ backgroundColor: theme.accent, opacity: 0.5 }} />
            <p className={`text-[10px] mb-4 ${sidebarMuted}`}>{t('saveBusinessHint')}</p>
            <div className="space-y-3">
              <FloatField {...fieldProps} name="sender.name" label={t('yourName')} value={formData.sender.name} onChange={(e) => setField('sender', 'name', e.target.value)} onFocus={() => focus('sender.name')} isActive={floated('sender.name', formData.sender.name)} />
              <FloatField {...fieldProps} name="sender.company" label={t('company')} value={formData.sender.company} onChange={(e) => setField('sender', 'company', e.target.value)} onFocus={() => focus('sender.company')} isActive={floated('sender.company', formData.sender.company)} />
              <FloatField {...fieldProps} name="sender.email" label={t('email')} icon={Mail} value={formData.sender.email} onChange={(e) => setField('sender', 'email', e.target.value)} onFocus={() => focus('sender.email')} isActive={floated('sender.email', formData.sender.email)} />
              <FloatField {...fieldProps} name="sender.phone" label={t('phone')} icon={Phone} value={formData.sender.phone} onChange={(e) => setField('sender', 'phone', e.target.value)} onFocus={() => focus('sender.phone')} isActive={floated('sender.phone', formData.sender.phone)} />
              <FloatField {...fieldProps} name="sender.address" label={t('address')} icon={MapPin} value={formData.sender.address} onChange={(e) => setField('sender', 'address', e.target.value)} onFocus={() => focus('sender.address')} isActive={floated('sender.address', formData.sender.address)} />
              <div>
                {formData.sender.logo ? (
                  <div className="relative inline-block mt-2">
                    <img src={formData.sender.logo} alt="Logo" className="h-16 w-16 object-contain rounded-lg border border-dashed p-1" style={{ borderColor: theme.borderColor }} />
                    <button onClick={handleLogoRemove} className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors shadow-lg">
                      <X size={10} />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center mt-2 border-2 border-dashed rounded-xl py-4 px-3 cursor-pointer transition-all hover:border-current" style={{ borderColor: theme.borderColor }}>
                    <Upload size={18} className="text-gray-500 mb-1.5" />
                    <span className="text-[11px] text-gray-500">{t('logoDrop')}</span>
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* CLIENT */}
          <div className="rounded-xl p-4 border" style={{ backgroundColor: theme.sidebarCard, borderColor: theme.borderColor }}>
            <h3 className={sectionTitleClass} style={{ color: theme.accent }}><Mail size={13} /> {t('client')}</h3>
            <div className="h-px w-8 mb-4 rounded" style={{ backgroundColor: theme.accent, opacity: 0.5 }} />
            <div className="space-y-3">
              <FloatField {...fieldProps} name="client.name" label={t('clientName')} value={formData.client.name} onChange={(e) => setField('client', 'name', e.target.value)} onFocus={() => focus('client.name')} isActive={floated('client.name', formData.client.name)} />
              <FloatField {...fieldProps} name="client.company" label={t('company')} value={formData.client.company} onChange={(e) => setField('client', 'company', e.target.value)} onFocus={() => focus('client.company')} isActive={floated('client.company', formData.client.company)} />
              <FloatField {...fieldProps} name="client.email" label={t('email')} icon={Mail} value={formData.client.email} onChange={(e) => setField('client', 'email', e.target.value)} onFocus={() => focus('client.email')} isActive={floated('client.email', formData.client.email)} />
              <FloatField {...fieldProps} name="client.address" label={t('address')} icon={MapPin} value={formData.client.address} onChange={(e) => setField('client', 'address', e.target.value)} onFocus={() => focus('client.address')} isActive={floated('client.address', formData.client.address)} />
            </div>
          </div>

          {/* DETAILS */}
          <div className="rounded-xl p-4 border" style={{ backgroundColor: theme.sidebarCard, borderColor: theme.borderColor }}>
            <h3 className={sectionTitleClass} style={{ color: theme.accent }}><Hash size={13} /> {t('details')}</h3>
            <div className="h-px w-8 mb-4 rounded" style={{ backgroundColor: theme.accent, opacity: 0.5 }} />
            <div className="space-y-3">
              <div className="form-row-2col grid grid-cols-2 gap-3">
                <div>
                  <label className={`text-[10px] uppercase tracking-widest mb-1 block ${sidebarMuted}`}>{t('invoiceNo')}</label>
                  <input value={formData.invoice.number} onChange={(e) => setField('invoice', 'number', e.target.value)} className="w-full bg-transparent border-b py-1.5 text-sm focus:outline-none transition-colors" style={sidebarInputStyle} />
                </div>
                <div>
                  <label className={`text-[10px] uppercase tracking-widest mb-1 block ${sidebarMuted}`}>{t('currency')}</label>
                  <CustomSelect options={CURRENCIES} value={formData.invoice.currency} onChange={(v) => setField('invoice', 'currency', v)} theme={theme} darkMode={darkMode} />
                </div>
              </div>
              <div className="form-row-2col grid grid-cols-2 gap-3">
                <div>
                  <label className={`text-[10px] uppercase tracking-widest mb-1 block ${sidebarMuted}`}>{t('issueDate')}</label>
                  <div className="relative">
                    <Calendar size={14} className="absolute left-0 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                    <input type="date" value={formData.invoice.issueDate} onChange={(e) => setField('invoice', 'issueDate', e.target.value)} className={`w-full bg-transparent border-b py-1.5 pl-5 pr-1 text-sm focus:outline-none transition-all ${darkMode ? '[color-scheme:dark]' : '[color-scheme:light]'}`} style={sidebarInputStyle} />
                  </div>
                </div>
                <div>
                  <label className={`text-[10px] uppercase tracking-widest mb-1 block ${sidebarMuted}`}>{t('dueDate')}</label>
                  <div className="relative">
                    <Calendar size={14} className="absolute left-0 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                    <input type="date" value={formData.invoice.dueDate} onChange={(e) => setField('invoice', 'dueDate', e.target.value)} className={`w-full bg-transparent border-b py-1.5 pl-5 pr-1 text-sm focus:outline-none transition-all ${darkMode ? '[color-scheme:dark]' : '[color-scheme:light]'}`} style={sidebarInputStyle} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* LINE ITEMS */}
          <div className="rounded-xl p-4 border" style={{ backgroundColor: theme.sidebarCard, borderColor: theme.borderColor }}>
            <div className="flex items-center justify-between mb-1">
              <h3 className={sectionTitleClass} style={{ color: theme.accent }}><Tag size={13} /> {t('lineItems')}</h3>
              <button onClick={addItem} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all hover:shadow-lg" style={{ backgroundColor: theme.accent + '20', color: theme.accent }}>
                <Plus size={12} /> {t('addItem')}
              </button>
            </div>
            <div className="h-px w-8 mb-3 rounded" style={{ backgroundColor: theme.accent, opacity: 0.5 }} />
            <div className="space-y-2.5">
              {formData.items.map((item, idx) => (
                <div key={item.id} className="animate-slide-in rounded-xl border p-3.5 transition-all hover:shadow-md" style={{ backgroundColor: subtleCardBg, borderColor: theme.borderColor }}>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider" style={{ backgroundColor: theme.accent + '20', color: theme.accent }}>
                      {t('item')} {idx + 1}
                    </span>
                    {formData.items.length > 1 && (
                      <button onClick={() => removeItem(item.id)} className="text-gray-500 hover:text-red-400 hover:scale-110 transition-all">
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                  <input placeholder={t('description')} value={item.description} onChange={(e) => updateItem(item.id, 'description', e.target.value)} className="w-full bg-transparent border-b py-2 text-sm mb-3 focus:outline-none transition-colors placeholder-gray-500" style={sidebarInputStyle} />
                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className={`text-[10px] uppercase tracking-widest ${sidebarMuted}`}>{t('qty')}</label>
                      <input type="number" min="0" step="1" value={item.quantity} onChange={(e) => updateItem(item.id, 'quantity', e.target.value)} className="w-full bg-transparent border-b py-2 text-sm focus:outline-none transition-colors" style={sidebarInputStyle} />
                    </div>
                    <div>
                      <label className={`text-[10px] uppercase tracking-widest ${sidebarMuted}`}>{t('price')}</label>
                      <input type="number" min="0" step="0.01" value={item.unitPrice} onChange={(e) => updateItem(item.id, 'unitPrice', e.target.value)} className="w-full bg-transparent border-b py-2 text-sm focus:outline-none transition-colors" style={sidebarInputStyle} />
                    </div>
                    <div>
                      <label className={`text-[10px] uppercase tracking-widest ${sidebarMuted}`}>{t('tax')} %</label>
                      <input type="number" min="0" max="100" step="0.1" value={item.taxRate} onChange={(e) => updateItem(item.id, 'taxRate', e.target.value)} className="w-full bg-transparent border-b py-2 text-sm focus:outline-none transition-colors" style={sidebarInputStyle} />
                    </div>
                  </div>
                  <div className="text-right text-sm mt-2.5 font-semibold" style={{ color: theme.accent }}>
                    = {formatCurrency(item.quantity * item.unitPrice, formData.invoice.currency)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* DISCOUNT + SHIPPING */}
          <div className="form-row-2col grid grid-cols-2 gap-3">
            <div className="rounded-xl p-4 border" style={{ backgroundColor: theme.sidebarCard, borderColor: theme.borderColor }}>
              <h3 className={sectionTitleClass} style={{ color: theme.accent }}><Percent size={13} /> {t('discount')}</h3>
              <div className="h-px w-8 mb-4 rounded" style={{ backgroundColor: theme.accent, opacity: 0.5 }} />
              <div className="flex gap-2">
                <select value={formData.discount.type} onChange={(e) => setNested('discount.type', e.target.value)} className="bg-transparent border-b py-2 text-sm focus:outline-none transition-colors cursor-pointer" style={sidebarInputStyle}>
                  <option value="flat" className={darkMode ? 'bg-gray-900' : 'bg-white'}>{t('flat')} ({currency.symbol})</option>
                  <option value="percentage" className={darkMode ? 'bg-gray-900' : 'bg-white'}>{t('percentage')} (%)</option>
                </select>
                <input type="number" min="0" step="0.01" value={formData.discount.value} onChange={(e) => setNested('discount.value', Number(e.target.value) || 0)} className="flex-1 w-full bg-transparent border-b py-2 text-sm focus:outline-none transition-colors" style={sidebarInputStyle} placeholder="0" />
              </div>
            </div>
            <div className="rounded-xl p-4 border" style={{ backgroundColor: theme.sidebarCard, borderColor: theme.borderColor }}>
              <h3 className={sectionTitleClass} style={{ color: theme.accent }}><Truck size={13} /> {t('shipping')}</h3>
              <div className="h-px w-8 mb-4 rounded" style={{ backgroundColor: theme.accent, opacity: 0.5 }} />
              <div className="flex items-center gap-2">
                <span className="text-sm font-mono" style={{ color: theme.accent }}>{currency.symbol}</span>
                <input type="number" min="0" step="0.01" value={formData.shipping} onChange={(e) => setFormData((prev) => ({ ...prev, shipping: Number(e.target.value) || 0 }))} className="flex-1 w-full bg-transparent border-b py-2 text-sm focus:outline-none transition-colors" style={sidebarInputStyle} placeholder="0" />
              </div>
            </div>
          </div>

          {/* NOTES & TERMS */}
          <div className="form-row-2col grid grid-cols-2 gap-3">
            <div className="rounded-xl p-4 border" style={{ backgroundColor: theme.sidebarCard, borderColor: theme.borderColor }}>
              <h3 className={sectionTitleClass} style={{ color: theme.accent }}><FileText size={13} /> {t('notes')}</h3>
              <div className="h-px w-8 mb-3 rounded" style={{ backgroundColor: theme.accent, opacity: 0.5 }} />
              <textarea value={formData.notes} onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))} className="w-full bg-transparent border rounded-lg py-2 px-3 text-sm focus:outline-none transition-colors placeholder-gray-500 resize-none h-20" style={sidebarInputStyle} placeholder={t('notesPlaceholder')} />
            </div>
            <div className="rounded-xl p-4 border" style={{ backgroundColor: theme.sidebarCard, borderColor: theme.borderColor }}>
              <h3 className={sectionTitleClass} style={{ color: theme.accent }}><FileText size={13} /> {t('terms')}</h3>
              <div className="h-px w-8 mb-3 rounded" style={{ backgroundColor: theme.accent, opacity: 0.5 }} />
              <textarea value={formData.terms} onChange={(e) => setFormData((prev) => ({ ...prev, terms: e.target.value }))} className="w-full bg-transparent border rounded-lg py-2 px-3 text-sm focus:outline-none transition-colors placeholder-gray-500 resize-none h-20" style={sidebarInputStyle} placeholder={t('termsPlaceholder')} />
            </div>
          </div>

          {/* PAYMENT + SIGNATURE */}
          <div className="rounded-xl p-4 border" style={{ backgroundColor: theme.sidebarCard, borderColor: theme.borderColor }}>
            <h3 className={sectionTitleClass} style={{ color: theme.accent }}><CreditCard size={13} /> {t('payment')}</h3>
            <div className="h-px w-8 mb-3 rounded" style={{ backgroundColor: theme.accent, opacity: 0.5 }} />
            <textarea value={formData.paymentInstructions} onChange={(e) => setFormData((prev) => ({ ...prev, paymentInstructions: e.target.value }))} className="w-full bg-transparent border rounded-lg py-2 px-3 text-sm focus:outline-none transition-colors placeholder-gray-500 resize-none h-14 mb-3" style={sidebarInputStyle} placeholder={t('paymentPlaceholder')} />
            <div className="flex items-center gap-2">
              <PenLine size={13} style={{ color: theme.accent }} />
              <input value={formData.signature} onChange={(e) => setFormData((prev) => ({ ...prev, signature: e.target.value }))} className="flex-1 w-full bg-transparent border-b py-1.5 text-sm focus:outline-none transition-colors placeholder-gray-500" style={sidebarInputStyle} placeholder={t('signaturePlaceholder')} />
            </div>
          </div>
        </div>

        {/* BOTTOM ACTION BAR */}
        <div
          className="bottom-action-bar shrink-0 px-4 py-3 flex items-center gap-2 flex-wrap"
          style={{ background: theme.actionBarBg, backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderTop: `1px solid ${theme.borderColor}` }}
        >
          <button onClick={newInvoice} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all hover:-translate-y-0.5 hover:shadow-lg" style={{ color: theme.mutedText }}>
            <FilePlus size={14} /> {t('new')}
          </button>
          <button onClick={saveDraft} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all hover:-translate-y-0.5 hover:shadow-lg" style={{ color: theme.mutedText }}>
            <Save size={14} /> {t('save')}
          </button>
          <div className="relative">
            <button onClick={() => setShowDrafts(!showDrafts)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all hover:-translate-y-0.5 hover:shadow-lg" style={{ color: theme.mutedText }}>
              <FolderOpen size={14} /> {t('drafts')} ({savedDrafts.length})
            </button>
            {showDrafts && (
              <div className="absolute bottom-full left-0 mb-2 w-64 rounded-xl overflow-hidden shadow-2xl border z-50 animate-float-up" style={{ backgroundColor: theme.sidebarCard, borderColor: theme.borderColor }}>
                <div className="p-3 border-b" style={{ borderColor: theme.borderColor }}>
                  <input placeholder={t('draftName')} value={draftName} onChange={(e) => setDraftName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') saveDraft() }} className="w-full bg-transparent border-b py-1 text-xs focus:outline-none transition-colors placeholder-gray-500" style={sidebarInputStyle} />
                </div>
                {savedDrafts.length === 0 ? (
                  <div className={`p-4 text-center text-xs ${sidebarMuted}`}>{t('noDrafts')}</div>
                ) : (
                  savedDrafts.map((d) => (
                    <div key={d.name} className={`flex items-center justify-between px-3 py-2 transition-colors cursor-pointer group ${draftHoverClass}`} onClick={() => loadDraft(d)}>
                      <div>
                        <div className="text-xs" style={{ color: theme.text }}>{d.name}</div>
                        <div className={`text-[10px] ${sidebarMuted}`}>{new Date(d.updatedAt).toLocaleDateString()}</div>
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); deleteDraft(d.name) }} className="opacity-0 group-hover:opacity-100 transition-all text-gray-600 hover:text-red-400">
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
            {t('preview')}
          </button>
          <button onClick={exportPDF} disabled={isGenerating} className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition-all hover:-translate-y-0.5 animate-pulse-glow disabled:opacity-50 disabled:hover:-translate-y-0" style={{ background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent}cc)`, color: '#fff', boxShadow: `0 4px 15px ${theme.accent}40` }}>
            <Download size={14} /> {isGenerating ? '⏳' : t('downloadPdf')}
          </button>
        </div>
      </div>

      {/* ===== PREVIEW PANEL ===== */}
      <div className={`${showMobilePreview ? 'flex' : 'hidden'} lg:flex flex-col flex-1 overflow-hidden`} style={{ backgroundColor: theme.previewBg }}>
        <div className="lg:hidden flex items-center justify-between px-4 py-3 no-print" style={{ backgroundColor: theme.headerBg, borderBottom: `1px solid ${theme.borderColor}` }}>
          <button onClick={() => setShowMobilePreview(false)} className="text-sm transition-colors" style={{ color: theme.mutedText }}>&larr; {t('backToForm')}</button>
          <button onClick={exportPDF} disabled={isGenerating} className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all disabled:opacity-50" style={{ background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent}cc)`, color: '#fff' }}>
            <Download size={14} /> {isGenerating ? '⏳' : t('downloadPdf')}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-preview p-4 lg:p-8 xl:p-12 flex justify-center">
          <div ref={previewRef} className="print-area" style={{ borderTop: `3px solid ${theme.accent}` }}>
            <TemplateRenderer templateKey={templateKey} formData={formData} totals={totals} language={language} theme={theme} />
          </div>
        </div>
      </div>
    </div>
  )
}

