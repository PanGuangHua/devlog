// 路由守卫：本质是个条件渲染组件
import { Outlet, Navigate, useLocation } from "react-router-dom"
import { useAuthStore } from "../store/useAuthStore"
function ProtectedRoute(){
    // 订阅：登录成功后自动放行，无需刷新
    const isLogin = useAuthStore(state => state.isLogin)
    const location = useLocation()

    if(!isLogin){
        // 未登录：重定向到 /login，state 里带上「我本来想去哪」，登录后跳回去
        return <Navigate to='/login' replace state={{ from: location.pathname }} />
    }
    return <Outlet /> // 已登录：渲染子路由
}

export default ProtectedRoute