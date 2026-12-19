import React, { createContext, useContext, useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'

import { User } from '../types'
import { loadAuth } from '../api/authStore'
import { loadServerUrl } from '../config'

interface WalletterCtx {
  User: User | null
  setUser: (u: User | null) => Promise<void>
  EnvSelected: number
  setEnvSelected: (e: number) => Promise<void>

}

export const MyContext = createContext<WalletterCtx | null>(null)

export const useWalletter = () => {
  const ctx = useContext(MyContext)
  if (!ctx) throw new Error('useWalletter out of MyProvider?')
  return ctx
}

export function WalletterProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [env, setEnv] = useState<number>(null);

  // restore sessione
  useEffect(() => {
    Promise.all([loadAuth(), loadServerUrl(), AsyncStorage.getItem('User')]).then(([, , stored]) => {
      if (stored) setUser(JSON.parse(stored) as User)
    }).catch(console.log)
  }, [])

  const handleSetUser = async (u: User | null) => {
    setUser(u)
    if (u) await AsyncStorage.setItem('User', JSON.stringify(u)).catch(console.log)
    else await AsyncStorage.removeItem('User').catch(console.log)
  }

  const handleSetEnv = async (e: number) => {
    setEnv(e)
    if (e) await AsyncStorage.setItem("Env", e.toString()).catch(console.log)
    else await AsyncStorage.removeItem("Env").catch(console.log)

  }

  return (
    <MyContext.Provider value={{
      User: user, setUser: handleSetUser,
      EnvSelected: env,
      setEnvSelected: handleSetEnv,
    }}>
      {children}
    </MyContext.Provider>
  )
}