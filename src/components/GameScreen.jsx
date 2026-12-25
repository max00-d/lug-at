import { useState, useRef, useEffect, Suspense } from 'react'
import { useApp, getWords } from '../store'
import { pickWords, sfx, uniqueBy, scrambleFilter } from '../utils'
import { GameLoader } from './Loader'
import { GAMES, isUnlocked } from '../games'
import { Confetti, Icon, LangBadge } from './ui'
import { useModal } from './Modal'

export default function GameScreen({ game, onExit }) {
  const { state, t, lv, recordAnswer, addXp, finishGame } = useApp()
  const { learn, native, sound } = state
  const [words] = useState(() => getWords(state)) // o'yin davomida o'zgarmaydi
  const [run, setRun] = useState(0)
  const [result, setResult] = useState(null)
  const [startLevel, setStartLevel] = useState(lv.level) // daraja oshganini ko'rsatish uchun

  const available = game.id === 'scramble' ? words.filter(scrambleFilter(learn)) : words
  // Zaif so'zlar oldinda, bir xil yoziladigan so'zlar bir raundga tushmaydi
  const pick = (n, filter) =>
    uniqueBy(pickWords(filter ? words.filter(filter) : words, Infinity, state.progress, learn), [learn, native]).slice(0, n)

  // alive — ekrandan chiqilgandan keyin kechikkan taymerlar natija yozmasin
  // ended — onEnd bir o'yinda faqat bir marta ishlaydi
  const alive = useRef(true)
  const ended = useRef(false)
  const streak = useRef(0)
  const [pops, setPops] = useState([])
  const [hot, setHot] = useState(0)
  useEffect(() => () => { alive.current = false }, [])

  const popXp = (text, kind = '') => {
    const id = Math.random().toString(36).slice(2)
    setPops((p) => [...p.slice(-4), { id, text, kind, x: 35 + Math.random() * 30 }])
    setTimeout(() => alive.current && setPops((p) => p.filter((x) => x.id !== id)), 1100)
  }

  const onAnswer = (w, ok, xp = 0) => {
    if (!alive.current || ended.current) return
    recordAnswer(w.id, ok)
    streak.current = ok ? streak.current + 1 : 0
    setHot(streak.current)
    if (xp > 0) {
      addXp(xp)
      popXp('+' + xp, streak.current >= 5 ? 'gold' : '')
    }
    // Ketma-ket to'g'ri javoblarda ovoz balandlashib boradi
    sfx(ok ? 'correct' : 'wrong', sound, ok ? 1 + Math.min(streak.current, 10) * 0.045 : 1)
    if (ok && streak.current > 0 && streak.current % 5 === 0) {
      setTimeout(() => sfx('bonus', sound), 180)
      popXp(t('combo') + ' x' + streak.current, 'combo')
    }
  }

  const onEnd = (r) => {
    if (!alive.current || ended.current) return
    ended.current = true
    if (r.bonus) addXp(r.bonus)
    finishGame(game.id, r.score ?? r.correct)
    sfx('win', sound)
    setResult(r)
  }

  const again = () => {
    ended.current = false
    streak.current = 0
    setHot(0)
    setPops([])
    setResult(null)
    setStartLevel(lv.level)
    setRun((x) => x + 1)
  }

  const G = game.component
  const modal = useModal()

  // O'yin davomida chiqishdan oldin so'raymiz
  const askExit = async () => {
    if (result || !isUnlocked(game, startLevel) || available.length < game.min) return onExit()
    const ok = await modal.confirm({ title: t('exitGame'), message: t('exitGameSub'), confirmText: t('exit'), cancelText: t('stay'), icon: 'logout' })
    if (ok) onExit()
  }

  return (
    <div className="shell">
      <div className="game-screen">
        <header className="topbar">
          <button className="icon-btn" onClick={askExit} aria-label={t('exit')}>
            <Icon name="close" />
          </button>
          <h2>{t(game.id)}</h2>
          <span className="pair">
            <LangBadge lang={learn} /> → <LangBadge lang={native} />
          </span>
        </header>

        <div className="game-body">
          {!result && hot >= 3 && <div className={`streak-flame ${hot >= 10 ? 'max' : ''}`} key={hot}><Icon name="flame" size={14} /> {hot}</div>}
          <div className="xp-pops" aria-hidden>
            {pops.map((p) => (
              <span key={p.id} className={`xp-pop ${p.kind}`} style={{ left: p.x + '%' }}>{p.text}</span>
            ))}
          </div>
          {!isUnlocked(game, startLevel) ? (
            <div className="empty">
              <p>{t('locked', { n: game.unlock })}</p>
              <button className="btn btn-dark" onClick={onExit}>{t('backHome')}</button>
            </div>
          ) : available.length < game.min ? (
            <div className="empty">
              <p>{t('notEnough', { n: game.min })}</p>
              <button className="btn btn-dark" onClick={onExit}>{t('backHome')}</button>
            </div>
          ) : result ? (
            <Result r={result} game={game} t={t} onAgain={again} onExit={onExit} startLevel={startLevel} level={lv.level} />
          ) : (
            <Suspense fallback={<GameLoader game={game} />}>
              <G key={run} words={words} pick={pick} learn={learn} native={native} t={t} onAnswer={onAnswer} onEnd={onEnd} sound={sound} />
            </Suspense>
          )}
        </div>
      </div>
    </div>
  )
}

function Result({ r, game, t, onAgain, onExit, startLevel, level }) {
  const newGames = GAMES.filter((g) => g.unlock > startLevel && g.unlock <= level)
  const acc = r.total ? Math.round((r.correct / r.total) * 100) : 0
  const msg = acc >= 90 ? 'great' : acc >= 60 ? 'good' : 'keep'
  const totalXp = (r.xp || 0) + (r.bonus || 0)

  const rows = [
    [t('correctAnswers'), `${r.correct}/${r.total}`],
    [t('accuracy'), `${acc}%`],
    [t('xpEarned'), `+${totalXp}`],
    r.time != null && [t('time'), `${r.time}s`],
    r.score != null && [t('score'), r.score],
  ].filter(Boolean)

  return (
    <div className="result">
      {(acc >= 60 || level > startLevel) && <Confetti />}
      <small className="muted">{t(game.id)}</small>
      <div className="result-big">{acc}%</div>
      <h2>
        <mark style={{ background: game.color }}>{t(msg)}</mark>
      </h2>
      {level > startLevel && (
        <div className="level-up">
          <b>{t('levelUp', { n: level })}</b>
          {newGames.length > 0 && (
            <span>
              {t('newGames')} {newGames.map((g) => t(g.id)).join(', ')}
            </span>
          )}
        </div>
      )}
      <hr className="short" />
      <dl className="dl">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="row-btns">
        <button className="btn btn-outline" onClick={onExit}>{t('backHome')}</button>
        <button className="btn btn-dark" onClick={onAgain}>
          <Icon name="refresh" size={16} /> {t('playAgain')}
        </button>
      </div>
    </div>
  )
}
