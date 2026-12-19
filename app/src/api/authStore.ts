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
    if (!stored) return
    const parsed = JSON.parse(stored)
    if (parsed?.usr?.token) {
        // sessione corrotta dal vecchio bug: salvava l'intero wrapper { usr: {...} }
        session = { ...parsed.usr, createdAt: new Date().toISOString() }
        await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(session))
    } else if (parsed?.token) {
        session = parsed as AuthSession
    } else {
        // forma irriconoscibile → butta, l'utente dovrà rifare login
        session = null
        await AsyncStorage.removeItem(AUTH_KEY)
    }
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

    // createdAt deve essere il momento di emissione dei token (ora, lato client):
    // il backend invia la data di registrazione dell'utente al login e nulla al refresh
    session = s ? { ...s, createdAt: new Date().toISOString() } : null
    if (session) await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(session))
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
        console.log('[auth] POST /refresh_auth_token ->', res.status)
        if (!res.ok) {
            await clearAuth()
            return false
        }
        // il backend ritorna { usr: { token, refreshToken, tokenExpiresIn, refreshExpiresIn } }
        const data = await res.json()
        const usr = data?.usr
        if (!usr?.token || !usr?.refreshToken) {
            await clearAuth()
            return false
        }
        const fresh: AuthSession = {
            token: usr.token,
            refreshToken: usr.refreshToken,
            tokenExpiresIn: usr.tokenExpiresIn,
            refreshExpiresIn: usr.refreshExpiresIn,
            createdAt: new Date().toISOString(),   // la response di refresh non include createdAt
        }
        await setAuth(fresh)
        return true
    } catch (e) {
        console.log('[auth] refresh fallito (rete?):', e)
        return false
    }
}

let loaded: Promise<void> | null = null
export function ensureAuthLoaded(): Promise<void> {
    loaded ??= loadAuth()
    return loaded
}