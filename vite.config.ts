import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // 防止 Tauri 打开时 Vite 端口被占用
  server: {
    strictPort: true,
    // 排除 Rust 构建目录，避免文件监控冲突
    watch: {
      ignored: ['**/src-tauri/**', '**/target/**'],
    },
  },
})
