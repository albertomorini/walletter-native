import AsyncStorage from '@react-native-async-storage/async-storage'

const STORAGE_KEY = 'ServerUrl'

// Default = backend diretto: host:porta pubblicata del backend nel compose
const DEFAULT_SERVER_URL = process.env.EXPO_PUBLIC_SERVER_URL || 'http://10.0.0.3:19223'

let serverUrl: string | null = null
let loadPromise: Promise<void> | null = null

function normalizeUrl(url: string): string | null {
    const trimmed = url.trim().replace(/\/+$/, '')
    if (!/^https?:\/\/[\w.-]+(:\d+)?(\/[\w\-./]*)?$/.test(trimmed)) return null
    return trimmed
}

export async function loadServerUrl(): Promise<void> {
    if (!loadPromise) {
        loadPromise = (async () => {
            const saved = await AsyncStorage.getItem(STORAGE_KEY)
            serverUrl = normalizeUrl(saved ?? '') ?? DEFAULT_SERVER_URL
        })()
    }
    return loadPromise
}

export async function getServerUrl(): Promise<string> {
    await loadServerUrl()
    return serverUrl!
}

export async function setServerUrl(url: string): Promise<void> {
    const normalized = normalizeUrl(url)
    if (!normalized) throw new Error('URL del server non valido')
    serverUrl = normalized
    await AsyncStorage.setItem(STORAGE_KEY, normalized)
}

export async function getApiUrl(path: string): Promise<string> {
    const base = await getServerUrl()
    const p = path.startsWith('/') ? path : `/${path}`
    return `${base}${p}`
}