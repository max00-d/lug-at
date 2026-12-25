import { LANGS } from './data/languages'

export const shuffle = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)]

// Matnni solishtirish uchun normallashtirish
export const norm = (s = '') =>
  s.normalize('NFC').toLowerCase()
    .replace(/[‘’ʻʼ`´']/g, "'")
    .replace(/ё/g, 'е')
    .replace(/\s+/g, ' ')
    .trim()

// Diakritik belgilarsiz (é → e, ü → u) — "deyarli to'g'ri" uchun
export const loose = (s = '') => norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/'/g, '')

// Zaif so'zlar ko'proq chiqadi (oddiy "spaced repetition")
export function pickWords(words, n, progress, learn) {
  return words
    .map((w) => ({ w, k: (progress[`${learn}:${w.id}`]?.s || 0) + Math.random() * 2.5 }))
    .sort((a, b) => a.k - b.k)
    .slice(0, n)
    .map((x) => x.w)
}

// To'g'ri javob + takrorlanmaydigan noto'g'ri variantlar (iloji bo'lsa shu mavzudan)
export function makeOptions(correct, pool, lang, n = 4) {
  const seen = new Set([norm(correct[lang])])
  const out = [correct]
  const sameCat = shuffle(pool.filter((w) => w.cat === correct.cat))
  const rest = shuffle(pool.filter((w) => w.cat !== correct.cat))
  for (const w of [...sameCat, ...rest]) {
    if (out.length >= n) break
    const k = norm(w[lang])
    if (!seen.has(k)) {
      seen.add(k)
      out.push(w)
    }
  }
  return shuffle(out)
}

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window

export function speak(text, lang, rate = 0.9) {
  if (!canSpeak() || !text) return
  const u = new SpeechSynthesisUtterance(text)
  u.lang = LANGS[lang]?.speech || lang
  u.rate = rate
  const prefix = (LANGS[lang]?.speech || lang).slice(0, 2).toLowerCase()
  const voice = speechSynthesis.getVoices().find((v) => v.lang.replace('_', '-').toLowerCase().startsWith(prefix))
  if (voice) u.voice = voice
  speechSynthesis.cancel()
  speechSynthesis.speak(u)
}

// Kichik ovoz effektlari (WebAudio, fayl kerak emas)
let ctx
const NOTES = {
  correct: [660, 880],
  wrong: [220, 165],
  win: [523, 659, 784, 1047],
  flip: [520],
  tick: [900],
  bonus: [880, 1175, 1568],
  pop: [740],
}
export function sfx(type, on = true, pitch = 1) {
  if (!on) return
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)()
    ;(NOTES[type] || NOTES.flip).forEach((f, i) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = type === 'wrong' ? 'square' : 'sine'
      o.frequency.value = f * pitch
      const t = ctx.currentTime + i * 0.09
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(type === 'wrong' ? 0.06 : 0.14, t + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t + (type === 'flip' || type === 'tick' ? 0.08 : 0.2))
      o.connect(g).connect(ctx.destination)
      o.start(t)
      o.stop(t + 0.25)
    })
  } catch {
    /* ovoz ishlamasa — muammo emas */
  }
}

export const todayStr = (offsetDays = 0) => new Date(Date.now() + offsetDays * 864e5).toLocaleDateString('sv')

// Daraja yodlangan so'zlar soniga bog'liq (so'z 3 marta to'g'ri topilsa — yodlangan). Maksimum 100.
export const MAX_LEVEL = 100
export const wordsForLevel = (L) => 3 * (L - 1) + Math.floor((L - 1) ** 2 / 50)
export const countLearned = (progress = {}) => Object.values(progress).filter((p) => p.l || p.s >= 3).length
export function levelFromLearned(n) {
  let level = 1
  while (level < MAX_LEVEL && n >= wordsForLevel(level + 1)) level++
  const cur = wordsForLevel(level)
  const next = level < MAX_LEVEL ? wordsForLevel(level + 1) : cur
  return { level, learned: n, into: n - cur, need: Math.max(1, next - cur), toNext: Math.max(0, next - n), max: level >= MAX_LEVEL }
}

// PIN faqat shu qurilmada solishtirish uchun (haqiqiy himoya emas — server yo'q)
export function hashPin(pin, salt) {
  let h = 0x811c9dc5
  for (const c of salt + ':' + pin) {
    h ^= c.codePointAt(0)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16)
}

export const initials = (name = '') =>
  name.trim().split(/\s+/).map((w) => Array.from(w)[0] || '').slice(0, 2).join('').toUpperCase() || '?'

// Pastel rangli belgilash (dizayndagi kabi) — so'z bo'yicha doimiy rang
const PASTELS = ['#fbd0d3', '#e2d4fa', '#fcebaa', '#c8eecf', '#d2e2fb', '#fddcc0']
export const pastel = (s = '') => {
  let h = 0
  for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return PASTELS[h % PASTELS.length]
}

// Bir raundda matni bir xil so'zlar (omonimlar) takrorlanmasin
export const uniqueBy = (words, langs) => {
  const seen = langs.map(() => new Set())
  return words.filter((w) => {
    const keys = langs.map((l) => norm(w[l]))
    if (keys.some((k, i) => seen[i].has(k))) return false
    keys.forEach((k, i) => seen[i].add(k))
    return true
  })
}

// Harf yig'ish o'yini uchun mos so'zlar (bo'shliqsiz, 2–11 harf)
export const scrambleFilter = (learn) => (w) => {
  const len = Array.from(w[learn]).length
  return !/\s/.test(w[learn]) && len >= 2 && len <= 11
}

// Modal oyna ochiq bo'lsa o'yin klaviaturasi ishlamasligi kerak
export const modalOpen = () => Boolean(document.querySelector('.modal-backdrop'))
