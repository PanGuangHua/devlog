import { describe, it, expect, vi, beforeEach } from 'vitest'
import { login } from '../api/auth'
import { useAuthStore } from './useAuthStore'

vi.mock('../api/auth', () => ({
  login: vi.fn(),
  register: vi.fn(),
}))

beforeEach(() => {
  localStorage.clear()
  useAuthStore.setState({ isLogin: false, username: '' })
  vi.mocked(login).mockReset()
})

describe('useAuthStore', () => {
  it('login 成功：存 token、置登录态、返回 true', async () => {
    vi.mocked(login).mockResolvedValue({ access_token: 'tok-123', token_type: 'bearer' })

    const ok = await useAuthStore.getState().login('alice', 'pass12345')

    expect(ok).toBe(true)
    expect(localStorage.getItem('access_token')).toBe('tok-123')
    expect(useAuthStore.getState().isLogin).toBe(true)
    expect(useAuthStore.getState().username).toBe('alice')
  })

  it('login 抛错：提示用户、保持未登录、返回 false', async () => {
    vi.mocked(login).mockRejectedValue(new Error('401'))
    const alertMock = vi.fn()
    vi.stubGlobal('alert', alertMock)

    const ok = await useAuthStore.getState().login('alice', 'wrong')

    expect(ok).toBe(false)
    expect(alertMock).toHaveBeenCalledWith('用户名或密码错误')
    expect(useAuthStore.getState().isLogin).toBe(false)
    expect(localStorage.getItem('access_token')).toBeNull()
  })

  it('logout：清 token、清登录态', async () => {
    vi.mocked(login).mockResolvedValue({ access_token: 'tok-123', token_type: 'bearer' })
    await useAuthStore.getState().login('alice', 'pass12345')

    useAuthStore.getState().logout()

    expect(localStorage.getItem('access_token')).toBeNull()
    expect(useAuthStore.getState().isLogin).toBe(false)
    expect(useAuthStore.getState().username).toBe('')
  })
})