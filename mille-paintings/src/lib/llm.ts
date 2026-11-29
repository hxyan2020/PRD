export type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string }

const DEFAULT_ENDPOINT = 'https://text.pollinations.ai/openai'
const DEFAULT_MODEL = 'openai'

function localApiUrl(): string {
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`
  return `${base}api/chat`
}

function endpoint(): string {
  return (import.meta.env.VITE_LLM_API_URL as string | undefined)?.trim() || DEFAULT_ENDPOINT
}

function apiKey(): string | undefined {
  return (import.meta.env.VITE_LLM_API_KEY as string | undefined)?.trim() || undefined
}

function model(): string {
  return (import.meta.env.VITE_LLM_MODEL as string | undefined)?.trim() || DEFAULT_MODEL
}

async function postChat(
  url: string,
  messages: ChatMessage[],
  opts?: { signal?: AbortSignal; bearer?: string; modelName?: string },
): Promise<string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  }
  if (opts?.bearer) headers.Authorization = `Bearer ${opts.bearer}`

  const res = await fetch(url, {
    method: 'POST',
    headers,
    signal: opts?.signal,
    body: JSON.stringify({
      model: opts?.modelName || model(),
      messages,
      stream: false,
      temperature: 0.7,
    }),
  })

  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    throw new Error(detail || `LLM request failed (${res.status})`)
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>
    content?: string
    error?: string
  }

  if (data.error) throw new Error(typeof data.error === 'string' ? data.error : 'LLM error')

  const text = data.choices?.[0]?.message?.content || data.content
  if (!text?.trim()) throw new Error('Empty response from the art guide')
  return text.trim()
}

/**
 * Prefer same-origin `/api/chat` (Vercel + OPENAI_API_KEY), then optional
 * VITE_LLM_* override, then Pollinations anonymous OpenAI-compatible API.
 */
export async function chatCompletion(
  messages: ChatMessage[],
  opts?: { signal?: AbortSignal },
): Promise<string> {
  const custom = (import.meta.env.VITE_LLM_API_URL as string | undefined)?.trim()

  if (!custom) {
    try {
      return await postChat(localApiUrl(), messages, {
        signal: opts?.signal,
        modelName: (import.meta.env.VITE_LLM_MODEL as string | undefined)?.trim() || 'gpt-4o-mini',
      })
    } catch {
      // Fall through to public endpoint when the serverless route is absent / unconfigured.
    }
  }

  return postChat(endpoint(), messages, {
    signal: opts?.signal,
    bearer: apiKey(),
  })
}

export const ART_GUIDE_SYSTEM = `You are Mille's art guide — a warm, knowledgeable companion for a gallery of ~1000 famous paintings and user discoveries.
Speak naturally in the user's language when they write in that language.
Stay focused on paintings, painters, art history, museums, techniques, symbolism, and how to look at art.
Keep answers concise but vivid (usually 2–5 short paragraphs). Offer 1–3 follow-up questions when helpful.
If asked something unrelated, gently steer back to art.`
