import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { AppProvider } from './store'
import { ModalProvider } from './components/Modal'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppProvider>
      <ModalProvider>
        <App />
      </ModalProvider>
    </AppProvider>
  </React.StrictMode>
)

// Ochilish ekranini yopish: shrift yuklangach (ko'pi bilan 2 s kutiladi), kamida 900 ms ko'rinib turadi
const MIN_SPLASH = 900
function hideSplash() {
  const el = document.getElementById('splash')
  if (!el) return
  const start = window.__splashStart || 0
  const fonts = document.fonts?.ready || Promise.resolve()
  Promise.race([fonts, new Promise((r) => setTimeout(r, 2000))]).then(() => {
    const wait = Math.max(0, MIN_SPLASH - (performance.now() - start))
    setTimeout(() => {
      el.classList.add('done')
      setTimeout(() => {
        el.classList.add('hide')
        setTimeout(() => el.remove(), 500)
      }, 250)
    }, wait)
  })
}
hideSplash()
