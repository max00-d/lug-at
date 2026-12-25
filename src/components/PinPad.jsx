import { useEffect, useState } from 'react'
import { Icon } from './ui'
import { sfx } from '../utils'

/**
 * Kalit kiritish paneli: nuqtalar + raqamli klaviatura (+ kompyuter klaviaturasi).
 * onComplete(pin) false qaytarsa — silkinadi va tozalanadi.
 * variable — uzunligi noma'lum eski kalitlar uchun (Enter / OK bilan yuboriladi).
 */
export default function PinPad({ length = 4, onComplete, disabled = false, variable = false, okText = 'OK' }) {
  const [val, setVal] = useState('')
  const [state, setState] = useState(null) // null | bad | ok

  const submit = async (v) => {
    let res = onComplete(v)
    // Server tekshiruvi (Promise) — javob kelguncha kutamiz
    if (res && typeof res.then === 'function') {
      setState('wait')
      res = await res
    }
    if (res === false) {
      sfx('wrong')
      setState('bad')
      setTimeout(() => {
        setState(null)
        setVal('')
      }, 480)
    } else {
      setState('ok')
    }
  }

  const press = (d) => {
    if (disabled || state) return
    if (!variable && val.length >= length) return
    if (variable && val.length >= 8) return
    const nv = val + d
    setVal(nv)
    if (!variable && nv.length === length) setTimeout(() => submit(nv), 140)
  }
  const back = () => !state && setVal((v) => v.slice(0, -1))

  useEffect(() => {
    const h = (e) => {
      if (/^\d$/.test(e.key)) press(e.key)
      else if (e.key === 'Backspace') back()
      else if (e.key === 'Enter' && variable && val.length) submit(val)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  const dots = variable ? Math.max(4, val.length) : length

  return (
    <div className={`pinpad ${disabled ? 'disabled' : ''}`}>
      <div className={`pin-dots ${state === 'bad' ? 'shake bad' : ''} ${state === 'ok' ? 'ok' : ''} ${state === 'wait' ? 'wait' : ''}`}>
        {Array.from({ length: dots }, (_, i) => (
          <span key={i} className={i < val.length ? 'on' : ''} />
        ))}
      </div>
      <div className="keys">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button key={d} type="button" onClick={() => press(d)} disabled={disabled}>{d}</button>
        ))}
        {variable ? (
          <button type="button" className="key-ok" onClick={() => val && submit(val)} disabled={disabled || !val}>{okText}</button>
        ) : (
          <span />
        )}
        <button type="button" onClick={() => press('0')} disabled={disabled}>0</button>
        <button type="button" className="key-back" onClick={back} disabled={disabled} aria-label="backspace">
          <Icon name="backspace" size={22} />
        </button>
      </div>
    </div>
  )
}
