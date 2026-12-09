import '@testing-library/jest-dom/vitest'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import { login } from '../api/auth'
import { useAuthStore } from '../store/useAuthStore'
import LoginPage from './LoginPage'

// 把网络层换成假函数：store 内部会调 api/auth.login，mock 这一层就够了
vi.mock('../api/auth', () => ({
  login: vi.fn(),
  register: vi.fn(),
}))

function LocationProbe() {
  const loc = useLocation()
  return <div data-testid="loc">{loc.pathname}</div>
}

// from 模拟 ProtectedRoute 未登录时塞进 location.state 的「原本想去的页面」。
// 真实 LoginPage 登录成功后跳的是 from ?? '/'，不是写死的某个地址。
function renderLoginPage(from = '/entries') {
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/login', state: { from } }]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<div>首页占位页</div>} />
        <Route path="/entries" element={<div>开发日志列表页</div>} />
      </Routes>
      <LocationProbe />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  useAuthStore.setState({ isLogin: false, username: '' })
  vi.mocked(login).mockReset()
})

describe('LoginPage', () => {
  it('渲染标题、两个输入框和登录按钮', () => {
    renderLoginPage()
    expect(screen.getByRole('heading', { name: '登录控制台' })).toBeInTheDocument()
    expect(screen.getByPlaceholderText('用户名')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('密码')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '登录' })).toBeInTheDocument()
  })

  it('空表单提交只显示校验错误，不发登录请求', async () => {
    const user = userEvent.setup()
    renderLoginPage()

    await user.click(screen.getByRole('button', { name: '登录' }))

    expect(await screen.findByText('用户名必填')).toBeInTheDocument()
    expect(screen.getByText('密码必填')).toBeInTheDocument()
    expect(login).not.toHaveBeenCalled()
  })

  it('输入合法后登录成功：写入 token 并跳回来源页 /entries', async () => {
    const user = userEvent.setup()
    vi.mocked(login).mockResolvedValue({ access_token: 'fake-token', token_type: 'bearer' })
    renderLoginPage('/entries')

    await user.type(screen.getByPlaceholderText('用户名'), 'alice')
    await user.type(screen.getByPlaceholderText('密码'), 'pass12345')
    await user.click(screen.getByRole('button', { name: '登录' }))

    expect(await screen.findByText('开发日志列表页')).toBeInTheDocument()
    expect(screen.getByTestId('loc')).toHaveTextContent('/entries')
    expect(login).toHaveBeenCalledWith('alice', 'pass12345')
    expect(localStorage.getItem('access_token')).toBe('fake-token')
    expect(useAuthStore.getState().isLogin).toBe(true)
  })

  it('后端返回 401 时提示错误、留在登录页、不写入 token', async () => {
    const user = userEvent.setup()
    vi.mocked(login).mockRejectedValue(new Error('401 Unauthorized'))
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
    renderLoginPage()

    await user.type(screen.getByPlaceholderText('用户名'), 'alice')
    await user.type(screen.getByPlaceholderText('密码'), 'pass12345')
    await user.click(screen.getByRole('button', { name: '登录' }))

    await waitFor(() => expect(alertSpy).toHaveBeenCalledWith('用户名或密码错误'))
    expect(screen.getByTestId('loc')).toHaveTextContent('/login')
    expect(useAuthStore.getState().isLogin).toBe(false)
    expect(localStorage.getItem('access_token')).toBeNull()
  })
})