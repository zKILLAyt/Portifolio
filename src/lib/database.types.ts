export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          actor_id: string | null
          created_at: string
          id: number
          operation: string
          resource: string
          target: string | null
        }
        Insert: {
          actor_id?: string | null
          created_at?: string
          id?: never
          operation: string
          resource: string
          target?: string | null
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          id?: never
          operation?: string
          resource?: string
          target?: string | null
        }
        Relationships: []
      }
      attachments: {
        Row: {
          created_at: string
          entry_id: string
          id: string
          is_public: boolean
          mime: string
          name: string
          object_path: string
        }
        Insert: {
          created_at?: string
          entry_id: string
          id: string
          is_public?: boolean
          mime: string
          name: string
          object_path: string
        }
        Update: {
          created_at?: string
          entry_id?: string
          id?: string
          is_public?: boolean
          mime?: string
          name?: string
          object_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "attachments_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "entries"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
        }
        Relationships: []
      }
      entries: {
        Row: {
          body: string
          created_at: string
          featured: boolean
          group_name: string
          id: string
          kind: string
          links: Json
          position: number
          slug: string
          status: string
          summary: string
          tags: string[]
          title: string
          updated_at: string
          visibility: string
        }
        Insert: {
          body?: string
          created_at?: string
          featured?: boolean
          group_name?: string
          id?: string
          kind: string
          links?: Json
          position?: number
          slug: string
          status?: string
          summary?: string
          tags?: string[]
          title: string
          updated_at?: string
          visibility?: string
        }
        Update: {
          body?: string
          created_at?: string
          featured?: boolean
          group_name?: string
          id?: string
          kind?: string
          links?: Json
          position?: number
          slug?: string
          status?: string
          summary?: string
          tags?: string[]
          title?: string
          updated_at?: string
          visibility?: string
        }
        Relationships: []
      }
      entry_access: {
        Row: {
          entry_id: string
          user_id: string
        }
        Insert: {
          entry_id: string
          user_id: string
        }
        Update: {
          entry_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "entry_access_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entry_access_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          entry_id: string
          user_id: string
        }
        Insert: {
          entry_id: string
          user_id: string
        }
        Update: {
          entry_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      feedbacks: {
        Row: {
          created_at: string | null
          id: number
          message: string
          name: string
          rating: number
          role: string | null
          status: string
        }
        Insert: {
          created_at?: string | null
          id?: number
          message: string
          name: string
          rating: number
          role?: string | null
          status?: string
        }
        Update: {
          created_at?: string | null
          id?: number
          message?: string
          name?: string
          rating?: number
          role?: string | null
          status?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          access_role: string
          created_at: string
          display_name: string
          email: string
          id: string
        }
        Insert: {
          access_role: string
          created_at?: string
          display_name?: string
          email: string
          id: string
        }
        Update: {
          access_role?: string
          created_at?: string
          display_name?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          user_id: string
          view_mode: string
        }
        Insert: {
          user_id: string
          view_mode?: string
        }
        Update: {
          user_id?: string
          view_mode?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      saturno_attach_file: {
        Args: { actor: string; file_id: string; entry: string; filename: string; content_type: string; public_read: boolean }
        Returns: undefined
      }
      saturno_detach_file: {
        Args: { actor: string; file_id: string }
        Returns: undefined
      }
      saturno_orphan_files: {
        Args: never
        Returns: { object_path: string }[]
      }
      saturno_preferences: {
        Args: { display_name: string; view_mode: string }
        Returns: undefined
      }
      saturno_sessions: {
        Args: never
        Returns: {
          device: string
          id: string
          is_current: boolean
          started_at: string
        }[]
      }
      saturno_set_role: {
        Args: { new_role: string; target_user: string }
        Returns: undefined
      }
      saturno_submit_contact: {
        Args: {
          content: string
          fingerprint: string
          sender_email: string
          sender_name: string
        }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
