import { getServerUrl } from "../config"

export class ApiError extends Error {
    constructor(public status: number, public body: string) {
        super(`Richiesta fallita: ${status}`)
    }
}

export const orvalFetch = async <T>(
    url: string,
    options: RequestInit
): Promise<T> => {
    const base = await getServerUrl()
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000)

    try {
        console.log(
            "aaa",
            base, url,options
        );
        
        const res = await fetch(`${base}${url}`, { //URL already added
            ...options,
            signal: controller.signal,
        })
        if (!res.ok) throw new ApiError(res.status, await res.text())
        return (await res.json()) as T
    } finally {
        clearTimeout(timeout)
    }
}