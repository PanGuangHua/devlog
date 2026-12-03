// src/components/EntryForm.tsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import MarkdownView from './MarkdownView'
import { Select, type SelectOption } from './Select'

const MOODS = [
  { value: 'great', label: '🚀 不错' },
  { value: 'ok', label: '🙂 一般' },
  { value: 'bad', label: '😮‍💨 糟糕' },
] as const

export type Mood = (typeof MOODS)[number]['value']

export interface EntryFormValues {
  title: string
  content: string
  tags: string[]
  mood: Mood
}

interface EntryFormProps {
  initial?: Partial<EntryFormValues>
  submitText: string
  onSubmit: (values: EntryFormValues) => Promise<void>
}

function parseTags(input: string): string[] {
  return Array.from(new Set(input.split(',').map(t => t.trim()).filter(Boolean)))
}

export default function EntryForm({ initial, submitText, onSubmit }: EntryFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [tagInput, setTagInput] = useState((initial?.tags ?? []).join(', '))
  const [mood, setMood] = useState<Mood>(initial?.mood ?? 'ok')
  const [content, setContent] = useState(initial?.content ?? '')
  const [tab, setTab] = useState<'edit' | 'preview'>('edit')

  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const inputCls =
    'w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-slate-200 placeholder:text-slate-500 outline-none transition focus:border-indigo-500/50 focus:bg-white/[0.05]'

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (submitting) return
    if (!title.trim()) {
      setErrorMsg('标题不能为空')
      return
    }
    setSubmitting(true)
    setErrorMsg('')
    try {
      await onSubmit({
        title: title.trim(),
        content,
        tags: parseTags(tagInput),
        mood,
      })
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '提交失败，请重试')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* 标题 */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-slate-400">标题</label>
        <input
          className={inputCls}
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="今天学了什么？"
        />
      </div>

      {/* 标签 + 心情 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-400">标签（逗号分隔）</label>
          <input
            className={inputCls}
            value={tagInput}
            onChange={e => setTagInput(e.target.value)}
            placeholder="react, zustand, git"
          />
          {parseTags(tagInput).length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {parseTags(tagInput).map(t => (
                <span
                  key={t}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-xs text-indigo-400"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-400">心情</label>
          <Select<Mood>
            className={inputCls}
            value={mood}
            options={MOODS as readonly SelectOption<Mood>[]}
            onChange={setMood}
          />
        </div>
      </div>

      {/* 正文 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-slate-400">正文（Markdown）</label>
          <div className="flex gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-1">
            {(['edit', 'preview'] as const).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  tab === t
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/30'
                    : 'text-slate-400 hover:text-indigo-300'
                }`}
              >
                {t === 'edit' ? '编辑' : '预览'}
              </button>
            ))}
          </div>
        </div>

        {tab === 'edit' ? (
          <textarea
            className={`${inputCls} min-h-[240px] resize-y font-mono leading-6`}
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder={'支持 Markdown：\n# 标题\n- 列表\n`行内代码`'}
          />
        ) : (
          <div className="min-h-[240px] rounded-lg border border-white/10 bg-white/[0.03] p-4">
            {content.trim() ? (
              <MarkdownView content={content} />
            ) : (
              <p className="text-sm text-slate-500">暂无内容可预览</p>
            )}
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/5 px-3 py-2 text-sm text-red-400">
          {errorMsg}
        </div>
      )}

      <div className="flex items-center justify-end gap-3 pt-1">
        <Link
          to="/entries"
          className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-400 transition hover:border-indigo-500/50 hover:text-indigo-300"
        >
          取消
        </Link>
        <button
          type="submit"
          disabled={submitting}
          className="cursor-pointer rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 px-5 py-2 text-sm font-medium text-white shadow-lg shadow-blue-500/30 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? '保存中…' : submitText}
        </button>
      </div>
    </form>
  )
}