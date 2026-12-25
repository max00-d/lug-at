import { useState, useEffect, useRef } from 'react'
import { shuffle, norm, pastel, speak } from '../utils'
import { Bar, Icon } from '../components/ui'

const LANES = 4
const MAX_ROUNDS = 20
const START_SPEED = 9 // maydon balandligining foizi / soniya
const LIVES = 3

export default function Rain({ words, pick, learn, native, t, onAnswer, onEnd }) {
  const [pool] = useState(() => pick(MAX_ROUNDS))
  const g = useRef({ drops: [], speed: START_SPEED, lives: LIVES, round: 0, correct: 0, total: 0, xp: 0, busy: false, over: false })
  const [, force] = useState(0)
  const rerender = () => force((x) => x + 1)
  const timers = useRef([])
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))

  const target = () => pool[g.current.round % pool.length]

  const newRound = () => {
    const s = g.current
    const w = target()
    const others = shuffle(words.filter((x) => x.id !== w.id && norm(x[learn]) !== norm(w[learn])))
    const seen = new Set([norm(w[learn])])
    const distract = []
    for (const o of others) {
      if (distract.length >= LANES - 1) break
      if (seen.has(norm(o[learn]))) continue
      seen.add(norm(o[learn]))
      distract.push(o)
    }
    const lanes = shuffle([...Array(LANES).keys()])
    s.drops = [w, ...distract].map((x, k) => ({
      key: s.round + '-' + x.id,
      w: x,
      isTarget: x.id === w.id,
      lane: lanes[k],
      // To'g'ri so'z doim biroz yuqoridan boshlaydi — o'ylashga vaqt bo'lsin
      y: x.id === w.id ? -14 - Math.random() * 10 : -10 - Math.random() * 30,
      state: '',
    }))
    s.busy = false
    rerender()
  }

  const finish = () => {
    const s = g.current
    if (s.over) return
    s.over = true
    later(() => onEnd({ correct: s.correct, total: s.total, xp: s.xp, score: s.correct * 10 + s.round }), 600)
  }

  const nextRound = () => {
    const s = g.current
    s.round += 1
    s.speed = Math.min(24, s.speed + 0.7)
    if (s.lives <= 0 || s.round >= pool.length) return finish()
    newRound()
  }

  const loseLife = () => {
    const s = g.current
    s.lives -= 1
    if (s.lives <= 0) {
      s.busy = true
      finish()
    }
  }

  const hit = (d) => {
    const s = g.current
    if (s.busy || s.over || d.state) return
    s.total += 1
    if (d.isTarget) {
      const xp = 6 + Math.min(s.round, 10)
      s.correct += 1
      s.xp += xp
      s.busy = true
      d.state = 'hit'
      onAnswer(d.w, true, xp)
      speak(d.w[learn], learn)
      later(nextRound, 380)
    } else {
      d.state = 'pop'
      onAnswer(target(), false, 0)
      loseLife()
      later(() => {
        s.drops = s.drops.filter((x) => x !== d)
        rerender()
      }, 320)
    }
    rerender()
  }

  // Animatsiya sikli
  useEffect(() => {
    newRound()
    let raf
    let last = performance.now()
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000) // tab yashirilsa sakrab ketmasin
      last = now
      const s = g.current
      if (!s.busy && !s.over) {
        for (const d of s.drops) if (!d.state) d.y += s.speed * dt
        const miss = s.drops.find((d) => d.isTarget && !d.state && d.y >= 100)
        if (miss) {
          miss.state = 'missed'
          s.total += 1
          s.busy = true
          onAnswer(miss.w, false, 0)
          loseLife()
          if (s.lives > 0) later(nextRound, 900)
        }
        rerender()
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      timers.current.forEach(clearTimeout)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const s = g.current
  const w = target()
  return (
    <div className="game rain">
      <div className="game-info">
        <span className="lives">
          {[...Array(LIVES).keys()].map((k) => <i key={k} className={k < s.lives ? 'on' : ''} />)}
        </span>
        <span>{Math.min(s.round + 1, pool.length)} / {pool.length}</span>
        <span>{t('score')}: {s.correct * 10}</span>
      </div>
      <Bar value={s.round} max={pool.length} />

      <div className="rain-prompt" key={s.round}>
        <small className="muted">{t('catchWord')}</small>
        <mark dir="auto" style={{ background: pastel(w.id) }}>{w[native]}</mark>
      </div>

      <div className="rain-field">
        {s.drops.map((d) => (
          <button
            key={d.key}
            className={`drop ${d.state} ${s.drops.find((x) => x.state === 'missed') && d.isTarget ? 'reveal' : ''}`}
            style={{ left: `calc(${(d.lane + 0.5) * (100 / LANES)}% )`, top: `${d.y}%` }}
            onPointerDown={() => hit(d)}
            dir="auto"
          >
            <Icon name="drop" size={12} />
            {d.w[learn]}
          </button>
        ))}
        <div className="rain-ground" />
      </div>
    </div>
  )
}
