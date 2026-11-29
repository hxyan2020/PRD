/**
 * Vercel serverless OpenAI-compatible chat proxy.
 * Set OPENAI_API_KEY (and optionally OPENAI_MODEL) in the Vercel project.
 */

const DEFAULT_MODEL = 'gpt-4o-mini'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const key = process.env.OPENAI_API_KEY || process.env.OPENAI_AI_KEY
  if (!key) {
    res.status(503).json({ error: 'OPENAI_API_KEY is not configured on this deployment' })
    return
  }

  let body = req.body
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      res.status(400).json({ error: 'Invalid JSON body' })
      return
    }
  }

  const messages = body?.messages
  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: 'messages array required' })
    return
  }

  const model = body?.model || process.env.OPENAI_MODEL || DEFAULT_MODEL

  try {
    const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: typeof body?.temperature === 'number' ? body.temperature : 0.7,
        stream: false,
      }),
    })

    const data = await upstream.json()
    if (!upstream.ok) {
      res.status(upstream.status).json({
        error: data?.error?.message || data?.error || `OpenAI error ${upstream.status}`,
      })
      return
    }

    res.status(200).json(data)
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Upstream LLM request failed',
    })
  }
}
