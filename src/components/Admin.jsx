import { useState, useMemo, useEffect, useCallback } from 'react'
import { useApp } from '../store'
import { countLearned, levelFromLearned } from '../utils'
import { Avatar, Icon, Logo } from './ui'
import { useModal } from './Modal'
import { Spinner } from './Loader'
import { emailToNick } from '../supabase'

const MAX_FAILS = 5
const LOCK_SECONDS = 30

// Admin login formasi (kirish ekranida ochiladi)
export function AdminLogin({ onBack }) {
  const { t, adminLogin } = useApp()
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  const [show, setShow] = useState(false)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [fails, setFails] = useState(0)
  const [lockedUntil, setLockedUntil] = useState(0)
  const [now, setNow] = useState(Date.now())
  const locked = lockedUntil > now

  useEffect(() => {
    if (!lockedUntil) return
    const id = setInterval(() => {
      setNow(Date.now())
      if (Date.now() >= lockedUntil) {
        setLockedUntil(0)
        setFails(0)
        setErr('')
      }
    }, 250)
    return () => clearInterval(id)
  }, [lockedUntil])

  const submit = async (e) => {
    e.preventDefault()
    if (locked || busy) return
    setBusy(true)
    const res = await adminLogin(user, pass)
    setBusy(false)
    if (res.ok) return
    const f = fails + 1
    setFails(f)
    setPass('')
    if (f >= MAX_FAILS) {
      setLockedUntil(Date.now() + LOCK_SECONDS * 1000)
      setNow(Date.now())
    }
    setErr(t(res.error))
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      <div className="pin-head">
        <span className="admin-badge"><Icon name="shield" size={26} /></span>
        <h2>{t('adminLogin')}</h2>
      </div>
      <label className="field">
        <small>{t('username')}</small>
        <input autoFocus autoComplete="username" value={user} onChange={(e) => { setUser(e.target.value); setErr('') }} disabled={locked} />
      </label>
      <label className="field">
        <small>{t('password')}</small>
        <span className="pass-wrap">
          <input
            type={show ? 'text' : 'password'}
            autoComplete="current-password"
            value={pass}
            onChange={(e) => { setPass(e.target.value); setErr('') }}
            disabled={locked}
          />
          <button type="button" className="icon-btn" onClick={() => setShow((s) => !s)} aria-label="show" tabIndex={-1}>
            <Icon name={show ? 'eyeOff' : 'eye'} size={18} />
          </button>
        </span>
      </label>
      <p className="pin-msg error">
        {locked ? t('tooMany', { n: Math.ceil((lockedUntil - now) / 1000) }) : err || '\u00a0'}
      </p>
      <button className="btn btn-dark full" disabled={locked || busy || !user || !pass}>
        {busy ? <span className="spinner sm" /> : t('enter')}
      </button>
      <button type="button" className="link-btn" onClick={onBack}>{t('back')}</button>
    </form>
  )
}

// Admin panel
export default function Admin() {
  const { t, profile, adminLogout, listUsers, setBlocked, adminDelete } = useApp()
  const modal = useModal()
  const [users, setUsers] = useState(null)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('all')
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(async () => {
    setError('')
    try {
      setUsers(await listUsers())
    } catch (e) {
      setError(e?.message || 'error')
    }
  }, [listUsers])

  useEffect(() => {
    load()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const rows = useMemo(
    () =>
      (users || [])
        .filter((p) => p.id !== profile?.id)
        .map((p) => {
          const d = p.data || {}
          const learned = countLearned(d.progress || {})
          const last = Object.keys(d.history || {}).sort().pop() || (p.updated_at || '').slice(0, 10) || null
          return { p, learned, level: levelFromLearned(learned).level, xp: d.xp || 0, played: d.played || 0, last }
        }),
    [users, profile?.id]
  )

  const shown = rows.filter((r) => {
    const s = q.trim().toLowerCase()
    return (
      (filter === 'all' || (filter === 'blocked' ? r.p.blocked : !r.p.blocked)) &&
      (!s || r.p.name.toLowerCase().includes(s) || emailToNick(r.p.email).includes(s))
    )
  })

  const totals = {
    users: rows.length,
    blocked: rows.filter((r) => r.p.blocked).length,
    learned: rows.reduce((s, r) => s + r.learned, 0),
    games: rows.reduce((s, r) => s + r.played, 0),
  }

  const act = async (p, fn) => {
    setBusyId(p.id)
    const res = await fn()
    setBusyId(null)
    if (res?.error) modal.confirm({ title: t('errGeneric'), message: res.error, confirmText: t('ok'), danger: true, icon: 'close' })
    await load()
  }

  const toggleBlock = async (p) => {
    if (p.blocked) return act(p, () => setBlocked(p.id, false))
    const ok = await modal.confirm({
      title: t('block'),
      message: t('confirmBlock', { name: p.name }),
      confirmText: t('block'),
      cancelText: t('cancel'),
      danger: true,
      icon: 'lock',
    })
    if (ok) act(p, () => setBlocked(p.id, true))
  }

  const doDelete = async (p) => {
    const ok = await modal.confirm({
      title: t('deleteProfile'),
      message: t('confirmDeleteUser', { name: p.name }),
      confirmText: t('delete'),
      cancelText: t('cancel'),
      danger: true,
      icon: 'trash',
    })
    if (ok) act(p, () => adminDelete(p.id))
  }

  return (
    <div className="admin">
      <header className="admin-top">
        <div className="brand"><Logo size={24} /><span>{t('appName')}</span><span className="admin-tag">{t('admin')}</span></div>
        <div className="row-btns tight">
          <button className="btn btn-outline sm" onClick={load} title={t('refresh')} aria-label={t('refresh')}>
            <Icon name="refresh" size={14} />
          </button>
          <button className="btn btn-outline sm" onClick={adminLogout}>
            <Icon name="logout" size={14} /> {t('exitAdmin')}
          </button>
        </div>
      </header>

      <main className="admin-main">
        <section className="admin-hero">
          <h1>{t('adminPanel')}</h1>
          <p className="muted">{t('adminNoteCloud')}</p>
        </section>

        <div className="admin-stats">
          {[
            [t('totalUsers'), totals.users, 'user', 'c-violet'],
            [t('blockedUsers'), totals.blocked, 'lock', 'c-red'],
            [t('totalLearned'), totals.learned, 'book', 'c-green'],
            [t('totalGames'), totals.games, 'games', 'c-blue'],
          ].map(([k, v, icon, c]) => (
            <div key={k} className="tile-stat">
              <span className={`tint ${c}`}><Icon name={icon} size={16} /></span>
              <b>{users ? v : '—'}</b>
              <small>{k}</small>
            </div>
          ))}
        </div>

        <div className="admin-tools">
          <div className="pill-input">
            <Icon name="search" size={16} />
            <input placeholder={t('searchUsers')} value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="seg">
            {[['all', t('all')], ['active', t('active')], ['blocked', t('blocked')]].map(([v, l]) => (
              <button key={v} className={filter === v ? 'active' : ''} onClick={() => setFilter(v)}>{l}</button>
            ))}
          </div>
        </div>

        {error && (
          <div className="auth-alert">
            <Icon name="close" size={16} /> {t('errNetworkTitle')}: {error}
          </div>
        )}

        <div className="user-table">
          <div className="ut-head">
            <span>{t('users')}</span>
            <span>{t('level')}</span>
            <span>{t('wordsLearned')}</span>
            <span>XP</span>
            <span>{t('lastActive')}</span>
            <span>{t('actions')}</span>
          </div>
          {!users && !error && <div className="ut-empty center"><Spinner /></div>}
          {users && shown.length === 0 && <p className="muted center ut-empty">{t('noUsers')}</p>}
          {shown.map(({ p, level, learned, xp, played, last }) => (
            <div key={p.id} className={`ut-row ${p.blocked ? 'is-blocked' : ''} ${busyId === p.id ? 'is-busy' : ''}`}>
              <div className="ut-user">
                <Avatar profile={p} size={40} />
                <div>
                  <b>{p.name}</b>
                  <small>
                    <span className="ut-email">@{emailToNick(p.email)}</span>
                    {' · '}
                    <span className={`status ${p.blocked ? 'blocked' : 'active'}`}>{p.blocked ? t('blocked') : t('active')}</span>
                  </small>
                </div>
              </div>
              <span className="ut-cell" data-label={t('level')}>{level}</span>
              <span className="ut-cell" data-label={t('wordsLearned')}>{learned}</span>
              <span className="ut-cell" data-label="XP">{xp} <small className="muted">· {played} {t('tabGames').toLowerCase()}</small></span>
              <span className="ut-cell" data-label={t('lastActive')}>{last || t('never')}</span>
              <div className="ut-actions">
                <button className={`btn sm ${p.blocked ? 'btn-dark' : 'btn-outline'}`} onClick={() => toggleBlock(p)} disabled={busyId === p.id}>
                  <Icon name={p.blocked ? 'unlock' : 'lock'} size={13} /> {p.blocked ? t('unblock') : t('block')}
                </button>
                <button className="icon-btn danger" onClick={() => doDelete(p)} title={t('delete')} aria-label={t('delete')} disabled={busyId === p.id}>
                  <Icon name="trash" size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
