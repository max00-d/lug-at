import { useState, useEffect, lazy, Suspense } from 'react'
import { useApp } from './store'
import { Header, Sidebar } from './components/Header'
import { PageLoader, FullLoader } from './components/Loader'

// Sahifalar kerak bo'lganda alohida yuklanadi
const Auth = lazy(() => import('./components/Auth'))
const Admin = lazy(() => import('./components/Admin'))
const Home = lazy(() => import('./components/Home'))
const Dictionary = lazy(() => import('./components/Dictionary'))
const Profile = lazy(() => import('./components/Profile'))
const Settings = lazy(() => import('./components/Settings'))
const GameScreen = lazy(() => import('./components/GameScreen'))

const TABS = [
  { id: 'home', icon: 'games', label: 'tabGames' },
  { id: 'dict', icon: 'book', label: 'tabDict' },
  { id: 'profile', icon: 'user', label: 'tabProfile' },
  { id: 'settings', icon: 'settings', label: 'tabSettings' },
]

export default function App() {
  const { profile, isAdmin, authReady, user, loadError, retry, logout, t } = useApp()
  // Sessiya tekshirilmoqda yoki profil Supabase'dan yuklanmoqda
  if (!authReady || (user && !profile && !loadError)) return <FullLoader />
  if (user && loadError)
    return (
      <div className="load-error">
        <h2>{t('errNetworkTitle')}</h2>
        <p className="muted">{t('errNetworkSub')}</p>
        <code>{loadError}</code>
        {/permission denied|does not exist|schema cache/i.test(loadError) && <p className="load-hint">{t('errSchemaHint')}</p>}
        <div className="row-btns">
          <button className="btn btn-outline" onClick={logout}>{t('logout')}</button>
          <button className="btn btn-dark" onClick={retry}>{t('retry')}</button>
        </div>
      </div>
    )
  if (isAdmin)
    return (
      <Suspense fallback={<FullLoader />}>
        <Admin />
      </Suspense>
    )
  if (!profile)
    return (
      <Suspense fallback={<FullLoader />}>
        <Auth />
      </Suspense>
    )
  return <Main key={profile.id} />
}

function Main() {
  const [tab, setTab] = useState('home')
  const [game, setGame] = useState(null)

  // Bo'sh vaqtda qolgan sahifalarni oldindan yuklab qo'yamiz — keyin bir zumda ochiladi
  useEffect(() => {
    const id = setTimeout(() => {
      import('./components/Dictionary')
      import('./components/Profile')
      import('./components/Settings')
      import('./components/GameScreen')
    }, 1500)
    return () => clearTimeout(id)
  }, [])

  if (game)
    return (
      <Suspense fallback={<FullLoader />}>
        <GameScreen game={game} onExit={() => setGame(null)} />
      </Suspense>
    )

  return (
    <div className="layout">
      <Sidebar tabs={TABS} tab={tab} setTab={setTab} />
      <div className="content">
        <Header tabs={TABS} tab={tab} setTab={setTab} />
        <main className="main" key={tab}>
          <Suspense fallback={<PageLoader />}>
            {tab === 'home' && <Home onPlay={setGame} />}
            {tab === 'dict' && <Dictionary />}
            {tab === 'profile' && <Profile />}
            {tab === 'settings' && <Settings />}
          </Suspense>
        </main>
      </div>
    </div>
  )
}
