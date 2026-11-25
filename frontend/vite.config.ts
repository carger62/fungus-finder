import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { execSync } from 'node:child_process'
import path from 'node:path'
import { defineConfig } from 'vite'

// Latest tag (+ commits since, short hash), or the short hash while there is no tag.
// Read once per dev-server start / build. Docker builds pass APP_VERSION instead,
// since .git isn't in their build context
const gitVersion = (): string => {
  if (process.env.APP_VERSION) {
    return process.env.APP_VERSION
  }
  try {
    return execSync('git describe --tags --always --dirty', {
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim()
  } catch {
    return 'dev'
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __APP_VERSION__: JSON.stringify(gitVersion()),
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
