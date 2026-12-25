import { useState, useEffect, useRef } from 'react'
import { randomItem, norm, pastel, modalOpen } from '../utils'
import { Bar, QWord, Icon } from '../components/ui'

const DURATION = 60

function makeItem(words, native, prevId) {
  let w = randomItem(words)
  if (words.length > 1) while (w.id === prevId) w = randomItem(words)
  let shown = w[native]
  if (Math.random() < 0.5) {
    const others = words.filter((x) => norm(x[native]) !== norm(w[native]))
    if (others.length) shown = randomItem(others)[native]
  }
  return { w, shown, isTrue: norm(shown) === norm(w[native]) }
}

export default function Speed({ words, learn, native, t, onAnswer, onEnd }) {
  const [item, setItem] = useState(() => makeItem(words, native))
  const [endAt] = useState(() => Date.now() + DURATION * 1000)
  const [now, setNow] = useState(Date.now())
  const [penalty, setPenalty] = useState(0) // manfiy bo'lsa — bonus vaqt
  const [bonusFx, setBonusFx] = useState(0)
  const [combo, setCombo] = useState(0)
  const [flash, setFlash] = useState(null)
  const [stats, setStats] = useState({ correct: 0, total: 0, xp: 0, score: 0 })
  const ended = useRef(false)

  const left = Math.max(0, (endAt - penalty * 1000 - now) / 1000)

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 100)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (left <= 0 && !ended.current) {
      ended.current = true
      onEnd(stats)
    }
  }, [left]) // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (said) => {
    if (ended.current) return
    const ok = said === item.isTrue
    const nc = ok ? combo + 1 : 0
    const frenzy = combo >= 10 // olovli rejim: hamma narsa x2
    const xp = ok ? (3 + Math.min(combo, 7)) * (frenzy ? 2 : 1) : 0
    onAnswer(item.w, ok, xp)
    setStats((s) => ({
      correct: s.correct + (ok ? 1 : 0),
      total: s.total + 1,
      xp: s.xp + xp,
      score: s.score + (ok ? (10 + combo * 2) * (frenzy ? 2 : 1) : 0),
    }))
    setCombo(nc)
    if (!ok) setPenalty((p) => p + 3) // xato uchun -3 soniya
    else if (nc % 5 === 0) {
      setPenalty((p) => p - 2) // har 5 kombo uchun +2 soniya
      setBonusFx((b) => b + 1)
    }
    setFlash(ok ? 'ok' : 'bad')
    setTimeout(() => setFlash(null), 250)
    setItem(makeItem(words, native, item.w.id))
  }

  useEffect(() => {
    const h = (e) => {
      if (modalOpen()) return
      if (e.key === 'ArrowRight') answer(true)
      if (e.key === 'ArrowLeft') answer(false)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  return (
    <div className={`game speed ${flash ? 'flash-' + flash : ''} ${combo >= 10 ? 'frenzy' : ''}`}>
      {combo >= 10 && <div className="frenzy-badge"><Icon name="bolt" size={14} /> {t('frenzy')}</div>}
      {bonusFx > 0 && <span key={bonusFx} className="time-bonus">+2s</span>}
      <div className="game-info">
        <span className={left < 10 ? 'danger' : ''}>{left.toFixed(1)}s</span>
        <span>{t('score')}: {stats.score}</span>
        <span className={`combo ${combo >= 3 ? 'hot' : ''}`}>{t('combo')} x{combo}</span>
      </div>
      <Bar value={Math.min(left, DURATION)} max={DURATION} color={left < 10 ? '#e5484d' : undefined} />

      <div className="speed-card">
        <QWord text={item.w[learn]} lang={learn} speakable={false} />
        <div className="equals">=</div>
        <div className="word-lg" dir="auto">
          <mark style={{ background: pastel(item.shown) }}>{item.shown}</mark>
        </div>
      </div>

      <div className="row-btns">
        <button className="btn btn-outline btn-xl" onClick={() => answer(false)}>{t('no')}</button>
        <button className="btn btn-dark btn-xl" onClick={() => answer(true)}>{t('yes')}</button>
      </div>
      <p className="muted center small">{t('pressKeys')}</p>
    </div>
  )
}
