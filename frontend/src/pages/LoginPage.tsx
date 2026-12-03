// 登录受控表单：单一 state 对象 + 通用 handleChange + 校验
import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore'

interface LoginForm {
  username: string
  password: string
}

type FormErrors = Partial<Record<keyof LoginForm, string>>

function LoginPage() {
  const [form, setForm] = useState<LoginForm>({ username: '', password: '' })
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)

  const login = useAuthStore((state) => state.login)
  const navigate = useNavigate()
  const location = useLocation()

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    // 可选：用户重新输入时清掉该字段的旧错误
    setErrors((prev) => (prev[name as keyof LoginForm] ? { ...prev, [name]: undefined } : prev))
  }

  function validate(f: LoginForm): FormErrors {
    const errs: FormErrors = {}
    if (!f.username.trim()) errs.username = '用户名必填'
    else if (f.username.trim().length < 3) errs.username = '用户名至少 3 个字符'
    if (!f.password.trim()) errs.password = '密码必填'
    else if (f.password.trim().length < 6) errs.password = '密码至少 6 位'
    return errs
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (submitting) return

    const errs = validate(form)
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    setSubmitting(true)
    try {
      const ok = await login(form.username.trim(), form.password.trim())
      if(!ok) return
      const from = (location.state as { from?: string } | null)?.from ?? '/tasks'
      navigate(from, { replace: true })
    } finally {
      setSubmitting(false)
    }
  }

  // 输入框基础样式（深色科技风）
  const baseInput =
    'w-full rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-gray-100 placeholder-gray-500 ' +
    'outline-none transition duration-200 focus:border-blue-500/70 focus:bg-white/[0.05] ' +
    'focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-50'

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#0a0e1a]">
      {/* 网格背景：科技感骨架 */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35] bg-[linear-gradient(to_right,rgba(59,130,246,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(59,130,246,0.06)_1px,transparent_1px)] bg-[size:56px_56px]"
        style={{
          maskImage:
            'radial-gradient(ellipse 80% 60% at 50% 45%, #000 30%, transparent 75%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 60% at 50% 45%, #000 30%, transparent 75%)',
        }}
      />

      {/* 中心蓝色光晕 */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[440px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600/10 blur-[100px]" />
      {/* 左上角冷角光 */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-cyan-500/[0.07] blur-[100px]" />

      <div className="relative flex h-full items-center justify-center px-4">
        {/* 卡片：深色 + 顶部渐变描边 */}
        <div className="relative w-full max-w-sm overflow-hidden rounded-xl border border-white/[0.08] bg-[#0d1220]/90 p-9 shadow-[0_0_60px_-15px_rgba(59,130,246,0.25)] backdrop-blur-sm">
          {/* 顶部一条蓝色渐变细线 */}
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/60 to-transparent" />

          {/* 品牌区 */}
          <div className="mb-8 flex items-center justify-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-base font-bold text-white shadow-[0_0_16px_rgba(59,130,246,0.5)]">
              T
            </div>
            <span className="text-base font-semibold tracking-wide text-gray-100">
              TaskBoard
            </span>
          </div>

          {/* 标题区 */}
          <div className="mb-6 text-center">
            <h1 className="text-xl font-semibold tracking-wide text-white">
              登录控制台
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            {/* 用户名 */}
            <div>
              <input
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="用户名"
                disabled={submitting}
                className={`${baseInput} ${
                  errors.username
                    ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500/20'
                    : ''
                }`}
              />
              {errors.username && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-red-400">
                  <span>⚠</span>
                  {errors.username}
                </p>
              )}
            </div>

            {/* 密码 */}
            <div>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="密码"
                disabled={submitting}
                className={`${baseInput} ${
                  errors.password
                    ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500/20'
                    : ''
                }`}
              />
              {errors.password && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-red-400">
                  <span>⚠</span>
                  {errors.password}
                </p>
              )}
            </div>

            {/* 按钮：和输入框组之间留出更大空间 */}
            <button
              type="submit"
              disabled={submitting}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-sm font-medium text-white
                         transition duration-200
                         shadow-[0_0_20px_-4px_rgba(59,130,246,0.6)]
                         hover:bg-blue-500 hover:shadow-[0_0_28px_-4px_rgba(59,130,246,0.8)]
                         active:scale-[0.99]
                         disabled:cursor-not-allowed disabled:bg-blue-600/50 disabled:shadow-none"
            >
              {submitting && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              )}
              {submitting ? '登录中…' : '登录'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
