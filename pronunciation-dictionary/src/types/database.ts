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
      names: {
        Row: {
          id: string
          name: string
          phonetic_spelling: string | null
          audio_url: string
          icon_url: string | null
          submitted_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          phonetic_spelling?: string | null
          audio_url: string
          icon_url?: string | null
          submitted_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          phonetic_spelling?: string | null
          audio_url?: string
          icon_url?: string | null
          submitted_by?: string | null
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Convenience types
export type Name = Database['public']['Tables']['names']['Row']
export type NameInsert = Database['public']['Tables']['names']['Insert']
export type NameUpdate = Database['public']['Tables']['names']['Update']
