import '@testing-library/jest-dom/vitest'
import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore'
import ProtectedRoute from './ProtectedRoute'

function LocationProbe() {
  const loc = useLocation()
  const from = (loc.state as { from?: string } | null)?.from ?? ''
  return (
    <>
      <div data-testid="loc">{loc.pathname}</div>
      <div data-testid="from">{from}</div>
    </>
  )
}

function renderGuard(entry: string) {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <LocationProbe />
      <Routes>
        <Route path="/login" element={<div>登录页</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/entries" element={<div>受保护的日志列表</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  localStorage.clear()
  useAuthStore.setState({ isLogin: false, username: '' })
})

describe('ProtectedRoute', () => {
  it('未登录访问 /entries → 重定向到 /login，并记住 from', () => {
    renderGuard('/entries')
    expect(screen.getByText('登录页')).toBeInTheDocument()
    expect(screen.queryByText('受保护的日志列表')).not.toBeInTheDocument()
    expect(screen.getByTestId('loc')).toHaveTextContent('/login')
    expect(screen.getByTestId('from')).toHaveTextContent('/entries')
  })

  it('已登录访问 /entries → 渲染子路由内容', () => {
    useAuthStore.setState({ isLogin: true, username: 'alice' })
    renderGuard('/entries')
    expect(screen.getByText('受保护的日志列表')).toBeInTheDocument()
    expect(screen.getByTestId('loc')).toHaveTextContent('/entries')
  })
})