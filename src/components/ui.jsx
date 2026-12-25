import { canSpeak, speak, initials } from '../utils'
import { LANGS } from '../data/languages'
import Flag from './Flag'

const PATHS = {
  speaker: (
    <>
      <path d="M11 5 6 9H3v6h3l5 4V5z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.5 5.5a9 9 0 0 1 0 13" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  menu: <path d="M4 8h16M4 15h10" />,
  swap: <path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" />,
  arrowUp: <path d="M12 19V5M6 11l6-6 6 6" />,
  chevron: <path d="M9 6l6 6-6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  trash: <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />,
  refresh: <path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" />,
  check: <path d="M5 12l5 5L20 7" />,
  games: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="3" y="14" width="7" height="7" rx="2" />
      <rect x="14" y="14" width="7" height="7" rx="2" />
    </>
  ),
  book: (
    <>
      <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z" />
      <path d="M4 19a2 2 0 0 1 2-2h13" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  settings: (
    <>
      <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12" />
      <circle cx="16" cy="6" r="2" />
      <circle cx="10" cy="12" r="2" />
      <circle cx="18" cy="18" r="2" />
    </>
  ),
  logout: <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4" />,
  lock: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  trophy: <path d="M8 4h8v5a4 4 0 0 1-8 0V4zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M10 17h4" />,
  flame: <path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-6 1 1 2 2 3 2 0-2-1-4 0-6z" />,
  star: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />,
  pen: <path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" />,
  backspace: <path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1zM12 9l6 6M18 9l-6 6" />,
  shield: <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />,
  key: (
    <>
      <circle cx="8" cy="15" r="4" />
      <path d="M11 12l9-9M17 6l3 3M15 8l2 2" />
    </>
  ),
  moon: <path d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z" />,
  play: <path d="M8 5l11 7-11 7z" />,
  eye: (
    <>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  eyeOff: <path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </>
  ),
  unlock: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 7.5-2" />
    </>
  ),
  bolt: <path d="M13 2 4 14h7l-1 8 9-12h-7z" />,
  heart: <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />,
  bulb: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />,
  half: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4v16" />
    </>
  ),
  skip: <path d="M5 5l9 7-9 7zM18 5v14" />,
  drop: <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />,
}

export function Avatar({ profile, size = 40 }) {
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.38, background: profile?.color }}>
      {initials(profile?.name)}
    </span>
  )
}

// Daraja halqasi
export function LevelRing({ lv, size = 64 }) {
  const pct = lv.max ? 100 : (lv.into / lv.need) * 100
  return (
    <div className="level-ring" style={{ width: size, height: size, background: `conic-gradient(var(--accent) ${pct}%, var(--line) 0)` }}>
      <span style={{ fontSize: size * 0.32 }}>{lv.level}</span>
    </div>
  )
}

export function Icon({ name, size = 20, stroke = 2 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {PATHS[name]}
    </svg>
  )
}

export function Logo({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <rect x="3" y="2" width="18" height="20" rx="3" fill="#e5484d" />
      <path d="M7.5 7h9M7.5 11h6" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <path d="M13 22v-5.5l2 1.4 2-1.4V22z" fill="#fff" />
    </svg>
  )
}

export function SpeakBtn({ text, lang, size = 18 }) {
  if (!canSpeak()) return null
  return (
    <button
      type="button"
      className="speak-btn"
      onClick={(e) => {
        e.stopPropagation()
        speak(text, lang)
      }}
      aria-label="Listen"
    >
      <Icon name="speaker" size={size} />
    </button>
  )
}

export function Bar({ value, max, color }) {
  const pct = max ? Math.min(100, (value / max) * 100) : 0
  return (
    <div className="bar">
      <div className="bar-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  )
}

export function LangBadge({ lang }) {
  return <span className="lang-badge"><Flag lang={lang} size={11} />{LANGS[lang]?.code}</span>
}

// Savol so'zi: til nomi + katta so'z + talaffuz
export function QWord({ text, lang, speakable = true, size = 'xl' }) {
  return (
    <div className="qword">
      <small className="q-lang"><Flag lang={lang} size={12} /> {LANGS[lang]?.name}</small>
      <div className={`word-${size}`} dir="auto">
        {text}
        {speakable && <SpeakBtn text={text} lang={lang} />}
      </div>
    </div>
  )
}

export function Confetti() {
  const colors = ['#fbd0d3', '#e2d4fa', '#fcebaa', '#c8eecf', '#d2e2fb', '#e5484d']
  return (
    <div className="confetti" aria-hidden>
      {Array.from({ length: 50 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${Math.random() * 100}%`,
            background: colors[i % colors.length],
            animationDelay: `${Math.random() * 0.8}s`,
            animationDuration: `${1.8 + Math.random() * 1.5}s`,
          }}
        />
      ))}
    </div>
  )
}

export function SpecialKeys({ lang, onKey }) {
  const keys = LANGS[lang]?.special || []
  if (!keys.length) return null
  return (
    <div className="special-keys">
      {keys.map((k) => (
        <button key={k} type="button" onClick={() => onKey(k)}>
          {k}
        </button>
      ))}
    </div>
  )
}
