import { useState, useEffect } from 'react'
import { Bar, Icon } from '../components/ui'
import { makeOptions, speak, canSpeak } from '../utils'

const ROUND = 10

export default function Listen({ words, pick, learn, native, t, onAnswer, onEnd }) {
  const [qs] = useState(() => pick(ROUND).map((w) => ({ w, opts: makeOptions(w, words, native) })))
  const [i, setI] = useState(0)
  const [chosen, setChosen] = useState(null)
  const [stats, setStats] = useState({ correct: 0, xp: 0 })
  const q = qs[i]

  useEffect(() => {
    if (q) {
      const id = setTimeout(() => speak(q.w[learn], learn), 300)
      return () => clearTimeout(id)
    }
  }, [i]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!canSpeak()) return <div className="empty">{t('noSpeech')}</div>
  if (!q) return null

  const choose = (o) => {
    if (chosen) return
    setChosen(o)
    const ok = o.id === q.w.id
    const xp = ok ? 12 : 0
    onAnswer(q.w, ok, xp)
    const ns = { correct: stats.correct + (ok ? 1 : 0), xp: stats.xp + xp }
    setStats(ns)
    setTimeout(() => {
      if (i + 1 >= qs.length) onEnd({ ...ns, total: qs.length, score: ns.correct })
      else {
        setI(i + 1)
        setChosen(null)
      }
    }, ok ? 1000 : 1700)
  }

  return (
    <div className="game">
      <div className="game-info">
        <span>{i + 1} / {qs.length}</span>
        <span>{t('correct')} {stats.correct}</span>
      </div>
      <Bar value={i} max={qs.length} />

      <div className="listen-box">
        <button className="listen-btn pulse" onClick={() => speak(q.w[learn], learn)} aria-label={t('listenAgain')}>
          <Icon name="speaker" size={40} stroke={1.8} />
        </button>
        <div className="row-btns">
          <button className="btn btn-outline sm" onClick={() => speak(q.w[learn], learn)}>{t('listenAgain')}</button>
          <button className="btn btn-outline sm" onClick={() => speak(q.w[learn], learn, 0.5)}>{t('slow')} 0.5x</button>
        </div>
        {chosen && <div className="word-xl reveal" dir="auto">{q.w[learn]}</div>}
      </div>

      <div className="options">
        {q.opts.map((o) => {
          let cls = ''
          if (chosen) {
            if (o.id === q.w.id) cls = 'right'
            else if (o.id === chosen.id) cls = 'wrong shake'
            else cls = 'dim'
          }
          return (
            <button key={o.id} className={`option ${cls}`} onClick={() => choose(o)} dir="auto">
              {o[native]}
            </button>
          )
        })}
      </div>
    </div>
  )
}
