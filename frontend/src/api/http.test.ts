import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest'
import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'
import { http as client, TOKEN_KEY } from './http'

const server = setupServer(
  http.get('*/api/ping', ({ request }) => {
    return HttpResponse.json({
      code: 0,
      data: { pong: true, auth: request.headers.get('Authorization') ?? '' },
    })
  }),
)

beforeAll(() => server.listen())
afterEach(() => {
  server.resetHandlers()
  localStorage.clear()
})
afterAll(() => server.close())

describe('http 拦截器', () => {
  it('请求自动带 Bearer token，响应剥掉信封返回 data', async () => {
    localStorage.setItem(TOKEN_KEY, 'tok-abc')

    const data = await client.get('/ping')

    expect(data).toEqual({ pong: true, auth: 'Bearer tok-abc' })
  })

  it('业务错误码不为 0 时抛 Error，消息取 message 字段', async () => {
    server.use(
      http.get('*/api/ping', () => HttpResponse.json({ code: 4001, message: '参数不合法' })),
    )

    await expect(client.get('/ping')).rejects.toThrow('参数不合法')
  })
})