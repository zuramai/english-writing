import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const endpoint = env.OPENAI_ENDPOINT
  const apiKey = env.OPENAI_API_KEY

  let proxy
  if (endpoint && apiKey) {
    const target = endpoint.replace(/\/+$/, '').replace(/\/chat\/completions$/, '')
    proxy = {
      '/api/llm': {
        target,
        changeOrigin: true,
        rewrite: (p: string) => p.replace(/^\/api\/llm/, ''),
        headers: { Authorization: `Bearer ${apiKey}` },
      },
    }
  } else {
    console.warn(
      '[llm-proxy] OPENAI_ENDPOINT / OPENAI_API_KEY not set in .env; LLM calls will fail',
    )
  }

  return {
    plugins: [vue(), vueDevTools(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: proxy ? { proxy } : undefined,
  }
})
