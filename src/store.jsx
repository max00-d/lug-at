import { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react'
import { WORDS } from './data/words'
import { translate } from './i18n'
import { todayStr, levelFromLearned, countLearned, hashPin } from './utils'
import { supabase, ADMIN_USER, ADMIN_EMAIL, ADMIN_HASH, ADMIN_OLD_PASSWORD, adminPassword, NICK_RE, normNick, nickToEmail, RESERVED_NICKS, pinPassword } from './supabase'

// Ma'lumotlar Supabase'dagi "profiles" jadvalida saqlanadi (data ustuni — jsonb).
// localStorage faqat tez ochilish uchun kesh va interfeys sozlamalari uchun.
const UI_KEY = 'lugat-ui'
const THEME_KEY = 'lugat-theme'
const ACCENT_KEY = 'lugat-accent'
const cacheKey = (id) => `lugat-cache-${id}`
export const PROFILE_COLORS = ['#e2d4fa', '#fbd0d3', '#c8eecf', '#fcebaa', '#d2e2fb', '#fddcc0']
const SAVE_DELAY = 1200

const initial = {
  uiLang: 'uz',
  learn: 'en',
  native: 'uz',
  category: 'all',
  xp: 0,
  daily: { date: todayStr(), xp: 0 },
  dailyGoal: 50,
  streak: { count: 0, last: null },
  progress: {}, // "en:cat" -> { s: 0..5, c: to'g'ri, w: xato, l: yodlangan }
  custom: [],
  best: {},
  played: 0,
  sound: true,
  theme: 'system', // light | dark | system
  accent: 'ink', // ink | violet | blue | green | orange | pink
  history: {}, // 'YYYY-MM-DD' -> o'sha kuni olingan XP
  lastGame: null,
}

function readJSON(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}
const guest = () => ({
  ...initial,
  uiLang: localStorage.getItem(UI_KEY) || 'uz',
  theme: localStorage.getItem(THEME_KEY) || 'system',
  accent: localStorage.getItem(ACCENT_KEY) || 'ink',
})
const withDefaults = (data) => ({ ...initial, ...(data || {}) })

// Supabase xabarlarini foydalanuvchiga tushunarli kalitga aylantiramiz
export function authErrorKey(error) {
  const m = (error?.message || '').toLowerCase()
  if (m.includes('invalid login')) return 'errInvalidLogin'
  if (m.includes('already registered') || m.includes('already been registered')) return 'errEmailTaken'
  if (m.includes('email not confirmed')) return 'errConfirmOn'
  if (m.includes('password') && (m.includes('6') || m.includes('short') || m.includes('weak'))) return 'errWeakPassword'
  if (m.includes('invalid') && m.includes('email')) return 'errBadEmail'
  if (m.includes('rate limit') || m.includes('too many')) return 'errRateLimit'
  if (m.includes('fetch') || m.includes('network')) return 'errNetwork'
  return 'errGeneric'
}

const Ctx = createContext(null)

export function AppProvider({ children }) {
  const [user, setUser] = useState(null) // Supabase auth foydalanuvchisi
  const [profile, setProfile] = useState(null) // profiles jadvalidagi qator (data'siz)
  const [authReady, setAuthReady] = useState(false)
  const [loadError, setLoadError] = useState(null)
  const [state, setState] = useState(guest)
  const loaded = useRef(false) // server ma'lumoti yuklanmaguncha saqlamaymiz
  const pendingSetup = useRef(null) // ro'yxatdan o'tishda tanlangan tillar

  // ---------- Sessiya ----------
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      if (!data.session) setAuthReady(true)
    })
    // Bu callback ichida boshqa supabase so'rovlarini kutmaymiz (kutubxona tavsiyasi)
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser((u) => (u?.id === session?.user?.id ? u : session?.user ?? null))
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  const fetchProfile = useCallback(async (u) => {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', u.id).maybeSingle()
    if (error) throw error
    if (data) return data
    // Trigger ishlamagan bo'lsa (masalan, SQL keyin qo'shilgan) — profilni o'zimiz yaratamiz
    const row = { id: u.id, email: u.email, name: u.user_metadata?.name || u.email.split('@')[0], color: u.user_metadata?.color || PROFILE_COLORS[0] }
    const ins = await supabase.from('profiles').insert(row).select('*').single()
    if (ins.error) throw ins.error
    return ins.data
  }, [])

  // Foydalanuvchi o'zgarganda — profil va natijalarni yuklaymiz
  useEffect(() => {
    loaded.current = false
    if (!user) {
      setProfile(null)
      setState(guest())
      return
    }
    let cancelled = false
    setLoadError(null)
    ;(async () => {
      try {
        const row = await fetchProfile(user)
        if (cancelled) return
        if (row.blocked) {
          sessionStorage.setItem('lugat-blocked', '1')
          await supabase.auth.signOut()
          return
        }
        const { data, ...meta } = row
        let next = withDefaults(Object.keys(data || {}).length ? data : readJSON(cacheKey(user.id), null))
        // Yangi hisob: ro'yxatdan o'tishda tanlangan tillar va interfeys tili
        if (pendingSetup.current) {
          next = { ...next, ...pendingSetup.current }
          pendingSetup.current = null
        }
        setProfile(meta)
        setState(next)
        loaded.current = true
      } catch (e) {
        if (!cancelled) setLoadError(e?.message || 'error')
      } finally {
        if (!cancelled) setAuthReady(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [user, fetchProfile])

  // ---------- Saqlash (Supabase + kesh) ----------
  const saveNow = useCallback(
    (data) => {
      if (!user || !loaded.current) return
      localStorage.setItem(cacheKey(user.id), JSON.stringify(data))
      return supabase.from('profiles').update({ data }).eq('id', user.id)
    },
    [user]
  )

  const latest = useRef(state)
  latest.current = state
  useEffect(() => {
    if (!user || !loaded.current) return
    localStorage.setItem(cacheKey(user.id), JSON.stringify(state))
    const id = setTimeout(() => saveNow(state), SAVE_DELAY)
    return () => clearTimeout(id)
  }, [state, user, saveNow])

  // Sahifa yopilayotganda yoki fonga o'tganda — darhol saqlaymiz
  useEffect(() => {
    const flush = () => document.visibilityState === 'hidden' && saveNow(latest.current)
    document.addEventListener('visibilitychange', flush)
    return () => document.removeEventListener('visibilitychange', flush)
  }, [saveNow])

  // Admin bloklagan bo'lsa — sahifaga qaytganda tekshirib, tizimdan chiqaramiz
  useEffect(() => {
    if (!user) return
    const check = async () => {
      const { data } = await supabase.from('profiles').select('blocked').eq('id', user.id).maybeSingle()
      if (data?.blocked) {
        sessionStorage.setItem('lugat-blocked', '1')
        supabase.auth.signOut()
      }
    }
    window.addEventListener('focus', check)
    return () => window.removeEventListener('focus', check)
  }, [user])

  // ---------- Interfeys sozlamalari ----------
  useEffect(() => {
    localStorage.setItem(UI_KEY, state.uiLang)
  }, [state.uiLang])

  useEffect(() => {
    localStorage.setItem(THEME_KEY, state.theme)
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = state.theme === 'dark' || (state.theme === 'system' && mq.matches)
      document.documentElement.dataset.theme = dark ? 'dark' : 'light'
      document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#0c0c0f' : '#ffffff')
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [state.theme])

  useEffect(() => {
    localStorage.setItem(ACCENT_KEY, state.accent)
    document.documentElement.dataset.accent = state.accent
  }, [state.accent])

  // ---------- Hisob ----------
  const register = async ({ nick, pin, learn, native }) => {
    const password = pinPassword(pin)
    const n = normNick(nick)
    if (!NICK_RE.test(n)) return { error: 'errBadNick' }
    if (RESERVED_NICKS.includes(n)) return { error: 'errNickTaken' }
    const email = nickToEmail(n)
    const name = nick.trim()
    pendingSetup.current = { learn, native, uiLang: state.uiLang, theme: state.theme, accent: state.accent }
    const color = PROFILE_COLORS[Math.floor(Math.random() * PROFILE_COLORS.length)]
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name, color } } })
    if (error) {
      pendingSetup.current = null
      const k = authErrorKey(error)
      return { error: k === 'errEmailTaken' ? 'errNickTaken' : k === 'errBadEmail' ? 'errBadNick' : k }
    }
    // Email tasdiqlash yoqilgan bo'lsa sessiya qaytmaydi
    if (!data.session) {
      pendingSetup.current = null
      // Shu email allaqachon ro'yxatdan o'tgan bo'lsa Supabase "identities" ni bo'sh qaytaradi
      if (data.user && data.user.identities?.length === 0) return { error: 'errNickTaken' }
      return { error: 'errConfirmOn' }
    }
    return { ok: true }
  }

  // Nik bandmi? (kirishda "topilmadi", ro'yxatdan o'tishda "band" deyish uchun).
  // schema.sql'dagi nick_exists funksiyasi kerak; u bo'lmasa null qaytadi va tekshiruv o'tkazib yuboriladi.
  const nickExists = async (nick) => {
    const n = normNick(nick)
    if (RESERVED_NICKS.includes(n)) return true
    const { data, error } = await supabase.rpc('nick_exists', { n: nickToEmail(n) })
    return error ? null : Boolean(data)
  }

  const login = async (nick, pin) => {
    const n = normNick(nick)
    if (!NICK_RE.test(n)) return { error: 'errInvalidLogin' }
    const { data, error } = await supabase.auth.signInWithPassword({ email: nickToEmail(n), password: pinPassword(pin) })
    if (error) return { error: authErrorKey(error) }
    const { data: row } = await supabase.from('profiles').select('blocked').eq('id', data.user.id).maybeSingle()
    if (row?.blocked) {
      await supabase.auth.signOut()
      return { error: 'blockedMsg' }
    }
    return { ok: true }
  }

  const logout = async () => {
    await saveNow(latest.current)
    loaded.current = false
    await supabase.auth.signOut()
  }

  // Yangi hisob qo'shish: chiqib, kirish ekranida darhol ro'yxatdan o'tish ochiladi
  const addAccount = async () => {
    sessionStorage.setItem('lugat-auth-view', 'new')
    await logout()
  }

  // Kodni tekshirish (o'chirish kabi muhim amallardan oldin)
  const verifyPin = async (pin) => {
    if (!user?.email) return false
    const { error } = await supabase.auth.signInWithPassword({ email: user.email, password: pinPassword(pin) })
    return !error
  }

  // Yangi kod (joriy kod avval verifyPin bilan tekshiriladi)
  const changePin = async (next) => {
    const { error } = await supabase.auth.updateUser({ password: pinPassword(next) })
    return error ? { error: authErrorKey(error) } : { ok: true }
  }

  const renameProfile = async (name) => {
    const n = name.trim()
    if (!n || !user) return
    setProfile((p) => ({ ...p, name: n }))
    await supabase.from('profiles').update({ name: n }).eq('id', user.id)
  }

  const deleteMe = async () => {
    const { error } = await supabase.rpc('delete_me')
    if (error) return { error: authErrorKey(error) }
    localStorage.removeItem(cacheKey(user.id))
    loaded.current = false
    await supabase.auth.signOut()
    return { ok: true }
  }

  // ---------- Admin ----------
  const isAdmin = Boolean(profile?.is_admin)

  const adminLogin = async (username, pass) => {
    // Login va parol avval qurilmada tekshiriladi (parolning o'zi kodda yo'q, faqat xeshi)
    if ((username || '').trim().toLowerCase() !== ADMIN_USER) return { error: 'wrongCreds' }
    if (hashPin(pass || '', 'lugat-admin:' + ADMIN_USER) !== ADMIN_HASH) return { error: 'wrongCreds' }
    const pw = adminPassword(pass)
    let res = await supabase.auth.signInWithPassword({ email: ADMIN_EMAIL, password: pw })
    if (res.error && authErrorKey(res.error) === 'errInvalidLogin') {
      // Admin hisobi eski parol bilan yaratilgan bo'lsa — kirib, parolni yangisiga almashtiramiz
      const old = await supabase.auth.signInWithPassword({ email: ADMIN_EMAIL, password: ADMIN_OLD_PASSWORD })
      if (!old.error) {
        const upd = await supabase.auth.updateUser({ password: pw })
        if (upd.error) return { error: authErrorKey(upd.error) }
        res = old
      } else {
        // Birinchi marta: admin hisobi hali yo'q — yaratamiz (SQL trigger unga is_admin beradi)
        const up = await supabase.auth.signUp({ email: ADMIN_EMAIL, password: pw, options: { data: { name: 'Admin', color: '#111113' } } })
        if (up.error) return { error: authErrorKey(up.error) === 'errEmailTaken' ? 'wrongCreds' : authErrorKey(up.error) }
        if (!up.data.session) return { error: up.data.user?.identities?.length === 0 ? 'wrongCreds' : 'errConfirmOn' }
        res = up
      }
    } else if (res.error) return { error: authErrorKey(res.error) }
    const { data: row } = await supabase.from('profiles').select('is_admin').eq('id', res.data.user.id).maybeSingle()
    if (!row?.is_admin) {
      await supabase.auth.signOut()
      return { error: 'errNotAdmin' }
    }
    return { ok: true }
  }

  const adminLogout = logout

  const listUsers = async () => {
    const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false })
    if (error) throw error
    return data
  }
  const setBlocked = async (id, blocked) => {
    const { error } = await supabase.from('profiles').update({ blocked }).eq('id', id)
    return error ? { error: error.message } : { ok: true }
  }
  const adminDelete = async (id) => {
    const { error } = await supabase.rpc('admin_delete_user', { uid: id })
    return error ? { error: error.message } : { ok: true }
  }

  // ---------- O'yin natijalari ----------
  const update = useCallback((patch) => setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) })), [])

  const recordAnswer = useCallback(
    (wordId, ok) =>
      setState((s) => {
        const k = `${s.learn}:${wordId}`
        const p = s.progress[k] || { s: 0, c: 0, w: 0 }
        const ns = ok ? Math.min(5, p.s + 1) : Math.max(0, p.s - 1)
        // l — bir marta yodlangan so'z darajadan tushib ketmaydi
        const np = { s: ns, c: p.c + (ok ? 1 : 0), w: p.w + (ok ? 0 : 1), l: p.l || ns >= 3 }
        return { ...s, progress: { ...s.progress, [k]: np } }
      }),
    []
  )

  const addXp = useCallback(
    (n) =>
      setState((s) => {
        const d = todayStr()
        const daily = s.daily.date === d ? { ...s.daily } : { date: d, xp: 0 }
        daily.xp += n
        const history = {}
        for (const [k, v] of Object.entries(s.history || {})) if (k >= todayStr(-60)) history[k] = v
        history[d] = (history[d] || 0) + n
        let streak = s.streak
        if (n > 0 && streak.last !== d) {
          streak = { count: streak.last === todayStr(-1) ? streak.count + 1 : 1, last: d }
        }
        return { ...s, xp: s.xp + n, daily, streak, history }
      }),
    []
  )

  const finishGame = useCallback(
    (gameId, score) =>
      setState((s) => ({ ...s, lastGame: gameId, played: s.played + 1, best: { ...s.best, [gameId]: Math.max(s.best[gameId] || 0, score) } })),
    []
  )

  const t = useCallback((key, vars) => translate(state.uiLang, key, vars), [state.uiLang])
  const lv = useMemo(() => levelFromLearned(countLearned(state.progress)), [state.progress])
  const todayXp = state.daily.date === todayStr() ? state.daily.xp : 0
  const streakAlive = state.streak.last === todayStr() || state.streak.last === todayStr(-1)
  // Avatar va boshqa joylar uchun: yaratilgan sana "YYYY-MM-DD" ko'rinishida
  const shownProfile = useMemo(
    () => (profile ? { ...profile, created: (profile.created_at || '').slice(0, 10) } : null),
    [profile]
  )

  // Tanlangan mavzuda so'z qolmasa (masalan, shaxsiy so'zlar o'chirilsa) — "Hammasi"ga qaytamiz
  useEffect(() => {
    if (state.category !== 'all' && getWords(state).length === 0) setState((s) => ({ ...s, category: 'all' }))
  }, [state.category, state.custom, state.learn, state.native]) // eslint-disable-line react-hooks/exhaustive-deps

  const retry = () => setUser((u) => (u ? { ...u } : u))

  return (
    <Ctx.Provider
      value={{
        state, update, recordAnswer, addXp, finishGame, t, lv, todayXp,
        streakCount: streakAlive ? state.streak.count : 0,
        authReady, loadError, retry, user,
        profile: shownProfile, register, login, nickExists, logout, addAccount, verifyPin, changePin, renameProfile, deleteMe,
        isAdmin, adminLogin, adminLogout, listUsers, setBlocked, adminDelete,
      }}
    >
      {children}
    </Ctx.Provider>
  )
}

export const useApp = () => useContext(Ctx)

export function getWords(state, cat = state.category) {
  return [...WORDS, ...state.custom].filter((w) => w[state.learn] && w[state.native] && (cat === 'all' || w.cat === cat))
}

export const strengthOf = (state, w) => state.progress[`${state.learn}:${w.id}`]?.s || 0
