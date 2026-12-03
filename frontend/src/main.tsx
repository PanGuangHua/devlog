import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// 用 RouterProvider 挂载路由v6
import { RouterProvider } from "react-router-dom"
import { router } from "./router"
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={ router } />
  </StrictMode>,
)
