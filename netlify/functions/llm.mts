// Production counterpart of the Vite dev proxy in vite.config.ts: keeps the API key server-side.
import { LLM_MODEL } from '../../src/composables/llm-model'

const MAX_TOKENS = 4096
const MAX_BODY_BYTES = 32_000

export default async (req: Request): Promise<Response> => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } })
  }

  const endpoint = process.env.OPENAI_ENDPOINT
  const apiKey = process.env.OPENAI_API_KEY
  if (!endpoint || !apiKey) {
    // 404 makes the client show its "LLM proxy not configured" hint.
    return new Response('OPENAI_ENDPOINT / OPENAI_API_KEY not set', { status: 404 })
  }

  const raw = await req.text()
  if (raw.length > MAX_BODY_BYTES) {
    return new Response('Request too large', { status: 413 })
  }

  let body: Record<string, unknown>
  try {
    body = JSON.parse(raw)
  } catch {
    return new Response('Invalid JSON', { status: 400 })
  }

  // Only allow the app's own model and cap output, so a leaked URL can't run arbitrary jobs.
  if (body.model !== LLM_MODEL) {
    return new Response('Model not allowed', { status: 400 })
  }
  body.max_tokens = Math.min(Number(body.max_tokens) || MAX_TOKENS, MAX_TOKENS)
  body.stream = false

  const base = endpoint.replace(/\/+$/, '').replace(/\/chat\/completions$/, '')
  const upstream = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify(body),
  })

  return new Response(upstream.body, {
    status: upstream.status,
    headers: { 'Content-Type': upstream.headers.get('Content-Type') ?? 'application/json' },
  })
}

export const config = { path: '/api/llm/chat/completions' }
