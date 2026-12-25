import { useApp } from '../store'
import { UI_LANGS } from '../i18n'
import { todayStr } from '../utils'
import { useModal } from './Modal'
import { Icon } from './ui'

const ACCENTS = [['ink', '#111113'], ['violet', '#7c5cff'], ['blue', '#2f7cf6'], ['green', '#1f9d63'], ['orange', '#f26b1d'], ['pink', '#e0457b']]

function Seg({ title, options, value, onChange }) {
  return (
    <div className="setting panel">
      <h3>{title}</h3>
      <div className="seg">
        {options.map(([v, label]) => (
          <button key={String(v)} className={value === v ? 'active' : ''} onClick={() => onChange(v)}>
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function Settings() {
  const { state, update, t } = useApp()
  const modal = useModal()

  const reset = async () => {
    const ok = await modal.confirm({
      title: t('resetProgress'),
      message: t('confirmReset'),
      confirmText: t('resetProgress'),
      cancelText: t('cancel'),
      danger: true,
      icon: 'trash',
    })
    if (!ok) return
    update({ xp: 0, progress: {}, best: {}, played: 0, history: {}, lastGame: null, streak: { count: 0, last: null }, daily: { date: todayStr(), xp: 0 } })
    modal.confirm({ title: t('resetDone'), confirmText: t('ok'), icon: 'check' })
  }

  return (
    <div className="settings">
      <section className="hero">
        <h1>{t('tabSettings')}</h1>
        <hr className="short" />
      </section>

      <div className="settings-grid">
        <Seg title={t('interfaceLang')} options={Object.entries(UI_LANGS)} value={state.uiLang} onChange={(v) => update({ uiLang: v })} />
        <Seg
          title={t('appearance')}
          options={[['light', t('light')], ['dark', t('dark')], ['system', t('system')]]}
          value={state.theme}
          onChange={(v) => update({ theme: v })}
        />
        <div className="setting panel">
          <h3>{t('accentColor')}</h3>
          <div className="accent-picker">
            {ACCENTS.map(([k, c]) => (
              <button key={k} className={`accent-swatch ${state.accent === k ? 'active' : ''}`} onClick={() => update({ accent: k })}>
                <i style={{ background: k === 'ink' ? 'var(--ink)' : c, color: k === 'ink' ? 'var(--on-ink)' : '#fff' }}>
                  {state.accent === k && <Icon name="check" size={13} />}
                </i>
                {t('ac_' + k)}
              </button>
            ))}
          </div>
        </div>
        <Seg title={t('sound')} options={[[true, t('on')], [false, t('off')]]} value={state.sound} onChange={(v) => update({ sound: v })} />
        <Seg title={t('dailyGoal')} options={[30, 50, 100, 200].map((g) => [g, `${g} XP`])} value={state.dailyGoal} onChange={(v) => update({ dailyGoal: v })} />
      </div>

      <div className="setting panel danger-zone">
        <p className="muted">{t('offlineNote')}</p>
        <button className="btn btn-outline danger" onClick={reset}>{t('resetProgress')}</button>
      </div>
    </div>
  )
}
