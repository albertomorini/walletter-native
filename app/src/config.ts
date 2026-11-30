// app/src/config.ts
import AsyncStorage from '@react-native-async-storage/async-storage'

const DEFAULT_SERVER_URL = 'http://10.0.0.3:1999'
const STORAGE_KEY = 'ServerUrl'

let serverUrl = DEFAULT_SERVER_URL

export async function loadServerUrl() {
    const saved = await AsyncStorage.getItem(STORAGE_KEY)
    if (saved) serverUrl = saved
}

export function getServerUrl() {
    return serverUrl
}

export async function setServerUrl(url: string) {
    serverUrl = url.replace(/\/+$/, '') // strip trailing slash
    await AsyncStorage.setItem(STORAGE_KEY, serverUrl)
}