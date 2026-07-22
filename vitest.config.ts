// Vitest 测试专用配置
// 继承 vite.config.ts，加上测试环境配置
// 拆开避免 tsc -b 时检查 vitest 类型导致报错

import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/test-setup.ts'],
  },
})
