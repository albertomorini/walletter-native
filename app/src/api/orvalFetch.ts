import { getServerUrl } from "../config"
import { ensureAuthLoaded, getToken, refreshSession } from "./authStore"
import { ApiError } from "./client"

// customFetch (orvalFetch)
let refreshInFlight: Promise<boolean> | null = null

// orvalFetch, first lines:
export const orvalFetch = async <T>(url: string, options: RequestInit): Promise<T> => {
    const base = await getServerUrl()
    await ensureAuthLoaded()
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000)

    const headers = new Headers(options.headers)
    const token = getToken()
    if (token && !headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${token}`)
    }

    try {
        console.log('URL:', url)
        console.log('Token nel fetch:', token)
        console.log('Headers finali:', JSON.stringify(Object.fromEntries(headers.entries())))
        let res = await fetch(`${base}${url}`, { ...options, headers, signal: controller.signal })

        // 401 con token presente → prova la refresh UNA volta sola
        if (res.status === 401 && token && !headers.has('X-Retried')) {
            headers.set('X-Retried', '1')                       // il body va mandato di nuovo!
            refreshInFlight ??= refreshSession().finally(() => { refreshInFlight = null })
            const ok = await refreshInFlight
            if (ok) {
                const freshToken = getToken()
                if (freshToken) headers.set('Authorization', `Bearer ${freshToken}`)
                res = await fetch(`${base}${url}`, { ...options, headers, signal: controller.signal })
            }
        }

        if (!res.ok) throw new ApiError(res.status, await res.text())
        const data = res.status === 204 ? undefined : await res.json()
        return { data, status: res.status, headers: res.headers , ok : res.ok} as T
    } finally {
        clearTimeout(timeout)
    }
}