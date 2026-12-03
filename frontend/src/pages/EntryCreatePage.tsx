// src/pages/EntryCreatePage.tsx
import { Link, useNavigate } from 'react-router-dom'
import { createEntry } from '../api/entries'
import EntryForm, { type EntryFormValues } from '../components/EntryForm'

export default function EntryCreatePage() {
  const navigate = useNavigate()

  async function handleCreate(values: EntryFormValues) {
    await createEntry(values)
    navigate('/entries')
  }

  return (
    <div className="relative z-0 mx-auto w-full max-w-2xl space-y-5 px-6 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-white">新建日志</h1>
        <Link to="/entries" className="text-sm text-slate-400 transition-colors hover:text-indigo-300">
          ← 返回列表
        </Link>
      </div>
      <EntryForm submitText="保存" onSubmit={handleCreate} />
    </div>
  )
}
