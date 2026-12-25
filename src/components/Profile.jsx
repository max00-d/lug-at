import { useState } from 'react'
import { useApp, getWords, strengthOf } from '../store'
import { CATEGORIES } from '../data/words'
import { LANGS } from '../data/languages'
import { GAMES, isUnlocked } from '../games'
import { Avatar, Bar, Icon, LevelRing } from './ui'
import Flag from './Flag'
import { useModal } from './Modal'
import PinPad from './PinPad'
import { CreatePin } from './Auth'
import { emailToNick, PIN_LENGTH } from '../supabase'

export default function Profile() {
  const { state, t, lv, profile, user, streakCount, logout, renameProfile } = useApp()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(profile.name)
  const [nameErr, setNameErr] = useState('')
  const modal = useModal()

  const askLogout = async () => {
    const ok = await modal.confirm({ title: t('logout'), message: t('confirmLogout'), confirmText: t('logout'), cancelText: t('cancel'), icon: 'logout' })
    if (ok) logout()
  }
  const askDelete = async () => {
    const ok = await modal.confirm({ title: t('deleteProfile'), message: t('confirmDelete'), confirmText: t('continueBtn'), cancelText: t('cancel'), danger: true, icon: 'trash' })
    if (!ok) return
    modal.open(({ close }) => <DeleteAccount close={close} />, { size: 'sm' })
  }
  const changePin = () => modal.open(({ close }) => <ChangePin close={close} />, { size: 'sm' })

  // Barcha tillar bo'yicha statistika
  let c = 0
  let w = 0
  const byLang = {}
  for (const [k, p] of Object.entries(state.progress)) {
    c += p.c
    w += p.w
    if (p.l || p.s >= 3) {
      const lang = k.split(':')[0]
      byLang[lang] = (byLang[lang] || 0) + 1
    }
  }
  const acc = c + w ? Math.round((c / (c + w)) * 100) : 0
  const langs = Object.entries(byLang).sort((a, b) => b[1] - a[1])

  const badges = [
    { title: t('bt_first'), desc: t('bd_first'), done: state.played >= 1 },
    { title: t('bt_words', { n: 10 }), desc: t('bd_words', { n: 10 }), done: lv.learned >= 10 },
    { title: t('bt_words', { n: 50 }), desc: t('bd_words', { n: 50 }), done: lv.learned >= 50 },
    { title: t('bt_words', { n: 200 }), desc: t('bd_words', { n: 200 }), done: lv.learned >= 200 },
    { title: t('bt_streak', { n: 3 }), desc: t('bd_streak', { n: 3 }), done: state.streak.count >= 3 },
    { title: t('bt_streak', { n: 7 }), desc: t('bd_streak', { n: 7 }), done: state.streak.count >= 7 },
    { title: t('bt_langs'), desc: t('bd_langs', { n: 3 }), done: langs.length >= 3 },
    { title: t('bt_level', { n: 10 }), desc: t('bd_level', { n: 10 }), done: lv.level >= 10 },
    { title: t('bt_games'), desc: t('bd_games'), done: GAMES.every((g) => isUnlocked(g, lv.level)) },
    { title: t('bt_level', { n: 50 }), desc: t('bd_level', { n: 50 }), done: lv.level >= 50 },
    { title: t('bt_master'), desc: t('bd_level', { n: 100 }), done: lv.level >= 100 },
  ]

  const cats = [...CATEGORIES, ...(getWords(state, 'custom').length ? ['custom'] : [])]

  const save = (e) => {
    e.preventDefault()
    if (name.trim()) renameProfile(name)
    setNameErr('')
    setEditing(false)
  }

  return (
    <div className="profile">
      <section className="profile-head">
        <Avatar profile={profile} size={84} />
        {editing ? (
          <form onSubmit={save} className="rename">
            <input autoFocus maxLength={30} value={name} onChange={(e) => { setName(e.target.value); setNameErr('') }} />
            <button className="btn btn-dark sm">{t('save')}</button>
            {nameErr && <small className="error rename-err">{nameErr}</small>}
          </form>
        ) : (
          <h1>
            {profile.name}
            <button className="icon-btn" onClick={() => setEditing(true)} aria-label={t('rename')}>
              <Icon name="pen" size={16} />
            </button>
          </h1>
        )}
        <p className="muted">@{emailToNick(user?.email)} · {t('memberSince', { d: profile.created })}</p>
      </section>

      <div className="panel level-panel">
        <LevelRing lv={lv} size={88} />
        <div className="lp-text">
          <small className="muted">{t('progressTitle')}</small>
          <b>{t('levelOf', { n: lv.level })}</b>
          <Bar value={lv.max ? 1 : lv.into} max={lv.max ? 1 : lv.need} />
          <small>{lv.max ? t('maxLevel') : t('toNext', { n: lv.toNext })}</small>
        </div>
      </div>
      <p className="muted hint">{t('learnedHow')}</p>

      <div className="stat-tiles">
        {[
          [t('wordsLearned'), lv.learned, 'book', 'c-green'],
          [t('totalXp'), state.xp, 'star', 'c-yellow'],
          [t('streak', { n: '' }).trim(), streakCount, 'flame', 'c-orange'],
          [t('gamesPlayed'), state.played, 'games', 'c-violet'],
          [t('accuracy'), `${acc}%`, 'check', 'c-blue'],
          [t('languagesStudied'), langs.length, 'user', 'c-pink'],
        ].map(([k, v, icon, c]) => (
          <div key={k} className="tile-stat">
            <span className={`tint ${c}`}><Icon name={icon} size={16} /></span>
            <b>{v}</b>
            <small>{k}</small>
          </div>
        ))}
      </div>

      <div className="two-col">
        <section>
          <h3 className="section-title">{t('roadmap')}</h3>
          <div className="roadmap">
            {GAMES.map((g) => {
              const open = isUnlocked(g, lv.level)
              return (
                <div key={g.id} className={`rm-row ${open ? 'open' : ''}`}>
                  <span className="rm-dot" style={{ background: open ? g.color : 'var(--soft)' }}>
                    {open ? <Icon name="check" size={14} stroke={2.5} /> : <Icon name="lock" size={13} />}
                  </span>
                  <span className="rm-name">{t(g.id)}</span>
                  <small className="muted">{t('unlockedAt', { n: g.unlock })}</small>
                </div>
              )
            })}
          </div>

          <h3 className="section-title">{t('languagesStudied')}</h3>
          {langs.length === 0 && <p className="muted small">{t('noLangs')}</p>}
          {langs.map(([lang, n]) => (
            <div key={lang} className="cat-row">
              <div className="cat-row-top">
                <span className="with-flag"><Flag lang={lang} size={13} /> {LANGS[lang]?.name || lang}</span>
                <small className="muted">{n}</small>
              </div>
              <Bar value={n} max={120} />
            </div>
          ))}
        </section>

        <section>
          <h3 className="section-title">{t('achievements')}</h3>
          <div className="badges">
            {badges.map((b) => (
              <div key={b.title} className={`badge ${b.done ? 'done' : ''}`}>
                <Icon name={b.done ? 'trophy' : 'lock'} size={18} />
                <b>{b.title}</b>
                <small>{b.desc}</small>
              </div>
            ))}
          </div>
        </section>
      </div>

      <h3 className="section-title">
        {t('byCategory')} <span className="muted">· {LANGS[state.learn].name}</span>
      </h3>
      <div className="cat-grid">
        {cats.map((cat) => {
          const ws = getWords(state, cat)
          if (!ws.length) return null
          const got = ws.reduce((sum, x) => sum + strengthOf(state, x), 0)
          const done = ws.filter((x) => strengthOf(state, x) >= 3).length
          return (
            <div key={cat} className="cat-row">
              <div className="cat-row-top">
                <span>{t('cat_' + cat)}</span>
                <small className="muted">{done}/{ws.length}</small>
              </div>
              <Bar value={got} max={ws.length * 5} />
            </div>
          )
        })}
      </div>

      <div className="panel security">
        <span className="sec-icon"><Icon name="shield" size={20} /></span>
        <div>
          <b>{t('security')}</b>
          <small className="muted">{t('securitySub')}</small>
        </div>
        <button className="btn btn-outline sm" onClick={changePin}>
          <Icon name="key" size={14} /> {t('changePin')}
        </button>
      </div>

      <div className="profile-actions">
        <button className="btn btn-outline" onClick={askLogout}>
          <Icon name="logout" size={16} /> {t('logout')}
        </button>
        <button
          className="btn btn-outline danger"
          onClick={askDelete}
        >
          <Icon name="trash" size={16} /> {t('deleteProfile')}
        </button>
      </div>
    </div>
  )
}

// Hisobni o'chirish: kodni tekshirib, so'ng serverdan butunlay o'chiriladi
function DeleteAccount({ close }) {
  const { t, verifyPin, deleteMe } = useApp()
  const [err, setErr] = useState('')
  return (
    <div className="modal-pin">
      <span className="confirm-icon danger"><Icon name="lock" size={22} /></span>
      <h3>{t('deleteNeedPin')}</h3>
      <PinPad
        length={PIN_LENGTH}
        okText={t('confirm')}
        onComplete={async (pin) => {
          setErr('')
          if (!(await verifyPin(pin))) return false
          const res = await deleteMe()
          if (res.error) {
            setErr(t(res.error))
            return false
          }
          setTimeout(() => close(true), 250)
          return true
        }}
      />
      <p className="pin-msg error">{err || '\u00a0'}</p>
    </div>
  )
}

// Kodni o'zgartirish: joriy kod → yangi kod → takrorlash
function ChangePin({ close }) {
  const { t, verifyPin, changePin } = useApp()
  const [stage, setStage] = useState('current') // current | new | done

  if (stage === 'done')
    return (
      <div className="confirm">
        <span className="confirm-icon ok"><Icon name="check" size={22} /></span>
        <h3>{t('pinChanged')}</h3>
        <div className="modal-actions">
          <button className="btn btn-dark" autoFocus onClick={() => close(true)}>{t('ok')}</button>
        </div>
      </div>
    )

  if (stage === 'new')
    return (
      <div className="modal-pin">
        <CreatePin
          t={t}
          onDone={async (pin) => {
            const res = await changePin(pin)
            if (res.error) return t(res.error)
            setTimeout(() => setStage('done'), 250)
            return ''
          }}
        />
      </div>
    )

  return (
    <div className="modal-pin">
      <span className="confirm-icon"><Icon name="key" size={22} /></span>
      <h3>{t('changePin')}</h3>
      <p className="muted">{t('currentPin')}</p>
      <PinPad
        length={PIN_LENGTH}
        okText={t('next')}
        onComplete={async (pin) => {
          if (!(await verifyPin(pin))) return false
          setTimeout(() => setStage('new'), 250)
          return true
        }}
      />
    </div>
  )
}
