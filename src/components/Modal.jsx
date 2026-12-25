import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { Icon } from './ui'

// Saytning o'z modal tizimi: open(render) va confirm({...}) — Promise qaytaradi
const ModalCtx = createContext(null)

export function ModalProvider({ children }) {
  const [stack, setStack] = useState([])
  const stackRef = useRef(stack)
  stackRef.current = stack

  const close = useCallback((id, value) => {
    const m = stackRef.current.find((x) => x.id === id)
    if (!m) return
    setStack((s) => s.filter((x) => x.id !== id))
    m.resolve(value)
  }, [])

  const open = useCallback(
    (render, opts = {}) =>
      new Promise((resolve) => {
        const id = Date.now() + Math.random()
        setStack((s) => [...s, { id, render, resolve, opts }])
      }),
    []
  )

  const confirm = useCallback(
    ({ title, message, confirmText = 'OK', cancelText, danger = false, icon }) =>
      open(({ close }) => (
        <div className="confirm">
          {icon && <div className={`confirm-icon ${danger ? 'danger' : ''}`}><Icon name={icon} size={22} /></div>}
          <h3>{title}</h3>
          {message && <p>{message}</p>}
          <div className="modal-actions">
            {cancelText && (
              <button className="btn btn-outline" onClick={() => close(false)}>{cancelText}</button>
            )}
            <button className={`btn ${danger ? 'btn-danger' : 'btn-dark'}`} autoFocus onClick={() => close(true)}>
              {confirmText}
            </button>
          </div>
        </div>
      ), { size: 'sm' }).then(Boolean),
    [open]
  )

  // Esc — eng yuqoridagi modalni yopadi; ochiq paytda sahifa aylanmaydi
  useEffect(() => {
    if (!stack.length) return
    const h = (e) => {
      if (e.key === 'Escape') {
        const top = stackRef.current[stackRef.current.length - 1]
        if (top && !top.opts.locked) close(top.id, null)
      }
    }
    window.addEventListener('keydown', h)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', h)
      document.body.style.overflow = ''
    }
  }, [stack.length, close])

  return (
    <ModalCtx.Provider value={{ open, confirm }}>
      {children}
      {stack.map((m) => (
        <div
          key={m.id}
          className="modal-backdrop"
          onMouseDown={(e) => e.target === e.currentTarget && !m.opts.locked && close(m.id, null)}
        >
          <div className={`modal ${m.opts.size || ''}`} role="dialog" aria-modal="true">
            {!m.opts.locked && !m.opts.hideClose && (
              <button className="icon-btn modal-close" onClick={() => close(m.id, null)} aria-label="close">
                <Icon name="close" size={18} />
              </button>
            )}
            {m.render({ close: (v) => close(m.id, v) })}
          </div>
        </div>
      ))}
    </ModalCtx.Provider>
  )
}

export const useModal = () => useContext(ModalCtx)
