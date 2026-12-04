import axios, { type AxiosRequestConfig, type AxiosResponse } from 'axios'

export const TOKEN_KEY = "access_token"

/** 后端统一错误结构 */
interface ApiErrorBody {
  code: number
  message: string,
  data: null,
}

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',  // 生产用绝对地址，开发回落 proxy
  timeout: 10000,
})

// ── 请求拦截器：自动携带 token ──
instance.interceptors.request.use(config => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ── 响应拦截器：拆包 + 业务code处理
instance.interceptors.response.use(
  (res: AxiosResponse) => {
    const body = res.data
    // 若后端是全 200 模式下，body 必然是 { code, message?, data? } 结构
    if (body && typeof body === 'object' && 'code' in body) {
        // if (body.code !== 0) {
        //     return Promise.reject(new Error(body.message ?? '请求失败'))
        // }
        // return body.data
        const errBody = body as ApiErrorBody
        if (errBody.code !== 0) {
            return Promise.reject(new Error(errBody.message))
        }
        return errBody.data ?? body // 带 code:0 的包装成功态
    }
    return body // 裸数据
  },
  err => {
    // 只剩网络层错误：超时、断网、CORS、401
    if (err.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY)
      // 避免在登录页自身触发跳转死循环
      if (!location.pathname.startsWith('/login')) location.href = '/login'
    }
    return Promise.reject(err)
  },
)

/**
 * 类型安全的请求封装。
 * 因为响应拦截器已经拆掉了 AxiosResponse 外壳，直接返回裸 data，
 * 这里的泛型 T 直接就是业务层拿到的真实类型。
 */
function request<T>(config: AxiosRequestConfig): Promise<T> {
  return instance.request(config) as Promise<T>
}

export const http = {
  get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return request<T>({ ...config, url, method: 'GET' })
  },
  post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return request<T>({ ...config, url, method: 'POST', data })
  },
  put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return request<T>({ ...config, url, method: 'PUT', data })
  },
  patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return request<T>({ ...config, url, method: 'PATCH', data })
  },
  delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return request<T>({ ...config, url, method: 'DELETE' })
  },
}