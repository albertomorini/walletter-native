import { getApiUrl, getServerUrl } from "../config"
import { ensureAuthLoaded, getRefreshToken, getToken, isTokenExpired, refreshSession } from "./authStore"
import { ApiError } from "./client"

// customFetch (orvalFetch)
let refreshInFlight: Promise<boolean> | null = null

// single-flight: richieste concorrenti condividono lo stesso refresh
function tryRefresh(): Promise<boolean> {
    refreshInFlight ??= refreshSession().finally(() => { refreshInFlight = null })
    return refreshInFlight
}

// orvalFetch, first lines:
export const orvalFetch = async <T>(url: string, options: RequestInit): Promise<T> => {
    const fullUrl = await getApiUrl(url)   // es. http://localhost:33211/api/auth
    await ensureAuthLoaded()

    // access token già scaduto → refresh PRIMA della richiesta, così evitiamo il 401
    if (isTokenExpired() && getRefreshToken()) {
        console.log('[auth] access token scaduto, refresh preventivo prima di', url)
        await tryRefresh()
    }

    const headers = new Headers(options.headers)
    const token = getToken()
    if (token && !headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${token}`)
    }

    // ogni tentativo ha il suo timeout: il retry non eredita il controller del primo
    const doFetch = async (): Promise<Response> => {
        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), 15000)
        try {
            return await fetch(fullUrl, { ...options, headers, signal: controller.signal })
        } finally {
            clearTimeout(timeout)
        }
    }

    let res = await doFetch()

    if (res.status === 401) {
        const hasRefresh = getRefreshToken()
        console.log('[auth] 401 su', url, '| refreshToken presente:', hasRefresh)
        if (hasRefresh) {
            const ok = await tryRefresh()
            console.log('[auth] refresh ok:', ok, '| nuovo token presente:', !!getToken())
            if (ok) {
                const freshToken = getToken()
                if (freshToken) headers.set('Authorization', `Bearer ${freshToken}`)
                res = await doFetch()   // il body è una stringa JSON, si può reinviare
                console.log('[auth] retry su', url, '-> status', res.status)
            }
        }
    }

    //if error return to the caller function
    // // if (!res.ok) throw new ApiError(res.status, await res.text())
    const data = res.status === 204 ? undefined : await res.json()
    return { data, status: res.status, headers: res.headers, ok: res.ok } as T
}
