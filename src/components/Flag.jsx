import { useState, useRef, useEffect } from 'react'
import { LANGS, LANG_KEYS } from '../data/languages'

// 5 burchakli yulduz nuqtalari
const star = (cx, cy, r, rot = -90) =>
  Array.from({ length: 10 }, (_, i) => {
    const rr = i % 2 ? r * 0.4 : r
    const a = ((rot + i * 36) * Math.PI) / 180
    return `${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`
  }).join(' ')

const H = (colors) => colors.map((c, i) => <rect key={i} y={(20 / colors.length) * i} width="30" height={20 / colors.length + 0.05} fill={c} />)
const V = (colors) => colors.map((c, i) => <rect key={i} x={(30 / colors.length) * i} width={30 / colors.length + 0.05} height="20" fill={c} />)

// Til → davlat bayrog'i (soddalashtirilgan SVG, 3:2)
const FLAGS = {
  en: (
    <>
      <rect width="30" height="20" fill="#012169" />
      <path d="M0 0L30 20M30 0L0 20" stroke="#fff" strokeWidth="4" />
      <path d="M0 0L30 20M30 0L0 20" stroke="#C8102E" strokeWidth="1.5" />
      <path d="M15 0v20M0 10h30" stroke="#fff" strokeWidth="6" />
      <path d="M15 0v20M0 10h30" stroke="#C8102E" strokeWidth="3.4" />
    </>
  ),
  uz: (
    <>
      <rect width="30" height="6.6" fill="#0099B5" />
      <rect y="6.6" width="30" height="6.8" fill="#CE1126" />
      <rect y="7.1" width="30" height="5.8" fill="#fff" />
      <rect y="13.4" width="30" height="6.6" fill="#1EB53A" />
      <circle cx="5" cy="3.3" r="2.2" fill="#fff" />
      <circle cx="5.8" cy="3.3" r="1.9" fill="#0099B5" />
      {[[9, 1.6], [11, 1.6], [13, 1.6], [11, 3.4], [13, 3.4], [13, 5.1]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="0.55" fill="#fff" />)}
    </>
  ),
  ru: H(['#fff', '#0039A6', '#D52B1E']),
  de: H(['#000', '#DD0000', '#FFCE00']),
  tr: (
    <>
      <rect width="30" height="20" fill="#E30A17" />
      <circle cx="11" cy="10" r="5" fill="#fff" />
      <circle cx="12.3" cy="10" r="4" fill="#E30A17" />
      <polygon points={star(17.4, 10, 2.4, 180)} fill="#fff" />
    </>
  ),
  fr: V(['#0055A4', '#fff', '#EF4135']),
  es: (
    <>
      <rect width="30" height="20" fill="#AA151B" />
      <rect y="5" width="30" height="10" fill="#F1BF00" />
    </>
  ),
  it: V(['#009246', '#fff', '#CE2B37']),
  pt: (
    <>
      <rect width="30" height="20" fill="#FF0000" />
      <rect width="12" height="20" fill="#006600" />
      <circle cx="12" cy="10" r="3.6" fill="#FFCC00" />
      <circle cx="12" cy="10" r="2.2" fill="#FF0000" />
      <rect x="11" y="8.6" width="2" height="2.6" rx="0.6" fill="#fff" />
    </>
  ),
  uk: H(['#0057B7', '#FFD700']),
  pl: H(['#fff', '#DC143C']),
  kk: (
    <>
      <rect width="30" height="20" fill="#00AFCA" />
      <circle cx="15" cy="8.6" r="3.4" fill="#FEC50C" />
      <path d="M9.5 13.2q5.5-2.4 11 0" stroke="#FEC50C" strokeWidth="1.1" fill="none" />
      <rect x="1.6" y="1.5" width="1.4" height="17" fill="#FEC50C" opacity=".9" />
    </>
  ),
  az: (
    <>
      {H(['#0092BC', '#E4002B', '#00AF66'])}
      <circle cx="14" cy="10" r="2.6" fill="#fff" />
      <circle cx="14.7" cy="10" r="2.1" fill="#E4002B" />
      <polygon points={star(17.4, 10, 1.3)} fill="#fff" />
    </>
  ),
  ar: (
    <>
      <rect width="30" height="20" fill="#006C35" />
      <path d="M8 7.5h3M12.5 7.5h4M18 7.5h4M9 9.5h12" stroke="#fff" strokeWidth="1" strokeLinecap="round" />
      <path d="M8 13.4h13l1.5-.8" stroke="#fff" strokeWidth="1" strokeLinecap="round" fill="none" />
    </>
  ),
  fa: (
    <>
      {H(['#239F40', '#fff', '#DA0000'])}
      <circle cx="15" cy="10" r="2" fill="none" stroke="#DA0000" strokeWidth="0.9" />
      <path d="M15 7.8v4.4" stroke="#DA0000" strokeWidth="0.9" />
    </>
  ),
  hi: (
    <>
      {H(['#FF9933', '#fff', '#138808'])}
      <circle cx="15" cy="10" r="2.5" fill="none" stroke="#000080" strokeWidth="0.6" />
      <circle cx="15" cy="10" r="0.5" fill="#000080" />
    </>
  ),
  zh: (
    <>
      <rect width="30" height="20" fill="#DE2910" />
      <polygon points={star(5, 5, 3)} fill="#FFDE00" />
      <polygon points={star(10, 2, 1)} fill="#FFDE00" />
      <polygon points={star(12, 4, 1)} fill="#FFDE00" />
      <polygon points={star(12, 7, 1)} fill="#FFDE00" />
      <polygon points={star(10, 9, 1)} fill="#FFDE00" />
    </>
  ),
  ja: (
    <>
      <rect width="30" height="20" fill="#fff" />
      <circle cx="15" cy="10" r="6" fill="#BC002D" />
    </>
  ),
  ko: (
    <>
      <rect width="30" height="20" fill="#fff" />
      <path d="M10 10a5 5 0 0 1 10 0z" fill="#CD2E3A" />
      <path d="M10 10a5 5 0 0 0 10 0z" fill="#0047A0" />
      <circle cx="12.5" cy="10" r="2.5" fill="#CD2E3A" />
      <circle cx="17.5" cy="10" r="2.5" fill="#0047A0" />
      <g stroke="#000" strokeWidth="0.9">
        <path d="M4 4.6l2.6-2.2M4.7 5.4l2.6-2.2M5.4 6.2l2.6-2.2" />
        <path d="M22 4l2.6 2.2M22.7 3.2l2.6 2.2M23.4 2.4l2.6 2.2" />
        <path d="M4 15.4l2.6 2.2M4.7 14.6l2.6 2.2M5.4 13.8l2.6 2.2" />
        <path d="M22 16l2.6-2.2M22.7 16.8l2.6-2.2M23.4 17.6l2.6-2.2" />
      </g>
    </>
  ),
  in: H(['#FF0000', '#fff']),
}

export default function Flag({ lang, size = 18 }) {
  const f = FLAGS[lang]
  if (!f) return null
  return (
    <svg className="flag" viewBox="0 0 30 20" width={size * 1.5} height={size} aria-hidden>
      {f}
    </svg>
  )
}

// Bayroqli til tanlash ro'yxati (oddiy <select> ichida rasm ko'rsatib bo'lmaydi)
export function LangSelect({ label, value, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const listRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false)
    const key = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', key)
    listRef.current?.querySelector('.active')?.scrollIntoView({ block: 'nearest' })
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', key)
    }
  }, [open])

  return (
    <div className={`lang-select lsel ${open ? 'open' : ''}`} ref={ref}>
      {label && <small>{label}</small>}
      <button type="button" className="lsel-btn" onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open}>
        <Flag lang={value} size={16} />
        <span>{LANGS[value]?.name}</span>
        <svg className="lsel-arrow" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div className="lsel-list" role="listbox" ref={listRef}>
          {LANG_KEYS.map((k) => (
            <button
              type="button"
              key={k}
              role="option"
              aria-selected={k === value}
              className={k === value ? 'active' : ''}
              onClick={() => {
                onChange(k)
                setOpen(false)
              }}
            >
              <Flag lang={k} size={14} />
              <span>{LANGS[k].name}</span>
              <small>{LANGS[k].code}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
