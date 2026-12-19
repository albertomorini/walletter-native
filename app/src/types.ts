export interface User {
  id?: number | null
  username?: string | null
  email?: string | null
  profile_pic?: string | null
  // legacy fields (kept for backward compatibility)
  Email?: string
  Token?: string
}

export interface Transaction {
  _id: string
  Email: string
  Amount: number
  Date: string // YYYY-MM-DD
  IsOutcome: boolean
  Title: string
  CategoryId: number | null
}
