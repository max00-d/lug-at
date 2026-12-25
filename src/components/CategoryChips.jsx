import { useApp, getWords } from '../store'
import { CATEGORIES } from '../data/words'

export default function CategoryChips() {
  const { state, update, t } = useApp()
  const cats = ['all', ...CATEGORIES]
  if (getWords(state, 'custom').length) cats.push('custom')

  return (
    <div className="chips">
      {cats.map((c) => (
        <button
          key={c}
          className={`chip ${state.category === c ? 'active' : ''}`}
          onClick={() => update({ category: c })}
        >
          {c === 'all' ? t('all') : t('cat_' + c)}
          <span className="chip-count">{getWords(state, c).length}</span>
        </button>
      ))}
    </div>
  )
}
