import { useState } from 'react'
import { useApp, getWords, strengthOf } from '../store'
import { norm, pastel } from '../utils'
import { LANGS, LANG_KEYS } from '../data/languages'
import { SpeakBtn, Icon } from './ui'
import Flag from './Flag'
import LangPicker from './LangPicker'
import CategoryChips from './CategoryChips'
import { useModal } from './Modal'

const statusOf = (s) => (s >= 3 ? 'learned' : s >= 1 ? 'learning' : 'new')

export default function Dictionary() {
  const { state, update, t } = useApp()
  const { learn, native } = state
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(null)
  const [nw, setNw] = useState({ a: '', b: '' })
  const modal = useModal()

  const all = getWords(state)
  const words = all.filter((w) => !q || norm(w[learn]).includes(norm(q)) || norm(w[native]).includes(norm(q)))

  const add = (e) => {
    e.preventDefault()
    if (!nw.a.trim() || !nw.b.trim()) return
    const word = { id: 'c' + Date.now(), cat: 'custom', [learn]: nw.a.trim(), [native]: nw.b.trim() }
    update((s) => ({ custom: [...s.custom, word] }))
    setNw({ a: '', b: '' })
  }

  const remove = async (id) => {
    const ok = await modal.confirm({ title: t('deleteWord'), confirmText: t('delete'), cancelText: t('cancel'), danger: true, icon: 'trash' })
    if (!ok) return
    update((s) => ({ custom: s.custom.filter((w) => w.id !== id) }))
    setSel(null)
  }

  return (
    <div className="dictionary">
      <section className="hero">
        <h1>{t('dictTitle')}</h1>
        <p>{t('dictSub')}</p>
        <hr className="short" />
      </section>

      <LangPicker />
      <CategoryChips />

      <h3 className="section-title">{t('tapWords')}</h3>
      {words.length === 0 ? (
        <p className="muted">{t('emptyList')}</p>
      ) : (
        <p className="word-flow">
          {words.map((w) => (
            <span key={w.id}>
              <button
                className={`hl ${sel?.id === w.id ? 'active' : ''} ${strengthOf(state, w) >= 3 ? 'learned' : ''}`}
                style={{ background: pastel(w.id) }}
                onClick={() => setSel(w)}
                dir="auto"
              >
                {w[learn]}
              </button>{' '}
            </span>
          ))}
        </p>
      )}

      <form className="add-word" onSubmit={add}>
        <h3 className="section-title">{t('addWord')}</h3>
        <p className="muted">{t('customHint')}</p>
        <div className="add-row">
          <input placeholder={`${t('word')} · ${LANGS[learn].name}`} value={nw.a} onChange={(e) => setNw({ ...nw, a: e.target.value })} dir="auto" />
          <input placeholder={`${t('translation')} · ${LANGS[native].name}`} value={nw.b} onChange={(e) => setNw({ ...nw, b: e.target.value })} dir="auto" />
          <button className="btn btn-dark">
            <Icon name="plus" size={16} /> {t('add')}
          </button>
        </div>
      </form>

      <form
        className="pill-input sticky"
        onSubmit={(e) => {
          e.preventDefault()
          if (words[0]) setSel(words[0])
        }}
      >
        <input placeholder={t('search')} value={q} onChange={(e) => setQ(e.target.value)} dir="auto" />
        <button className="round-btn" aria-label={t('search')}>
          <Icon name="arrowUp" size={16} stroke={2.5} />
        </button>
      </form>

      {sel && <WordCard w={sel} all={all} onClose={() => setSel(null)} onPick={setSel} onRemove={remove} />}
    </div>
  )
}

function WordCard({ w, all, onClose, onPick, onRemove }) {
  const { state, t } = useApp()
  const { learn, native } = state
  const st = statusOf(strengthOf(state, w))
  const others = LANG_KEYS.filter((k) => k !== learn && k !== native && w[k])
  const similar = all.filter((x) => x.cat === w.cat && x.id !== w.id).slice(0, 4)

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal word-card" onClick={(e) => e.stopPropagation()}>
        <div className="wc-head">
          <h2 dir="auto">{w[learn]}</h2>
          <SpeakBtn text={w[learn]} lang={learn} />
          <span className="spacer" />
          <button className="icon-btn" onClick={onClose} aria-label="close">
            <Icon name="close" />
          </button>
        </div>
        <div className="wc-sub">
          /{LANGS[learn].name}/ · <span className={`st-${st}`}>{t('st_' + st)}</span>
        </div>
        <hr />
        <i className="wc-pos">{t('cat_' + w.cat)}</i>

        <div className="wc-main">
          <small>{LANGS[native].name}</small>
          <b dir="auto">{w[native]}</b>
          <SpeakBtn text={w[native]} lang={native} size={16} />
        </div>

        {others.length > 0 && (
          <>
            <small className="wc-label">{t('otherLangs')}</small>
            <ul className="wc-list">
              {others.map((k) => (
                <li key={k}>
                  <span className="wc-lang"><Flag lang={k} size={12} /> {LANGS[k].name}</span>
                  <span dir="auto">{w[k]}</span>
                  <SpeakBtn text={w[k]} lang={k} size={14} />
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="wc-foot">
          {similar.length > 0 && (
            <div className="wc-similar">
              <span>{t('similar')}</span>
              {similar.map((x) => (
                <button key={x.id} className="chip sm" onClick={() => onPick(x)} dir="auto">
                  {x[learn]}
                </button>
              ))}
            </div>
          )}
          {w.cat === 'custom' && (
            <button className="btn btn-outline sm" onClick={() => onRemove(w.id)}>
              <Icon name="trash" size={14} /> {t('delete')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
