export type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string }

const DEFAULT_ENDPOINT = 'https://text.pollinations.ai/openai'
const DEFAULT_MODEL = 'openai'

function endpoint(): string {
  return (import.meta.env.VITE_LLM_API_URL as string | undefined)?.trim() || DEFAULT_ENDPOINT
}

function apiKey(): string | undefined {
  return (import.meta.env.VITE_LLM_API_KEY as string | undefined)?.trim() || undefined
}

function model(): string {
  return (import.meta.env.VITE_LLM_MODEL as string | undefined)?.trim() || DEFAULT_MODEL
}

/** OpenAI-compatible chat completion against Pollinations (default) or a custom endpoint. */
export async function chatCompletion(
  messages: ChatMessage[],
  opts?: { signal?: AbortSignal },
): Promise<string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  }
  const key = apiKey()
  if (key) headers.Authorization = `Bearer ${key}`

  const res = await fetch(endpoint(), {
    method: 'POST',
    headers,
    signal: opts?.signal,
    body: JSON.stringify({
      model: model(),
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

  if (data.error) throw new Error(data.error)

  const text = data.choices?.[0]?.message?.content || data.content
  if (!text?.trim()) throw new Error('Empty response from the art guide')
  return text.trim()
}

export const ART_GUIDE_SYSTEM = `You are Mille's art guide — a warm, knowledgeable companion for a gallery of ~1000 famous paintings and user discoveries.
Speak naturally in the user's language when they write in that language.
Stay focused on paintings, painters, art history, museums, techniques, symbolism, and how to look at art.
Keep answers concise but vivid (usually 2–5 short paragraphs). Offer 1–3 follow-up questions when helpful.
If asked something unrelated, gently steer back to art.`
