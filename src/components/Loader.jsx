import { useApp } from '../store'
import GameArt from './GameArt'
import { Logo } from './ui'

// Kichik aylanuvchi belgi
export function Spinner({ size = 22 }) {
  return <span className="spinner" style={{ width: size, height: size }} aria-hidden />
}

// Sahifa yuklanayotganda — skelet (shakl) animatsiyasi
export function PageLoader() {
  const { t } = useApp()
  return (
    <div className="page-loader" role="status" aria-label={t('loading')}>
      <div className="sk sk-title" />
      <div className="sk sk-line" />
      <div className="sk-row">
        <div className="sk sk-card" />
        <div className="sk sk-card" />
      </div>
      <div className="sk-grid">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="sk sk-tile" style={{ animationDelay: `${i * 0.1}s` }} />
        ))}
      </div>
    </div>
  )
}

// O'yin yuklanayotganda
export function GameLoader({ game }) {
  const { t } = useApp()
  return (
    <div className="game-loader" role="status">
      <div className="gl-art" style={{ background: game?.color }}>
        {game ? <GameArt id={game.id} /> : <Logo size={40} />}
      </div>
      <div className="gl-text">
        <Spinner size={16} /> {t('loading')}
      </div>
    </div>
  )
}

// To'liq ekran (kirish ekrani yuklanayotganda)
export function FullLoader() {
  const { t } = useApp()
  return (
    <div className="full-loader" role="status">
      <Logo size={40} />
      <div className="gl-text">
        <Spinner size={16} /> {t('loading')}
      </div>
    </div>
  )
}
