// 嵌套路由的父级：顶栏 + 子页面出口
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore'

function MainLayout() {
  const isLogin = useAuthStore(s => s.isLogin)
  const username = useAuthStore(s => s.username)
  const logout = useAuthStore(s => s.logout)
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-10 flex items-center gap-4 border-b border-gray-200 bg-white/80 px-4 py-3 backdrop-blur">
        <strong className="text-blue-600">TaskBoard</strong>
        <NavLink to="/tasks" className="text-sm text-gray-600 hover:text-blue-600">任务列表</NavLink>
        <span className="flex-1" />
        {isLogin ? (
          <>
            <span className="text-sm text-gray-500">{username}</span>
            <button
              onClick={() => { logout(); navigate('/login') }}
              className="text-sm text-gray-400 hover:text-red-500"
            >
              退出
            </button>
          </>
        ) : (
          <NavLink to="/login" className="text-sm text-blue-600">登录</NavLink>
        )}
      </header>
      <Outlet />
    </div>
  )
}
export default MainLayout