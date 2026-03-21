export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string | null
          onboarding_complete: boolean
        }
        Insert: { id?: string; email: string; name?: string | null; onboarding_complete?: boolean }
        Update: { id?: string; email?: string; name?: string | null; onboarding_complete?: boolean }
      }
      // Add other 13 tables here as they get generated
    }
  }
}
