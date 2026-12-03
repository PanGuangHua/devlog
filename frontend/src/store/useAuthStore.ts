import { create } from "zustand"
import { persist } from "zustand/middleware"
import { TOKEN_KEY } from "../api/http"
import { login } from "../api/auth"

interface AuthState {
    isLogin: boolean
    username: string
    login: (username: string, password: string) => Promise<boolean>
    logout: () => void
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            isLogin: false,
            username: '',
            login: async (username, password) => {
                // JWT 验证，返回token 后存到本地缓存中
                try{
                    const { access_token } = await login(username, password)
                    if(access_token && access_token.length > 0){
                        localStorage.setItem(TOKEN_KEY, access_token)
                        set({isLogin: true,  username })
                        return true
                    }
                    return false
                }catch{
                    console.log(`日志记录：${username} 401 鉴权失败`)
                    alert("用户名或密码错误")
                    return false
                }
            },
            logout: () => {
                localStorage.removeItem(TOKEN_KEY)
                set({isLogin: false, username: ''})
            }   
        }),
        {name : "task-app-auth"}  // 刷新页面登录态不丢
    )
)