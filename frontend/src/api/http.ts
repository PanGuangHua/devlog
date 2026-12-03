import axios from 'axios'

export const TOKEN_KEY = "access_token"

export const http = axios.create({
    baseURL: '/api',        // 开发时由 Vite proxy 转发到 8000
    timeout: 10000,
})

// 请求拦截器：每个请求自动带 token
http.interceptors.request.use((config) => {
    const token = localStorage.getItem(TOKEN_KEY)
    if(token){
        config.headers.Authorization =  `Bearer ${token}`
    }
    return config
})

// 响应拦截器：401 清 token 并跳登录
http.interceptors.response.use(
    (res) => {
        const body = res.data
        // 后端错误结构带 code，成功结构是裸数据
        if (body && typeof body === 'object' && 'code' in body) {
            if (body.code !== 0) return Promise.reject(new Error(body.message))
            return body.data
        }
        return body
    }, 
    (err) => {
        if (err.response?.status === 401) {
            localStorage.removeItem(TOKEN_KEY)
            if (!location.pathname.startsWith('/login')) {
                location.href = '/login'
            }
        }
        return Promise.reject(err)
    }
)
