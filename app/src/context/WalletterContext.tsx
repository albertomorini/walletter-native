import React, { createContext, useContext, useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'

import { User, Transaction } from '../types'
import { loadAuth } from '../api/authStore'
import { loadServerUrl } from '../config'
import { movementsGetMovementsGet } from '../api/generated'

interface WalletterCtx {
  User: User | null
  setUser: (u: User | null) => Promise<void>
  EnvSelected: number
  setEnvSelected: (e: number) => Promise<void>

  // Transaction sheet (global modal)
  transactionSheetOpen: boolean
  editingTransaction: Transaction | null
  openTransactionSheet: (t: Transaction | null) => void
  closeTransactionSheet: () => void

  // Transactions list
  transactions: Transaction[]
  loadAllTransactions: () => Promise<void>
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

  // Transaction sheet state
  const [transactionSheetOpen, setTransactionSheetOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)

  // Transactions list
  const [transactions, setTransactions] = useState<Transaction[]>([])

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

  const openTransactionSheet = (t: Transaction | null) => {
    setEditingTransaction(t)
    setTransactionSheetOpen(true)
  }

  const closeTransactionSheet = () => {
    setTransactionSheetOpen(false)
    setEditingTransaction(null)
  }

  const loadAllTransactions = async () => {
    if (env == null) return
    try {
      const res = await movementsGetMovementsGet({ env_id: env })
      if (res.status === 200 && Array.isArray(res.data)) {
        // Map MovementsOut -> Transaction
        const mapped: Transaction[] = res.data.map((m: any) => ({
          _id: String(m.id),
          Email: user?.Email ?? '',
          Amount: parseFloat(m.amount) || 0,
          Date: m.date,
          IsOutcome: m.is_outcome,
          Title: m.title ?? '',
          CategoryId: m.category_id ?? null,
        }))
        setTransactions(mapped)
      }
    } catch (err) {
      console.log('loadAllTransactions error:', err)
    }
  }

  // Reload transactions when env changes
  useEffect(() => {
    if (env != null) loadAllTransactions()
  }, [env])

  return (
    <MyContext.Provider value={{
      User: user, setUser: handleSetUser,
      EnvSelected: env,
      setEnvSelected: handleSetEnv,
      transactionSheetOpen,
      editingTransaction,
      openTransactionSheet,
      closeTransactionSheet,
      transactions,
      loadAllTransactions,
    }}>
      {children}
    </MyContext.Provider>
  )
}