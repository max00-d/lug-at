import { useState, useMemo, useEffect, useRef } from 'react'
import { useApp, PROFILE_COLORS } from '../store'
import { UI_LANGS } from '../i18n'
import { LANG_KEYS } from '../data/languages'
import { WORDS } from '../data/words'
import { pastel, shuffle } from '../utils'
import { Avatar, Icon, Logo } from './ui'
import PinPad from './PinPad'
import { AdminLogin } from './Admin'
import { LangSelect } from './Flag'
import { NICK_RE, normNick, PIN_LENGTH, ADMIN_USER } from '../supabase'

const MAX_FAILS = 5
const LOCK_SECONDS = 30
const isAdminHash = () => window.location.hash === '#admin'
const avatarOf = (name) => ({ name, color: pastel(normNick(name)) || PROFILE_COLORS[0] })

export default function Auth() {
  const { login, register, nickExists, adminLogin, t, state, update } = useApp()
  // view: signin | pin | new | admin
  const [view, setView] = useState(() => {
    if (isAdminHash()) return 'admin'
    return sessionStorage.getItem('lugat-auth-view') === 'new' ? 'new' : 'signin'
  })
  const [nick, setNick] = useState('')
  // Admin bloklagani sababli chiqarilgan bo'lsa — xabar ko'rsatamiz
  const [blocked] = useState(() => sessionStorage.getItem('lugat-blocked') === '1')

  // Bir martalik belgilar — o'qib bo'lgach o'chiramiz (initializer ichida emas: StrictMode uni ikki marta chaqiradi)
  useEffect(() => {
    sessionStorage.removeItem('lugat-auth-view')
    sessionStorage.removeItem('lugat-blocked')
  }, [])

  // Admin kirishi: manzil orqali (.../#admin) yoki logotipni 5 marta bosish
  useEffect(() => {
    const onHash = () => isAdminHash() && setView('admin')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  const taps = useRef({ n: 0, t: 0 })
  const logoTap = () => {
    const now = Date.now()
    taps.current = { n: now - taps.current.t < 600 ? taps.current.n + 1 : 1, t: now }
    if (taps.current.n >= 5) {
      taps.current.n = 0
      setView('admin')
    }
  }

  const deco = useMemo(
    () =>
      shuffle(WORDS).slice(0, 28).map((w, i) => {
        const lang = LANG_KEYS[i % LANG_KEYS.length]
        return { key: w.id + lang, text: w[lang], color: pastel(w.id + lang) }
      }),
    []
  )

  const toSignIn = () => {
    if (isAdminHash()) history.replaceState(null, '', window.location.pathname + window.location.search)
    setView('signin')
  }

  // 1-qadam: nik. Bunday nik bo'lmasa — shu yerning o'zida aytamiz
  const onNick = async (value) => {
    const n = normNick(value)
    if (!NICK_RE.test(n)) return t('nameNotFound')
    const exists = await nickExists(n)
    if (exists === false) return t('nameNotFound')
    setNick(value.trim())
    setView('pin')
    return ''
  }

  return (
    <div className="auth">
      <aside className="auth-side">
        <div className="brand tap" onClick={logoTap}><Logo size={26} /><span>{t('appName')}</span></div>
        <div>
          <h1>{t('authHero')}</h1>
          <p>{t('authHeroSub')}</p>
          <p className="deco">
            {deco.map((d) => (
              <span key={d.key}>
                <mark style={{ background: d.color }} dir="auto">{d.text}</mark>{' '}
              </span>
            ))}
          </p>
        </div>
        <small>{t('cloudNote')}</small>
      </aside>

      <main className="auth-main">
        <div className="auth-card" key={view}>
          <div className="auth-top">
            <div className="brand mobile-brand tap" onClick={logoTap}><Logo /><span>{t('appName')}</span></div>
            <div className="seg tiny">
              {Object.keys(UI_LANGS).map((k) => (
                <button key={k} className={state.uiLang === k ? 'active' : ''} onClick={() => update({ uiLang: k })}>
                  {k.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {blocked && view === 'signin' && (
            <div className="auth-alert"><Icon name="lock" size={16} /> {t('blockedMsg')}</div>
          )}

          {view === 'signin' && <SignIn t={t} onNick={onNick} onNew={() => setView('new')} initial={nick} />}
          {view === 'pin' && <LoginPin nick={nick} login={login} adminLogin={adminLogin} t={t} onBack={toSignIn} />}
          {view === 'new' && <Register t={t} register={register} nickExists={nickExists} uiLang={state.uiLang} onSignIn={toSignIn} />}
          {view === 'admin' && <AdminLogin onBack={toSignIn} />}
        </div>
      </main>
    </div>
  )
}

function SignIn({ t, onNick, onNew, initial }) {
  const [name, setName] = useState(initial || '')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <form
      className="auth-form"
      onSubmit={async (e) => {
        e.preventDefault()
        if (!name.trim()) return setErr(t('errNoNick'))
        setBusy(true)
        const msg = await onNick(name)
        setBusy(false)
        setErr(msg)
      }}
    >
      <h2>{t('signInTitle')}</h2>
      <p className="muted sub">{t('signInSub')}</p>
      <label className="field">
        <small>{t('nick')}</small>
        <input autoFocus autoComplete="username" autoCapitalize="off" spellCheck={false} maxLength={20} value={name} onChange={(e) => { setName(e.target.value); setErr('') }} />
      </label>
      {err && <p className="error">{err}</p>}
      <button className="btn btn-dark full" disabled={busy}>
        {busy ? <span className="spinner sm" /> : <>{t('next')} <Icon name="chevron" size={16} /></>}
      </button>
      <div className="or-line"><span>{t('noAccount')}</span></div>
      <button type="button" className="btn btn-outline full" onClick={onNew}>
        <Icon name="plus" size={16} /> {t('addAccount')}
      </button>
    </form>
  )
}

// 2-qadam: 4 xonali kod (5 marta xato — 30 soniya kutish)
function LoginPin({ nick, login, adminLogin, t, onBack }) {
  const [fails, setFails] = useState(0)
  const [msg, setMsg] = useState('')
  const [lockedUntil, setLockedUntil] = useState(0)
  const [now, setNow] = useState(Date.now())
  const locked = lockedUntil > now

  useEffect(() => {
    if (!lockedUntil) return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [lockedUntil])

  useEffect(() => {
    if (lockedUntil && !locked) {
      setLockedUntil(0)
      setFails(0)
    }
  }, [locked, lockedUntil])

  const onComplete = async (pin) => {
    // Admin niki + kodi kiritilsa — to'g'ridan-to'g'ri admin panelga
    const isAdminNick = normNick(nick) === ADMIN_USER
    const res = isAdminNick ? await adminLogin(nick, pin) : await login(nick, pin)
    if (res.ok) return true
    if (res.error === 'wrongCreds') res.error = 'errInvalidLogin'
    // Noto'g'ri kod emas, boshqa xato (blok, internet, sozlama) — sababini ko'rsatamiz
    if (res.error !== 'errInvalidLogin') {
      setMsg(t(res.error))
      return false
    }
    setMsg('')
    const f = fails + 1
    setFails(f)
    if (f >= MAX_FAILS) {
      setLockedUntil(Date.now() + LOCK_SECONDS * 1000)
      setNow(Date.now())
    }
    return false
  }

  return (
    <div className="auth-form">
      <div className="pin-head">
        <Avatar profile={avatarOf(nick)} size={72} />
        <h2>{nick}</h2>
        <p className="muted">{t('pinEnter')}</p>
      </div>
      <PinPad length={PIN_LENGTH} onComplete={onComplete} disabled={locked} okText={t('enter')} />
      <p className={`pin-msg ${fails || msg ? 'error' : ''}`}>
        {locked
          ? t('tooMany', { n: Math.ceil((lockedUntil - now) / 1000) })
          : msg || (fails ? t('attemptsLeft', { n: MAX_FAILS - fails }) : '\u00a0')}
      </p>
      <button type="button" className="link-btn" onClick={onBack}>{t('back')}</button>
    </div>
  )
}

// Kod yaratish: kiritish → takrorlash
export function CreatePin({ t, header, onDone, onBack, stepInfo }) {
  const [first, setFirst] = useState(null)
  const [err, setErr] = useState('')
  const [round, setRound] = useState(0)

  return (
    <div className="auth-form">
      {header}
      {stepInfo}
      <div className="pin-title">
        <b>{first ? t('pinConfirm') : t('pinCreate')}</b>
        <small className="muted">{first ? t('pinConfirmSub') : t('pinCreateSub')}</small>
      </div>
      <PinPad
        key={round}
        length={PIN_LENGTH}
        onComplete={async (pin) => {
          if (!first) {
            setTimeout(() => {
              setFirst(pin)
              setErr('')
              setRound((r) => r + 1)
            }, 200)
            return true
          }
          if (pin !== first) {
            setTimeout(() => {
              setFirst(null)
              setErr(t('pinMismatch'))
              setRound((r) => r + 1)
            }, 500)
            return false
          }
          // onDone xato matnini qaytarsa — ko'rsatamiz va boshidan boshlaymiz
          const e = await onDone(pin)
          if (e) {
            setTimeout(() => {
              setFirst(null)
              setErr(e)
              setRound((r) => r + 1)
            }, 500)
            return false
          }
          return true
        }}
      />
      <p className="pin-msg error">{err || '\u00a0'}</p>
      {onBack && <button type="button" className="link-btn" onClick={onBack}>{t('back')}</button>}
    </div>
  )
}

function Register({ t, register, nickExists, uiLang, onSignIn }) {
  const [step, setStep] = useState(1)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState({ nick: '', learn: 'en', native: uiLang === 'en' ? 'uz' : uiLang })

  const setLang = (field, value) =>
    setForm((f) => {
      const other = field === 'learn' ? 'native' : 'learn'
      return f[other] === value ? { ...f, [field]: value, [other]: f[field] } : { ...f, [field]: value }
    })

  const steps = (
    <div className="steps">
      <span className="on" />
      <span className={step === 2 ? 'on' : ''} />
      <small>{t('step', { i: step, n: 2 })}</small>
    </div>
  )

  if (step === 2)
    return (
      <CreatePin
        t={t}
        stepInfo={steps}
        header={
          <div className="pin-head">
            <Avatar profile={avatarOf(form.nick)} size={64} />
            <h2>{form.nick}</h2>
          </div>
        }
        onDone={async (pin) => {
          const res = await register({ ...form, pin })
          if (!res.error) return ''
          // Nik band bo'lib qolgan bo'lsa — birinchi qadamga qaytamiz
          if (res.error === 'errNickTaken' || res.error === 'errBadNick') {
            setMsg(t(res.error))
            setStep(1)
            return ''
          }
          return t(res.error)
        }}
        onBack={() => setStep(1)}
      />
    )

  return (
    <form
      className="auth-form"
      onSubmit={async (e) => {
        e.preventDefault()
        const n = normNick(form.nick)
        if (!NICK_RE.test(n)) return setMsg(t('errBadNick'))
        setBusy(true)
        const exists = await nickExists(n)
        setBusy(false)
        if (exists) return setMsg(t('errNickTaken'))
        setStep(2)
      }}
    >
      {steps}
      <h2>{t('createProfile')}</h2>
      <p className="muted sub">{t('authHeroSub')}</p>
      <label className="field">
        <small>{t('nick')} <span className="muted">· {t('nickRule')}</span></small>
        <input
          autoFocus
          autoComplete="username"
          autoCapitalize="off"
          spellCheck={false}
          maxLength={20}
          value={form.nick}
          onChange={(e) => { setForm({ ...form, nick: e.target.value.replace(/\s/g, '') }); setMsg('') }}
        />
      </label>
      <div className="field-row">
        {['learn', 'native'].map((f) => (
          <LangSelect key={f} label={t(f)} value={form[f]} onChange={(v) => setLang(f, v)} />
        ))}
      </div>
      {msg && <p className="error">{msg}</p>}
      <button className="btn btn-dark full" disabled={busy}>
        {busy ? <span className="spinner sm" /> : <>{t('next')} <Icon name="chevron" size={16} /></>}
      </button>
      <p className="switch-line muted">
        {t('haveAccount')} <button type="button" className="link-btn inline" onClick={onSignIn}>{t('signInLink')}</button>
      </p>
    </form>
  )
}
