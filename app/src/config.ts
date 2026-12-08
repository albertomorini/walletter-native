// app/src/config.ts
import AsyncStorage from '@react-native-async-storage/async-storage'

const DEFAULT_SERVER_URL = 'http://10.0.0.3:12349'
const STORAGE_KEY = 'ServerUrl'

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
