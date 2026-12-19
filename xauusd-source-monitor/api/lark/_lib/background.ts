/**
 * Detached Lark work that used to run via Vercel waitUntil.
 * The HTTP handler returns first; shutdown waits for these promises.
 */

const inflight = new Set<Promise<void>>()

export function defer(work: Promise<unknown>): void {
  const tracked = Promise.resolve(work)
    .then(() => undefined)
    .catch((err) => {
      console.error(
        JSON.stringify({
          level: 'error',
          time: new Date().toISOString(),
          message: 'background task failed',
          error: err instanceof Error ? err.message : String(err),
        }),
      )
    })
    .finally(() => {
      inflight.delete(tracked)
    })
  inflight.add(tracked)
}

export function backgroundInflight(): number {
  return inflight.size
}

/** Wait until detached work finishes, or until timeoutMs elapses. */
export async function drainBackground(timeoutMs: number): Promise<void> {
  const deadline = Date.now() + Math.max(0, timeoutMs)
  while (inflight.size > 0 && Date.now() < deadline) {
    const remaining = deadline - Date.now()
    await Promise.race([
      Promise.allSettled([...inflight]),
      new Promise((resolve) => setTimeout(resolve, remaining)),
    ])
  }
}
