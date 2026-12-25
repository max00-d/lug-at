import { useApp } from '../store'
import { Icon } from './ui'
import { LangSelect } from './Flag'

export default function LangPicker() {
  const { state, update, t } = useApp()

  const set = (field, value) =>
    update((s) => {
      const other = field === 'learn' ? 'native' : 'learn'
      // Ikkala til bir xil bo'lib qolsa — almashtiramiz
      if (s[other] === value) return { [field]: value, [other]: s[field] }
      return { [field]: value }
    })

  const swap = () => update((s) => ({ learn: s.native, native: s.learn }))

  return (
    <div className="lang-picker">
      <LangSelect label={t('learn')} value={state.learn} onChange={(v) => set('learn', v)} />
      <button className="swap-btn" onClick={swap} title={t('swap')} aria-label={t('swap')}>
        <Icon name="swap" size={18} />
      </button>
      <LangSelect label={t('native')} value={state.native} onChange={(v) => set('native', v)} />
    </div>
  )
}
