import { useState } from 'react'
import { useApp } from '../store'
import { Avatar, Icon, Logo, LevelRing } from './ui'
import { useModal } from './Modal'

function useAskAdd() {
  const { t, addAccount } = useApp()
  const modal = useModal()
  return async () => {
    const ok = await modal.confirm({ title: t('addAccount'), message: t('addAccountMsg'), confirmText: t('addAccount'), cancelText: t('cancel'), icon: 'plus' })
    if (ok) addAccount()
  }
}

function useAskLogout() {
  const { t, logout } = useApp()
  const modal = useModal()
  return async () => {
    const ok = await modal.confirm({ title: t('logout'), message: t('confirmLogout'), confirmText: t('logout'), cancelText: t('cancel'), icon: 'logout' })
    if (ok) logout()
  }
}

// Telefon uchun yuqori qator
export function Header({ tabs, tab, setTab }) {
  const { state, t, todayXp, streakCount, profile } = useApp()
  const logout = useAskLogout()
  const add = useAskAdd()
  const [open, setOpen] = useState(false)
  const go = (id) => {
    setTab(id)
    setOpen(false)
  }

  return (
    <>
      <header className="topbar mobile-only">
        <button className="icon-btn" onClick={() => setOpen((o) => !o)} aria-label={t('menu')}>
          <Icon name={open ? 'close' : 'menu'} />
        </button>
        <button className="brand" onClick={() => go('home')}>
          <Logo />
          <span>{t('appName')}</span>
        </button>
        <button className="avatar-btn" onClick={() => go('profile')}>
          <Avatar profile={profile} size={32} />
        </button>
      </header>

      {open && (
        <nav className="menu mobile-only">
          {tabs.map((x) => (
            <button key={x.id} className={tab === x.id ? 'active' : ''} onClick={() => go(x.id)}>
              <span><Icon name={x.icon} size={18} /> {t(x.label)}</span>
              <Icon name="chevron" size={16} />
            </button>
          ))}
          <button onClick={() => { setOpen(false); add() }}>
            <span><Icon name="plus" size={18} /> {t('addAccount')}</span>
          </button>
          <button onClick={() => { setOpen(false); logout() }}>
            <span><Icon name="logout" size={18} /> {t('logout')}</span>
          </button>
          <div className="menu-meta">
            <span>{t('today')}: {todayXp}/{state.dailyGoal} XP</span>
            <span>{t('streak', { n: streakCount })}</span>
          </div>
        </nav>
      )}
    </>
  )
}

// Kompyuter uchun chap panel
export function Sidebar({ tabs, tab, setTab }) {
  const { t, profile, lv } = useApp()
  const logout = useAskLogout()
  const add = useAskAdd()
  return (
    <aside className="sidebar">
      <button className="brand" onClick={() => setTab('home')}>
        <Logo size={26} />
        <span>{t('appName')}</span>
      </button>
      <nav>
        {tabs.map((x) => (
          <button key={x.id} className={tab === x.id ? 'active' : ''} onClick={() => setTab(x.id)}>
            <Icon name={x.icon} size={18} />
            {t(x.label)}
          </button>
        ))}
      </nav>
      <div className="side-bottom">
        <button className="side-user" onClick={() => setTab('profile')}>
          <Avatar profile={profile} size={38} />
          <span>
            <b>{profile.name}</b>
            <small>{t('levelOf', { n: lv.level })}</small>
          </span>
          <LevelRing lv={lv} size={30} />
        </button>
        <button className="side-logout" onClick={add}>
          <Icon name="plus" size={16} /> {t('addAccount')}
        </button>
        <button className="side-logout" onClick={logout}>
          <Icon name="logout" size={16} /> {t('logout')}
        </button>
      </div>
    </aside>
  )
}
