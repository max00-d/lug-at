import { useState, useEffect } from 'react'
import { shuffle, sfx, speak } from '../utils'
import { LANGS } from '../data/languages'

const PAIRS = 6

export default function Memory({ pick, learn, native, t, onAnswer, onEnd, sound }) {
  const [cards] = useState(() =>
    shuffle(
      pick(PAIRS).flatMap((w) => [
        { key: w.id + '-l', w, text: w[learn], lang: learn },
        { key: w.id + '-n', w, text: w[native], lang: native },
      ])
    )
  )
  const pairs = cards.length / 2
  const [open, setOpen] = useState([])
  const [found, setFound] = useState([])
  const [moves, setMoves] = useState(0)
  const [preview, setPreview] = useState(true) // boshida hamma kartalar ochiq
  const [start, setStart] = useState(Date.now())
  const [now, setNow] = useState(Date.now())
  const over = found.length === pairs

  useEffect(() => {
    const id = setTimeout(() => {
      sfx('flip', sound)
      setPreview(false)
      setStart(Date.now())
      setNow(Date.now())
    }, 3200)
    return () => clearTimeout(id)
  }, [])

  useEffect(() => {
    if (over || preview) return
    const id = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(id)
  }, [over])

  const click = (c) => {
    if (preview || open.length === 2 || open.includes(c.key) || found.includes(c.w.id)) return
    sfx('flip', sound)
    if (c.lang === learn) speak(c.text, learn)
    const no = [...open, c.key]
    setOpen(no)
    if (no.length < 2) return
    const m = moves + 1
    setMoves(m)
    const [a, b] = no.map((k) => cards.find((x) => x.key === k))
    if (a.w.id === b.w.id) {
      onAnswer(a.w, true, 8)
      const nf = [...found, a.w.id]
      setFound(nf)
      setOpen([])
      if (nf.length === pairs) {
        const time = Math.floor((Date.now() - start) / 1000)
        const bonus = Math.max(0, (pairs * 2 - m) * 3)
        setTimeout(
          () => onEnd({ correct: pairs, total: m, xp: pairs * 8, bonus, time, score: Math.max(1, 300 - m * 10 - time) }),
          600
        )
      }
    } else {
      setTimeout(() => {
        sfx('wrong', sound)
        setOpen([])
      }, 900)
    }
  }

  return (
    <div className="game">
      <div className="game-info">
        <span>{preview ? t('memorize') : `${t('time')}: ${Math.floor((now - start) / 1000)}s`}</span>
        <span>{found.length}/{pairs}</span>
        <span>{t('moves')}: {moves}</span>
      </div>
      {preview && <div className="preview-bar"><span /></div>}
      <div className={`memory-grid ${preview ? 'previewing' : ''}`}>
        {cards.map((c) => {
          const isOpen = preview || open.includes(c.key) || found.includes(c.w.id)
          return (
            <button
              key={c.key}
              className={`mem-card ${isOpen ? 'open' : ''} ${found.includes(c.w.id) ? 'found' : ''}`}
              onClick={() => click(c)}
            >
              <div className="mem-inner">
                <div className="mem-face mem-back">?</div>
                <div className={`mem-face mem-front ${c.lang === learn ? 'is-learn' : 'is-native'}`}>
                  <small>{LANGS[c.lang].code}</small>
                  <span dir="auto">{c.text}</span>
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
