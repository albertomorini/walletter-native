// src/api/authStore.ts
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getServerUrl } from '../config'

const AUTH_KEY = 'auth'

export interface AuthSession {
    token: string
    refreshToken: string
    tokenExpiresIn: number      // secondi, dall'ultima auth
    refreshExpiresIn: number
    createdAt: string           // ISO, per calcolare quando scade
}

let session: AuthSession | null = null

export async function loadAuth() {
    const stored = await AsyncStorage.getItem(AUTH_KEY)
    if (stored) session = JSON.parse(stored) as AuthSession
}

export function getAuth(): AuthSession | null {
    return session
}

export function getToken(): string | null {
    return session?.token ?? null
}

export function getRefreshToken(): string | null {
    return session?.refreshToken ?? null
}

export function isTokenExpired(): boolean {
    if (!session) return true
    const expiresAt = new Date(session.createdAt).getTime() + session.tokenExpiresIn * 1000
    return Date.now() >= expiresAt - 30_000   // margine di 30s
}

export function isRefreshExpired(): boolean {
    if (!session) return true
    const expiresAt = new Date(session.createdAt).getTime() + session.refreshExpiresIn * 1000
    return Date.now() >= expiresAt
}

export async function setAuth(s: AuthSession | null) {
    console.log("ss",s);
    
    session = s
    if (s) await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(s))
    else await AsyncStorage.removeItem(AUTH_KEY)
}

export async function clearAuth() {
    await setAuth(null)
}

export async function refreshSession(): Promise<boolean> {
    const session = getAuth()
    if (!session?.refreshToken) return false

    try {
        const res = await fetch(`${await getServerUrl()}/refresh_auth_token`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken: session.refreshToken }),
            // attenzione: NON usare orvalFetch qui, altrimenti loop
        })
        if (!res.ok) {
            await clearAuth()
            return false
        }
        const fresh = await res.json() as AuthSession
        await setAuth(fresh)
        return true
    } catch {
        return false
    }
}

let loaded: Promise<void> | null = null
export function ensureAuthLoaded(): Promise<void> {
    loaded ??= loadAuth()
    return loaded
}