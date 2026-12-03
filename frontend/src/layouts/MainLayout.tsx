// 嵌套路由的父级：顶栏 + 子页面出口
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore'

function MainLayout() {
  const isLogin = useAuthStore(s => s.isLogin)
  const username = useAuthStore(s => s.username)
  const logout = useAuthStore(s => s.logout)
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-slate-200 relative overflow-x-hidden">
      {/* 背景辉光，呼应登录页 */}
      <div className="pointer-events-none fixed inset-0 -z-0">
        <div className="absolute top-[-10%] left-1/2 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-blue-600/20 blur-[120px]" />
      </div>

      <header className="sticky top-0 z-10 flex items-center gap-6 border-b border-white/10 bg-[#0a0e1a]/80 px-6 py-3 backdrop-blur">
        {/* Logo 胶囊，跟登录页一致 */}
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-xs font-bold text-white shadow-lg shadow-blue-500/30">
            T
          </span>
          <strong className="text-base font-semibold text-white">DevLog</strong>
        </div>

        <NavLink
          to="/entries"
          className={({ isActive }) =>
            `text-sm transition-colors ${
              isActive ? 'text-indigo-400' : 'text-slate-400 hover:text-indigo-300'
            }`
          }
        >
          日记列表
        </NavLink>

        <span className="flex-1" />

        {isLogin ? (
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-400">{username}</span>
            <button
              onClick={() => { logout(); navigate('/login') }}
              className="rounded-lg px-3 py-1.5 text-sm text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
            >
              退出
            </button>
          </div>
        ) : (
          <NavLink
            to="/login"
            className="rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 px-4 py-1.5 text-sm font-medium text-white shadow-lg shadow-blue-500/30 transition hover:opacity-90"
          >
            登录
          </NavLink>
        )}
      </header>

      <Outlet />
    </div>
  )
}
export default MainLayout
