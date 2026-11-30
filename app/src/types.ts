export interface User {
  Email: string
  Token: string // JWT returned by /getAuth and /user
}

export interface Transaction {
  _id: string
  Email: string
  Amount: number
  Date: string // YYYY-MM-DD
  IsOutcome: boolean
  Reference: string
}
