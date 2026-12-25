import { useApp, getWords } from '../store'
import { GAMES, isUnlocked } from '../games'
import { todayStr } from '../utils'
import LangPicker from './LangPicker'
import CategoryChips from './CategoryChips'
import GameArt from './GameArt'
import { Bar, Icon, LevelRing } from './ui'

// Tavsiya: yangi ochilgan va hali o'ynalmagan o'yin, bo'lmasa oxirgi o'ynalgani
function recommend(state, level) {
  const open = GAMES.filter((g) => isUnlocked(g, level))
  const fresh = [...open].reverse().find((g) => !state.best[g.id])
  return fresh || open.find((g) => g.id === state.lastGame) || open[1] || open[0]
}

function WeekStrip({ history, t }) {
  const names = t('weekdays').split(',')
  const days = Array.from({ length: 7 }, (_, k) => {
    const date = todayStr(k - 6)
    const d = new Date(Date.now() + (k - 6) * 864e5)
    return { date, name: names[(d.getDay() + 6) % 7], xp: history?.[date] || 0, today: k === 6 }
  })
  const active = days.filter((d) => d.xp > 0).length
  return (
    <div className="panel week">
      <div className="week-head">
        <small className="muted">{t('thisWeek')}</small>
        <small className="muted">{active}/7 {t('activeDays')}</small>
      </div>
      <div className="week-days">
        {days.map((d) => (
          <div key={d.date} className={`wd ${d.xp ? 'on' : ''} ${d.today ? 'today' : ''}`} title={`${d.date}: ${d.xp} XP`}>
            <span className="wd-dot">{d.xp ? <Icon name="check" size={12} stroke={3} /> : null}</span>
            <small>{d.name}</small>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Home({ onPlay }) {
  const { state, t, lv, todayXp, streakCount, profile } = useApp()
  const count = getWords(state).length
  const goalDone = todayXp >= state.dailyGoal
  const next = recommend(state, lv.level)

  return (
    <div className="home">
      <section className="home-hero">
        <div className="hh-text">
          <small className="greet">{t('hello', { name: profile.name })}</small>
          <h1>{t('heroTitle')}</h1>
          <p>{t('heroSub')}</p>
        </div>
        {next && (
          <button className="next-card" onClick={() => onPlay(next)} style={{ '--tint': next.color }}>
            <span className="nc-art"><GameArt id={next.id} /></span>
            <span className="nc-text">
              <small>{t('upNext')}</small>
              <b>{t(next.id)}</b>
            </span>
            <span className="nc-play"><Icon name="play" size={16} /></span>
          </button>
        )}
      </section>

      <div className="dash">
        <div className="panel level-panel">
          <LevelRing lv={lv} size={72} />
          <div className="lp-text">
            <small className="muted">{t('progressTitle')}</small>
            <b>{t('levelOf', { n: lv.level })}</b>
            <Bar value={lv.max ? 1 : lv.into} max={lv.max ? 1 : lv.need} />
            <small>{lv.max ? t('maxLevel') : t('toNext', { n: lv.toNext })}</small>
          </div>
        </div>

        <div className="mini-stats">
          <div className={`mini ${goalDone ? 'done' : ''}`}>
            <small>{t('dailyGoal')}</small>
            <b>{todayXp}<span>/{state.dailyGoal}</span></b>
            <Bar value={todayXp} max={state.dailyGoal} />
          </div>
          <div className="mini">
            <small><Icon name="book" size={13} /> {t('wordsLearned')}</small>
            <b>{lv.learned}</b>
          </div>
          <div className="mini">
            <small><Icon name="flame" size={13} /> {t('streak', { n: '' }).trim()}</small>
            <b>{streakCount}</b>
          </div>
        </div>

        <WeekStrip history={state.history} t={t} />
      </div>

      <div className="picker-wrap">
        <LangPicker />
        <CategoryChips />
      </div>

      <h3 className="section-title">
        {t('chooseGame')} <span className="muted">· {t('wordsCount', { n: count })}</span>
      </h3>
      <div className="game-grid">
        {GAMES.map((g, idx) => {
          const open = isUnlocked(g, lv.level)
          return (
            <button
              key={g.id}
              className={`game-card ${open ? '' : 'locked'}`}
              onClick={() => open && onPlay(g)}
              disabled={!open}
              style={{ animationDelay: `${idx * 0.04}s`, '--tint': g.color }}
            >
              <span className="gc-art">
                <GameArt id={g.id} />
                <span className="gc-num">{String(idx + 1).padStart(2, '0')}</span>
                {open && state.best[g.id] ? (
                  <span className="gc-best"><Icon name="trophy" size={11} /> {state.best[g.id]}</span>
                ) : null}
                {!open && (
                  <span className="gc-lock">
                    <Icon name="lock" size={18} />
                  </span>
                )}
              </span>
              <span className="gc-body">
                <b>{t(g.id)}</b>
                <small>{t(g.id + '_d')}</small>
                <span className="gc-foot">
                  {open ? (
                    <>{t('play')} <Icon name="chevron" size={14} /></>
                  ) : (
                    t('locked', { n: g.unlock })
                  )}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
