import { SERVER_URL } from '../config'

/**
 * POST JSON to the Walletter API. When `token` is given it is sent as
 * `Authorization: Bearer <token>` (JWT auth).
 */
export async function doRequest(api: string, body: object, token?: string | null): Promise<Response> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`
  return fetch(`${SERVER_URL}/${api}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body ?? {}),
  })
}

export const bodyUser = (Email: string, Password: string) => ({ Email, Password })
