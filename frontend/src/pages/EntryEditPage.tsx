// src/pages/EntryEditPage.tsx
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getEntry, updateEntry } from '../api/entries'
import type { Entry } from '../types'
import EntryForm, { type EntryFormValues } from '../components/EntryForm'

export default function EntryEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [entry, setEntry] = useState<Entry | null>(null)
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading')

  useEffect(() => {
    let alive = true
    setStatus('loading')
    getEntry(id!)
      .then(e => { if (alive) { setEntry(e); setStatus('ready') } })
      .catch(() => { if (alive) setStatus('error') })
    return () => { alive = false }
  }, [id])

  async function handleUpdate(values: EntryFormValues) {
    await updateEntry(Number(id!), values)
    navigate(`/entries/${id}`)   // 更新完回详情页
  }

  if (status === 'loading')
    return <p className="p-8 text-center text-sm text-slate-400">加载中…</p>

  if (status === 'error' || !entry)
    return (
      <div className="relative z-0 p-8 text-center text-sm text-slate-500">
        日志不存在或已删除。
        <Link to="/entries" className="ml-1 text-indigo-400 hover:text-indigo-300">返回列表</Link>
      </div>
    )

  return (
    <div className="relative z-0 mx-auto w-full max-w-2xl space-y-5 px-6 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-white">编辑日志</h1>
        <Link to={`/entries/${id}`} className="text-sm text-slate-400 transition-colors hover:text-indigo-300">
          ← 返回详情
        </Link>
      </div>
      <EntryForm
        initial={{
          title: entry.title,
          content: entry.content,
          tags: entry.tags,
          mood: entry.mood as EntryFormValues['mood'],
        }}
        submitText="更新"
        onSubmit={handleUpdate}
      />
    </div>
  )
}
