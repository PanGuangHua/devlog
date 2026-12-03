import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getEntry, deleteEntry } from '../api/entries'
import type { Entry } from '../types'
import MarkdownView from '../components/MarkdownView'

function EntryDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [entry, setEntry] = useState<Entry | null>(null)
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading')

  useEffect(() => {
    let alive = true
    setStatus('loading')
    getEntry(id!).then(e => { if (alive) { setEntry(e); setStatus('ready') } })
      .catch(() => { if (alive) setStatus('error') })
    return () => { alive = false }
  }, [id])

  async function handleDelete() {
    if (!entry || !window.confirm('确认删除这条日志？')) return
    try {
      await deleteEntry(entry.id)
      navigate('/entries')
    } catch {
      alert('删除失败，请重试')
    }
  }


  if (status === 'loading')
    return <p className="p-8 text-center text-sm text-slate-400">加载中…</p>

  if (status === 'error')
    return (
      <div className="relative z-0 p-8 text-center text-sm text-slate-500">
        日志不存在或已删除。
        <Link to="/entries" className="ml-1 text-indigo-400 transition-colors hover:text-indigo-300">返回列表</Link>
      </div>
    )

  return (
    <article className="relative z-0 mx-auto w-full max-w-2xl space-y-5 px-6 py-8">
      {/* 标题 + 操作按钮 */}
      <div className="flex items-start justify-between gap-4">
        <h1 className="text-xl font-bold text-white">{entry!.title}</h1>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            to={`/entries/${entry!.id}/edit`}
            className="rounded-lg border border-indigo-500/40 px-3 py-1 text-xs text-indigo-400 transition hover:bg-indigo-500/10 hover:text-indigo-300"
          >
            编辑
          </Link>
          <button
            onClick={handleDelete}
            className="rounded-lg border border-red-500/30 px-3 py-1 text-xs text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
          >
            删除
          </button>
        </div>
      </div>

      {/* 元信息 */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span>{new Date(entry!.created_at).toLocaleString('zh-CN')}</span>
        {entry!.tags.map(t => (
          <span key={t} className="text-indigo-400">#{t}</span>
        ))}
        <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-slate-400">
          心情：{entry!.mood}
        </span>
      </div>

      {/* 正文卡片 */}
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 shadow-[0_0_40px_rgba(59,130,246,0.06)] backdrop-blur-sm">
        <MarkdownView content={entry!.content} />
      </div>

      <Link
        to="/entries"
        className="inline-block text-sm text-indigo-400 transition-colors hover:text-indigo-300"
      >
        ← 返回列表
      </Link>
    </article>
  )
}
export default EntryDetailPage