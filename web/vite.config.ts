import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig(({ mode }) => {
  const { API_PROXY_TARGET } = loadEnv(mode, import.meta.dirname, 'API_')

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    // Solo desarrollo: evita el bloqueo CORS al usar un backend remoto (staging).
    server: API_PROXY_TARGET
      ? { proxy: { '/api': { target: API_PROXY_TARGET, changeOrigin: true } } }
      : undefined,
  }
})
