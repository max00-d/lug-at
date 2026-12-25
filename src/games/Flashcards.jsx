import { useState, useEffect, useRef } from 'react'
import { SpeakBtn, Bar, Icon } from '../components/ui'
import { LANGS } from '../data/languages'
import Flag from '../components/Flag'
import { sfx, modalOpen } from '../utils'

const ROUND = 10

export default function Flashcards({ pick, learn, native, t, onAnswer, onEnd, sound }) {
  // "Bilmayman" deyilgan so'zlar oxirida yana bir marta chiqadi
  const [queue, setQueue] = useState(() => pick(ROUND).map((w) => ({ w, again: false })))
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [stats, setStats] = useState({ correct: 0, total: 0, xp: 0 })
  const total = queue.filter((q) => !q.again).length
  const item = queue[i]

  const done = useRef(false)
  const drag = useRef(null)
  const [dx, setDx] = useState(0)
  const [fly, setFly] = useState(0) // -1 chapga, 1 o'ngga uchib ketadi

  const flip = () => {
    sfx('flip', sound)
    setFlipped((f) => !f)
  }

  const answer = (ok) => {
    if (!item || done.current || fly) return
    setFly(ok ? 1 : -1)
    setTimeout(() => {
      setFly(0)
      setDx(0)
      commit(ok)
    }, 220)
  }

  const commit = (ok) => {
    const { w, again } = item
    const xp = ok ? (again ? 2 : 5) : 0
    onAnswer(w, ok, xp)
    const ns = again
      ? { ...stats, xp: stats.xp + xp }
      : { correct: stats.correct + (ok ? 1 : 0), total: stats.total + 1, xp: stats.xp + xp }
    setStats(ns)
    let q = queue
    if (!ok && !again) q = [...queue, { w, again: true }]
    setQueue(q)
    if (i + 1 >= q.length) {
      done.current = true
      onEnd({ ...ns, score: ns.correct })
    }
    else {
      setFlipped(false)
      setI(i + 1)
    }
  }

  useEffect(() => {
    const h = (e) => {
      if (modalOpen()) return
      if (e.code === 'Space') {
        e.preventDefault()
        flip()
      }
      if (e.key === 'ArrowRight') answer(true)
      if (e.key === 'ArrowLeft') answer(false)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  if (!item) return null
  return (
    <div className="game">
      <div className="game-info">
        <span>{i + 1} / {queue.length}</span>
        <span>{t('know')}: {stats.correct}/{total}</span>
      </div>
      <Bar value={i} max={queue.length} />

      <div
        className={`flip-card ${flipped ? 'flipped' : ''} ${drag.current ? 'dragging' : ''} ${dx > 40 ? 'lean-yes' : dx < -40 ? 'lean-no' : ''}`}
        style={{ transform: fly ? `translateX(${fly * 140}%) rotate(${fly * 18}deg)` : dx ? `translateX(${dx}px) rotate(${dx / 18}deg)` : undefined, opacity: fly ? 0 : 1 }}
        onPointerDown={(e) => {
          if (e.target.closest('button')) return
          drag.current = { x: e.clientX }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => drag.current && setDx(e.clientX - drag.current.x)}
        onPointerUp={() => {
          if (!drag.current) return
          drag.current = null
          if (Math.abs(dx) > 90) answer(dx > 0)
          else {
            if (Math.abs(dx) < 6) flip()
            setDx(0)
          }
        }}
        onPointerCancel={() => { drag.current = null; setDx(0) }}
      >
        <span className="swipe-tag yes"><Icon name="check" size={16} /> {t('know')}</span>
        <span className="swipe-tag no">{t('dontKnow')}</span>
        <div className="flip-inner">
          <div className="flip-face front">
            {item.again && <span className="again-tag"><Icon name="refresh" size={16} /></span>}
            <small className="q-lang"><Flag lang={learn} size={12} /> {LANGS[learn].name}</small>
            <div className="word-xl" dir="auto">{item.w[learn]}</div>
            <SpeakBtn text={item.w[learn]} lang={learn} />
          </div>
          <div className="flip-face back">
            <small className="q-lang"><Flag lang={native} size={12} /> {LANGS[native].name}</small>
            <div className="word-xl" dir="auto">
              <mark style={{ background: '#e2d4fa' }}>{item.w[native]}</mark>
            </div>
            <small className="muted" dir="auto">{item.w[learn]}</small>
          </div>
        </div>
      </div>

      <div className="row-btns">
        <button className="btn btn-outline" onClick={() => answer(false)}>{t('dontKnow')}</button>
        <button className="btn btn-dark" onClick={() => answer(true)}>
          <Icon name="check" size={16} /> {t('know')}
        </button>
      </div>
    </div>
  )
}
