import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      // 把 /api 开头的请求转发到后端 8000
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        // 如果后端本身没有 /api 前缀，就打开下面这行重写
        // rewrite: (path) => path.replace(/^\/api/, ''),
      }
    }
  }
})
