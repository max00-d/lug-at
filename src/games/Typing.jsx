import { useState, useRef, useEffect } from 'react'
import { SpeakBtn, Bar, SpecialKeys, QWord, Icon } from '../components/ui'
import { norm, loose, speak } from '../utils'

const ROUND = 10

export default function Typing({ pick, learn, native, t, onAnswer, onEnd }) {
  const [list] = useState(() => pick(ROUND))
  const [i, setI] = useState(0)
  const [input, setInput] = useState('')
  const [hints, setHints] = useState(0)
  const [status, setStatus] = useState(null) // null | ok | almost | wrong
  const [stats, setStats] = useState({ correct: 0, xp: 0 })
  const inputRef = useRef(null)
  const w = list[i]
  const target = w?.[learn] || ''

  useEffect(() => {
    inputRef.current?.focus()
  }, [i, status])

  const submit = (e) => {
    e?.preventDefault()
    if (status) return next()
    if (!input.trim()) return
    const ok = norm(input) === norm(target)
    const almost = !ok && loose(input) === loose(target)
    const good = ok || almost
    const xp = good ? Math.max(2, 12 - hints * 4) : 0
    onAnswer(w, good, xp)
    speak(target, learn)
    setStats((s) => ({ correct: s.correct + (good ? 1 : 0), xp: s.xp + xp }))
    setStatus(ok ? 'ok' : almost ? 'almost' : 'wrong')
  }

  const next = () => {
    if (i + 1 >= list.length) return onEnd({ ...stats, total: list.length, score: stats.correct })
    setI(i + 1)
    setInput('')
    setHints(0)
    setStatus(null)
  }

  const hint = () => {
    const letters = Array.from(target)
    const n = Math.min(letters.length, hints + 1)
    setHints(n)
    setInput(letters.slice(0, n).join(''))
    inputRef.current?.focus()
  }

  if (!w) return null
  return (
    <div className="game">
      <div className="game-info">
        <span>{i + 1} / {list.length}</span>
        <span>{t('correct')} {stats.correct}</span>
      </div>
      <Bar value={i} max={list.length} />

      <QWord text={w[native]} lang={native} speakable={false} />
      <div className="letter-count">
        {Array.from(target).map((ch, k) => (
          <span key={k} className={ch === ' ' ? 'space' : ''} />
        ))}
      </div>

      {status && (
        <div className={`feedback ${status === 'wrong' ? 'bad' : 'ok'}`}>
          {status === 'ok' && t('correct')}
          {status === 'almost' && <>{t('almost')}: <b dir="auto">{target}</b></>}
          {status === 'wrong' && <>{t('answerWas', { w: '' })}<b dir="auto">{target}</b></>}
          <SpeakBtn text={target} lang={learn} />
        </div>
      )}

      <div className="type-bottom">
        {!status && (
          <>
            <SpecialKeys
              lang={learn}
              onKey={(k) => {
                setInput((v) => v + k)
                inputRef.current?.focus()
              }}
            />
            <button type="button" className="link-btn" onClick={hint}>{t('hint')}</button>
          </>
        )}
        <form onSubmit={submit} className={`pill-input ${status || ''}`}>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => !status && setInput(e.target.value)}
            placeholder={status ? t('next') : t('typeHere')}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            dir="auto"
          />
          <button className="round-btn" aria-label={status ? t('next') : t('check')}>
            <Icon name={status ? 'chevron' : 'arrowUp'} size={16} stroke={2.5} />
          </button>
        </form>
      </div>
    </div>
  )
}
