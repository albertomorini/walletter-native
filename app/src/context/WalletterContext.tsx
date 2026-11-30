import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'

import { doRequest } from '../api/client'
import { Transaction, User } from '../types'

interface WalletterCtx {
  User: User | null
  setUser: (u: User | null) => void
  AllTransactions: Transaction[]
  loadAllTransactions: () => Promise<void>
  // transaction sheet (add/edit) control
  sheetOpen: boolean
  setSheetOpen: (b: boolean) => void
  editing: Transaction | null
  openTransactionSheet: (t?: Transaction | null) => void
}

export const MyContext = createContext<WalletterCtx>({} as WalletterCtx)

export const useWalletter = () => useContext(MyContext)

export function WalletterProvider({ children }: { children: React.ReactNode }) {
  const [User, setUser] = useState<User | null>(null)
  const [AllTransactions, setAllTransactions] = useState<Transaction[]>([])
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editing, setEditing] = useState<Transaction | null>(null)

  const loadAllTransactions = useCallback(async () => {
    if (!User) return
    try {
      const res = await doRequest('getAllTransaction', {}, User.Token)
      const json = await res.json()
      if (json.transactions) {
        // sort by date, newest first (like the original Home.js)
        setAllTransactions([...json.transactions].sort((a, b) => (a.Date > b.Date ? -1 : 1)))
      }
    } catch (err) {
      console.log(err)
    }
  }, [User])

  // restore the session (JWT) from storage
  useEffect(() => {
    ;(async () => {
      try {
        const stored = await AsyncStorage.getItem('User')
        if (stored) setUser(JSON.parse(stored))
      } catch (err) {
        console.log(err)
      }
    })()
  }, [])

  useEffect(() => {
    if (User) loadAllTransactions()
  }, [User, loadAllTransactions])

  const openTransactionSheet = (t?: Transaction | null) => {
    setEditing(t ?? null)
    setSheetOpen(true)
  }

  return (
    <MyContext.Provider
      value={{ User, setUser, AllTransactions, loadAllTransactions, sheetOpen, setSheetOpen, editing, openTransactionSheet }}
    >
      {children}
    </MyContext.Provider>
  )
}
