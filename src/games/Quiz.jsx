import { useState, useEffect, useRef } from 'react'
import { QWord, Bar, Icon } from '../components/ui'
import { makeOptions, speak, shuffle, modalOpen } from '../utils'

const TOTAL = 10
const LIMIT = 10 // har savolga soniya

export default function Quiz({ words, pick, learn, native, t, onAnswer, onEnd }) {
  const [qs] = useState(() =>
    pick(TOTAL + 1).map((w) => {
      const forward = Math.random() < 0.6
      const ask = forward ? learn : native
      const ans = forward ? native : learn
      return { w, ask, ans, opts: makeOptions(w, words, ans) }
    })
  )
  const total = Math.min(TOTAL, qs.length)
  const [i, setI] = useState(0)
  const [extra, setExtra] = useState(0) // "o'tkazish" ishlatilsa zaxira savol qo'shiladi
  const [chosen, setChosen] = useState(null)
  const [lives, setLives] = useState(3)
  const [combo, setCombo] = useState(0)
  const [stats, setStats] = useState({ correct: 0, xp: 0, answered: 0 })
  const [left, setLeft] = useState(LIMIT)
  const [hidden, setHidden] = useState([]) // 50/50 yashirgan variantlar
  const [used, setUsed] = useState({ half: false, skip: false })
  const deadline = useRef(Date.now() + LIMIT * 1000)
  const lock = useRef(false)
  const q = qs[i]
  const end = total + extra

  const next = (ns, nl) => {
    if (nl <= 0 || i + 1 >= Math.min(end, qs.length)) {
      onEnd({ correct: ns.correct, xp: ns.xp, total: ns.answered, score: ns.correct })
      return
    }
    lock.current = false
    setI(i + 1)
    setChosen(null)
    setHidden([])
    setLeft(LIMIT)
    deadline.current = Date.now() + LIMIT * 1000
  }

  const choose = (o) => {
    if (chosen || lock.current || !q) return
    lock.current = true
    setChosen(o || { id: '__timeout' })
    const ok = Boolean(o) && o.id === q.w.id
    // Tez javob — ko'proq XP
    const timeBonus = ok ? Math.round(left / 2) : 0
    const xp = ok ? 8 + Math.min(combo, 5) * 2 + timeBonus : 0
    onAnswer(q.w, ok, xp)
    if (q.ans === learn) speak(q.w[learn], learn)
    const ns = { correct: stats.correct + (ok ? 1 : 0), xp: stats.xp + xp, answered: stats.answered + 1 }
    setStats(ns)
    setCombo(ok ? combo + 1 : 0)
    const nl = ok ? lives : lives - 1
    setLives(nl)
    setTimeout(() => next(ns, nl), ok ? 800 : 1500)
  }

  // Taymer
  useEffect(() => {
    if (chosen || !q) return
    const id = setInterval(() => {
      const l = Math.max(0, (deadline.current - Date.now()) / 1000)
      setLeft(l)
      if (l <= 0) choose(null)
    }, 100)
    return () => clearInterval(id)
  })

  const useHalf = () => {
    if (used.half || chosen) return
    const wrong = shuffle(q.opts.filter((o) => o.id !== q.w.id)).slice(0, 2).map((o) => o.id)
    setHidden(wrong)
    setUsed((u) => ({ ...u, half: true }))
  }

  const useSkip = () => {
    if (used.skip || chosen || qs.length <= end) return
    setUsed((u) => ({ ...u, skip: true }))
    setExtra(1)
    setI(i + 1)
    setHidden([])
    setLeft(LIMIT)
    deadline.current = Date.now() + LIMIT * 1000
  }

  useEffect(() => {
    const h = (e) => {
      if (modalOpen()) return
      const n = Number(e.key)
      const o = q?.opts[n - 1]
      if (n >= 1 && n <= 4 && o && !hidden.includes(o.id)) choose(o)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  if (!q) return null
  const pct = (left / LIMIT) * 100
  return (
    <div className="game">
      <div className="game-info">
        <span className="lives">
          {[0, 1, 2].map((k) => <i key={k} className={k < lives ? 'on' : ''} />)}
        </span>
        <span>{Math.min(stats.answered + 1, total)} / {total}</span>
        <span className={`combo ${combo >= 2 ? 'hot' : ''}`}>{t('combo')} x{combo}</span>
      </div>
      <Bar value={stats.answered} max={total} />

      <div className={`q-timer ${left < 3.5 ? 'low' : ''}`}>
        <span style={{ width: pct + '%' }} />
      </div>

      <QWord text={q.w[q.ask]} lang={q.ask} speakable={q.ask === learn} />

      <div className="options">
        {q.opts.map((o, idx) => {
          let cls = ''
          if (chosen) {
            if (o.id === q.w.id) cls = 'right'
            else if (o.id === chosen.id) cls = 'wrong shake'
            else cls = 'dim'
          } else if (hidden.includes(o.id)) cls = 'gone'
          return (
            <button key={o.id} className={`option ${cls}`} onClick={() => choose(o)} disabled={hidden.includes(o.id)} dir="auto">
              <kbd>{idx + 1}</kbd> {o[q.ans]}
            </button>
          )
        })}
      </div>

      {chosen ? (
        <div className={`feedback ${chosen.id === q.w.id ? 'ok' : 'bad'}`}>
          {chosen.id === q.w.id ? t('correct') : chosen.id === '__timeout' ? `${t('timeUp')} ${t('answerWas', { w: q.w[q.ans] })}` : t('answerWas', { w: q.w[q.ans] })}
        </div>
      ) : (
        <div className="lifelines">
          <button className="lifeline" onClick={useHalf} disabled={used.half}>
            <Icon name="half" size={15} /> 50/50
          </button>
          <button className="lifeline" onClick={useSkip} disabled={used.skip || qs.length <= end}>
            <Icon name="skip" size={15} /> {t('skip')}
          </button>
        </div>
      )}
    </div>
  )
}
