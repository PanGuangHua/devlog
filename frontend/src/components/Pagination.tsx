interface PaginationProp {
  total: number
  skip: number
  limit: number
  onPageChange: (skip: number) => void
}

export default function Pagination({ total, skip, limit, onPageChange }: PaginationProp) {
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const current = Math.floor(skip / limit) + 1
  if (totalPages <= 1) return null

  const btn = `rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-400 transition
    hover:border-indigo-500/50 hover:text-indigo-300
    disabled:opacity-40 disabled:hover:border-white/10 disabled:hover:text-slate-400`

  return (
    <nav className="flex items-center justify-center gap-4">
      <button
        className={btn}
        disabled={current <= 1}
        onClick={() => onPageChange((current - 2) * limit)}
      >
        上一页
      </button>
      <span className="text-sm text-slate-500">
        第 {current} / {totalPages} 页，共 <span className="text-slate-300">{total}</span> 条
      </span>
      <button
        className={btn}
        disabled={current >= totalPages}
        onClick={() => onPageChange(current * limit)}
      >
        下一页
      </button>
    </nav>
  )
}