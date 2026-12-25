import { useState, useEffect } from 'react'
import { shuffle, speak, sfx } from '../utils'
import { Bar } from '../components/ui'

const PER_ROUND = 4
const ROUNDS = 3

// So'zlarni raundlarga bo'lamiz (oxirgi raundda kamida 3 juft qolishi uchun)
function makeRounds(words) {
  const out = []
  for (let k = 0; k < words.length; k += PER_ROUND) out.push(words.slice(k, k + PER_ROUND))
  if (out.length > 1 && out[out.length - 1].length < 3) out[out.length - 2].push(...out.pop())
  return out.map((set) => ({ set, left: shuffle(set), right: shuffle(set) }))
}

export default function Match({ pick, learn, native, t, onAnswer, onEnd, sound }) {
  const [rounds] = useState(() => makeRounds(pick(PER_ROUND * ROUNDS)))
  const [r, setR] = useState(0)
  const [selL, setSelL] = useState(null)
  const [selR, setSelR] = useState(null)
  const [done, setDone] = useState([])
  const [bad, setBad] = useState([])
  const [mistakes, setMistakes] = useState(0)
  const [start] = useState(Date.now())
  const [roundStart, setRoundStart] = useState(Date.now())
  const [now, setNow] = useState(Date.now())
  const [over, setOver] = useState(false)
  const [between, setBetween] = useState(false)
  const [bonus, setBonus] = useState(0)

  const { set, left, right } = rounds[r]
  const totalPairs = rounds.reduce((s, x) => s + x.set.length, 0)
  const solved = rounds.slice(0, r).reduce((s, x) => s + x.set.length, 0) + done.length

  useEffect(() => {
    if (over) return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [over])

  const secs = Math.floor((now - start) / 1000)

  const finishRound = (m) => {
    // Raund 12 soniyadan tez tugasa bonus
    const rs = Math.floor((Date.now() - roundStart) / 1000)
    const rb = Math.max(0, 12 - rs)
    const nb = bonus + rb
    setBonus(nb)
    if (r + 1 >= rounds.length) {
      setOver(true)
      const time = Math.floor((Date.now() - start) / 1000)
      const extra = nb + Math.max(0, 10 - m * 3)
      setTimeout(
        () =>
          onEnd({
            correct: totalPairs,
            total: totalPairs + m,
            xp: totalPairs * 10,
            bonus: extra,
            time,
            score: Math.max(1, 300 - time * 2 - m * 15),
          }),
        500
      )
      return
    }
    sfx('bonus', sound)
    setBetween(true)
    setTimeout(() => {
      setBetween(false)
      setR(r + 1)
      setDone([])
      setSelL(null)
      setSelR(null)
      setRoundStart(Date.now())
    }, 900)
  }

  const click = (side, w) => {
    if (done.includes(w.id) || bad.length || over || between) return
    if (side === 'L') speak(w[learn], learn)
    const L = side === 'L' ? w : selL
    const R = side === 'R' ? w : selR
    if (side === 'L') setSelL(w)
    else setSelR(w)
    if (!L || !R) return
    if (L.id === R.id) {
      onAnswer(L, true, 10)
      const nd = [...done, L.id]
      setDone(nd)
      setSelL(null)
      setSelR(null)
      if (nd.length === set.length) finishRound(mistakes)
    } else {
      onAnswer(L, false, 0)
      setMistakes((m) => m + 1)
      setBad([L.id + 'L', R.id + 'R'])
      setTimeout(() => {
        setBad([])
        setSelL(null)
        setSelR(null)
      }, 600)
    }
  }

  const cls = (side, w) => {
    const sel = side === 'L' ? selL : selR
    if (done.includes(w.id)) return 'done'
    if (bad.includes(w.id + side)) return 'wrong shake'
    if (sel?.id === w.id) return 'selected'
    return ''
  }

  return (
    <div className="game">
      <div className="game-info">
        <span>{t('time')}: {secs}s</span>
        <span>{t('round', { i: r + 1, n: rounds.length })}</span>
        <span>{t('mistakes')}: {mistakes}</span>
      </div>
      <Bar value={solved} max={totalPairs} />
      <div className={`match-grid ${between ? 'round-out' : 'round-in'}`} key={r}>
        <div className="match-col">
          {left.map((w) => (
            <button key={w.id} className={`tile ${cls('L', w)}`} onClick={() => click('L', w)} dir="auto">
              {w[learn]}
            </button>
          ))}
        </div>
        <div className="match-col">
          {right.map((w) => (
            <button key={w.id} className={`tile ${cls('R', w)}`} onClick={() => click('R', w)} dir="auto">
              {w[native]}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
