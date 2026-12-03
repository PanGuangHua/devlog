interface TagFilterProp {
  tags: string[]
  active: string | null
  onSelect: (tag: string | null) => void
}

export default function TagFilter({ tags, active, onSelect }: TagFilterProp) {
  const unique = [...new Set(tags)]
  if (unique.length === 0) return null

  const cls = (on: boolean) =>
  `cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
    on
      ? 'border-transparent bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/30'
      : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-indigo-500/50 hover:text-indigo-300'
  }`

  return (
    <div className="flex flex-wrap gap-2">
      <button onClick={() => onSelect(null)} className={cls(active === null)}>
        全部
      </button>
      {unique.map(tag => (
        <button
          key={tag}
          onClick={() => onSelect(tag === active ? null : tag)}
          className={cls(active === tag)}
        >
          #{tag}
        </button>
      ))}
    </div>
  )
}
