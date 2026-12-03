import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listEntries, listTags } from '../api/entries'
import type { Entry, EntryPage } from '../types'
import TagFilter from '../components/TagFilter'
import Pagination from '../components/Pagination'

const PAGE_SIZE = 5

function EntryListPage() {
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading')
  const [pageData, setPageData] = useState<EntryPage | null>(null)
  const [allTags, setAllTags] = useState<string[]>([])
  const [skip, setSkip] = useState(0)
  const [activeTag, setActiveTag] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState('')

  const load = useCallback(async (curSkip: number, tag: string | null) => {
    setStatus('loading')
    try {
      const data = await listEntries({ skip: curSkip, limit: PAGE_SIZE, tag: tag ?? undefined })
      setPageData(data)
      setStatus('ready')
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : '加载失败')
      setStatus('error')
    }
  }, [])

  useEffect(() => { void load(skip, activeTag) }, [skip, activeTag, load])

  // 全量标签
  useEffect(() => {
    listTags()
      .then(data => {
        setAllTags(data)
      })
      .catch(() => { /* 标签拉失败静默，不影响列表 */ })
  }, [])

  return (
    <div className="relative z-0 mx-auto w-full max-w-2xl space-y-5 px-6 py-8">
      {/* 标题行 */}
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-white">开发日志</h1>
        <Link
          to="/entries/new"
          className="rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-blue-500/30 transition hover:opacity-90"
        >
          + 新建
        </Link>
      </div>

      <TagFilter tags={allTags} active={activeTag} onSelect={t => { setActiveTag(t); setSkip(0) }} />

      {/* Loading 骨架 */}
      {status === 'loading' && (
        <div className="space-y-3" aria-busy="true">
          {[0, 1, 2].map(i => (
            <div key={i} className="h-24 animate-pulse rounded-xl border border-white/5 bg-white/[0.03]" />
          ))}
        </div>
      )}

      {/* 错误态 */}
      {status === 'error' && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-6 text-center">
          <p className="text-sm text-red-400">加载失败：{errorMsg}</p>
          <button
            onClick={() => void load(skip, activeTag)}
            className="mt-3 rounded-lg border border-red-500/40 px-4 py-1.5 text-sm text-red-300 transition hover:bg-red-500/10"
          >
            重试
          </button>
        </div>
      )}

      {/* 空态 */}
      {status === 'ready' && pageData && pageData.items.length === 0 && (
        <div className="rounded-xl border border-dashed border-white/10 p-10 text-center">
          <p className="text-sm text-slate-500">
            {activeTag ? `没有带 #${activeTag} 标签的日志` : '还没有日志，写下第一条吧'}
          </p>
        </div>
      )}

      {/* 列表 */}
      {status === 'ready' && pageData && pageData.items.length > 0 && (
        <ul className="space-y-3">
          {pageData.items.map((e: Entry) => (
            <li
              key={e.id}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-4 shadow-[0_0_40px_rgba(59,130,246,0.06)] backdrop-blur-sm transition hover:border-indigo-500/40 hover:shadow-[0_0_30px_rgba(99,102,241,0.15)]"
            >
              <Link
                to={`/entries/${e.id}`}
                className="text-base font-semibold text-slate-100 transition-colors hover:text-indigo-300"
              >
                {e.title}
              </Link>
              <p className="mt-1 line-clamp-2 text-xs text-slate-400">{e.content.slice(0, 120)}</p>
              <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                <span>{new Date(e.created_at).toLocaleString('zh-CN')}</span>
                {e.tags.map(t => (
                  <button
                    key={t}
                    onClick={() => { setActiveTag(t); setSkip(0) }}
                    className="cursor-pointer text-indigo-400 transition-colors hover:text-indigo-300"
                  >
                    #{t}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}

      {pageData && (
        <Pagination total={pageData.total} skip={skip} limit={PAGE_SIZE} onPageChange={s => setSkip(s)} />
      )}
    </div>
  )
}
export default EntryListPage
