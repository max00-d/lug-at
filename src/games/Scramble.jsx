import { useState } from 'react'
import { Bar, SpeakBtn, QWord, Icon } from '../components/ui'
import { shuffle, speak, sfx, scrambleFilter } from '../utils'

const ROUND = 8

const makeTiles = (word, lang) => {
  const letters = Array.from(word.toLocaleLowerCase(lang))
  let tiles = letters.map((ch, idx) => ({ ch, idx }))
  for (let k = 0; k < 10; k++) {
    tiles = shuffle(tiles)
    if (tiles.map((x) => x.ch).join('') !== letters.join('')) break
  }
  return tiles
}


export default function Scramble({ pick, learn, native, t, onAnswer, onEnd, sound }) {
  const [list] = useState(() => pick(ROUND, scrambleFilter(learn)))
  const [i, setI] = useState(0)
  const [tiles, setTiles] = useState(() => (list[0] ? makeTiles(list[0][learn], learn) : []))
  const [picked, setPicked] = useState([])
  const [tries, setTries] = useState(0)
  const [hints, setHints] = useState(0)
  const [status, setStatus] = useState(null) // null | ok | bad | skipped
  const [stats, setStats] = useState({ correct: 0, xp: 0 })
  const w = list[i]
  const target = w ? w[learn].toLocaleLowerCase(learn) : ''

  const goNext = (ns) => {
    setTimeout(() => {
      if (i + 1 >= list.length) return onEnd({ ...ns, total: list.length, score: ns.correct })
      setI(i + 1)
      setTiles(makeTiles(list[i + 1][learn], learn))
      setPicked([])
      setTries(0)
      setHints(0)
      setStatus(null)
    }, 1300)
  }

  const pickTile = (k) => {
    if (status || picked.includes(k)) return
    sfx('tick', sound)
    place([...picked, k])
  }

  // Yordam: noto'g'ri qo'yilgan harflarni olib tashlab, keyingi to'g'ri harfni qo'yadi
  const hint = () => {
    if (status) return
    const letters = Array.from(target)
    const keep = []
    for (const k of picked) {
      if (tiles[k].ch === letters[keep.length]) keep.push(k)
      else break
    }
    if (keep.length >= letters.length) return
    const idx = tiles.findIndex((tl, k) => tl.ch === letters[keep.length] && !keep.includes(k))
    if (idx < 0) return
    sfx('pop', sound)
    setHints((h) => h + 1)
    place([...keep, idx], hints + 1)
  }

  const place = (np, usedHints = hints) => {
    setPicked(np)
    if (np.length !== tiles.length) return
    const word = np.map((x) => tiles[x].ch).join('')
    if (word === target) {
      const first = tries === 0
      const xp = Math.max(3, (first ? 12 : 5) - usedHints * 3)
      onAnswer(w, first, xp)
      speak(w[learn], learn)
      const ns = { correct: stats.correct + (first ? 1 : 0), xp: stats.xp + xp }
      setStats(ns)
      setStatus('ok')
      goNext(ns)
    } else {
      sfx('wrong', sound)
      setTries(tries + 1)
      setStatus('bad')
      setTimeout(() => {
        setPicked([])
        setStatus(null)
      }, 700)
    }
  }

  const skip = () => {
    if (status) return
    onAnswer(w, false, 0)
    setStatus('skipped')
    setPicked(tiles.map((_, k) => k).sort((a, b) => tiles[a].idx - tiles[b].idx))
    goNext(stats)
  }

  if (!w) return null
  return (
    <div className="game">
      <div className="game-info">
        <span>{i + 1} / {list.length}</span>
        <span>{t('correct')} {stats.correct}</span>
      </div>
      <Bar value={i} max={list.length} />

      <QWord text={w[native]} lang={native} speakable={false} size="lg" />

      <div className={`answer-slots ${status === 'bad' ? 'shake' : ''} ${status || ''}`} dir="auto">
        {tiles.map((_, k) => {
          const tIdx = picked[k]
          return (
            <button key={k} className="slot" onClick={() => !status && tIdx !== undefined && setPicked(picked.slice(0, k))}>
              {tIdx !== undefined ? tiles[tIdx].ch : ''}
            </button>
          )
        })}
      </div>

      <div className="letter-tiles">
        {tiles.map((tile, k) => (
          <button key={k} className={`letter ${picked.includes(k) ? 'used' : ''}`} onClick={() => pickTile(k)}>
            {tile.ch}
          </button>
        ))}
      </div>

      {status === 'ok' && (
        <div className="feedback ok">
          {t('correct')} <SpeakBtn text={w[learn]} lang={learn} />
        </div>
      )}
      {status === 'skipped' && <div className="feedback bad">{t('answerWas', { w: w[learn] })}</div>}

      <div className="row-btns">
        <button className="btn btn-outline" onClick={() => !status && setPicked([])} aria-label="reset">
          <Icon name="refresh" size={16} />
        </button>
        <button className="btn btn-outline" onClick={hint} disabled={!!status}>
          <Icon name="bulb" size={16} /> {t('hint')}
        </button>
        <button className="btn btn-outline" onClick={skip}>{t('skip')}</button>
      </div>
    </div>
  )
}
