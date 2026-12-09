// frontend/vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // [已移除] hmr 和 proxy 配置块已被删除。
    // hmr (热更新) 的 WebSocket 连接问题通常需要由您的穿透工具(frpc)来正确处理，
    // 而 proxy 代理功能也完全由 frpc 和您本地的 Nginx/OpenResty 负责。
    
    // [保留] 这两项配置是正确的，确保Vite服务可以被局域网和公网域名访问。
    host: '0.0.0.0', // 允许外部访问
    allowedHosts: ['localhost', '127.0.0.1', 'your-domain.example'] // 添加你的自定义域名
  }
})