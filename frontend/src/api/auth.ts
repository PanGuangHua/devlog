import { http } from './http'

export interface LoginResult {
  access_token: string
  token_type: string
}

export async function login(username: string, password: string): Promise<LoginResult>{
    // 后端是 OAuth2 表单，必须用 x-www-form-urlencoded
    const body = new URLSearchParams({ username, password})
    return http.post("/auth/login", body, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded'}
    })
}

export async function register(username: string, password: string): Promise<{ id: number; email: string }> {
  return http.post('/auth/register', { email: username, password })
}