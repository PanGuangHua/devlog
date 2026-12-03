// v6 标准：createBrowserRouter 定义路由表， Navigate是组件（不渲染DOM,执行跳转）
import { createBrowserRouter, Navigate } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import EntryListPage from './pages/EntryListPage'
import EntryDetailPage from './pages/EntryDetailPage'
import EntryCreatePage from './pages/EntryCreatePage'
import EntryEditPage from './pages/EntryEditPage'
import NotFoundPage from './pages/NotFoundPage'

export const router = createBrowserRouter([
    // ✅ 登录页：独立顶级路由
    { path: '/login', element: <LoginPage /> },
    // ✅ 内部页面：统一套 MainLayout
    {
        path: '/',
        element: <MainLayout />,
        children: [
            { index: true, element: <Navigate to="/entries" replace /> },
            {
                path: 'entries', // 注意：父级是 '/'，这里写相对路径即可
                element: <ProtectedRoute />,
                children: [
                    { index: true, element: <EntryListPage /> },
                    { path: 'new', element: <EntryCreatePage /> },
                    { path: ':id', element: <EntryDetailPage /> }, 
                    { path: ':id/edit', element: <EntryEditPage /> }, 
                ],
            },
        ]
    },
    { path: '*', element: <NotFoundPage /> },
])