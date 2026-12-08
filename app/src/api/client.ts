import { getServerUrl } from '../config'

// ---- singolo punto per le API ----

export class ApiError extends Error {
  constructor(public status: number, public body: string) {
    super(`Richiesta fallita: ${status}`)
  }
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export async function doRequest(
  api: string,
  body?: object,
  opts: { method?: HttpMethod; token?: string | null } = {}
): Promise<Response> {
  const { method = 'POST', token } = opts
  const base = await getServerUrl()
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)

  try {
    const res = await fetch(`${base}/${api.replace(/^\/+/, '')}`, {
      method,
      headers,
      body: method === 'GET' || body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    })
    if (!res.ok) throw new ApiError(res.status, await res.text())
    return res
  } finally {
    clearTimeout(timeout)
  }
}