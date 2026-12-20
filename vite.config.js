import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command, mode }) => {
  if (command === 'build' && !loadEnv(mode, process.cwd(), 'VITE_').VITE_API_URL) {
    throw new Error('VITE_API_URL wajib diatur saat build production')
  }
  return {
    plugins: [react()],
    server: {
      port: 5173
    },
    test: {
      include: ['src/**/*.test.{js,jsx,ts,tsx}']
    }
  }
})
