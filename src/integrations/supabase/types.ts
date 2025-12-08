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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      bookings: {
        Row: {
          amount_paid: number | null
          booking_id: string
          created_at: string
          due_bill: number | null
          id: string
          patient_id: string
          payment_method: string
          payment_status: string
          total_bill: number
          total_clinic_cut: number | null
          total_discount: number | null
          updated_at: string
        }
        Insert: {
          amount_paid?: number | null
          booking_id: string
          created_at?: string
          due_bill?: number | null
          id?: string
          patient_id: string
          payment_method?: string
          payment_status?: string
          total_bill: number
          total_clinic_cut?: number | null
          total_discount?: number | null
          updated_at?: string
        }
        Update: {
          amount_paid?: number | null
          booking_id?: string
          created_at?: string
          due_bill?: number | null
          id?: string
          patient_id?: string
          payment_method?: string
          payment_status?: string
          total_bill?: number
          total_clinic_cut?: number | null
          total_discount?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      diagnostics_costing: {
        Row: {
          clinic_cut_percent: number | null
          created_at: string
          doctor_cut_amount: number | null
          doctor_cut_percent: number | null
          id: string
          item_code: string | null
          member_discount_percent: number | null
          non_member_discount_percent: number | null
          price: number
          sub_group: string
          test_group: string
          test_name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          clinic_cut_percent?: number | null
          created_at?: string
          doctor_cut_amount?: number | null
          doctor_cut_percent?: number | null
          id?: string
          item_code?: string | null
          member_discount_percent?: number | null
          non_member_discount_percent?: number | null
          price?: number
          sub_group: string
          test_group: string
          test_name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          clinic_cut_percent?: number | null
          created_at?: string
          doctor_cut_amount?: number | null
          doctor_cut_percent?: number | null
          id?: string
          item_code?: string | null
          member_discount_percent?: number | null
          non_member_discount_percent?: number | null
          price?: number
          sub_group?: string
          test_group?: string
          test_name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      inventory: {
        Row: {
          category: string
          created_at: string
          expiry_date: string | null
          id: string
          item_code: string | null
          item_name: string
          min_stock_level: number | null
          quantity: number
          status: string | null
          supplier: string | null
          unit: string | null
          unit_price: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          category: string
          created_at?: string
          expiry_date?: string | null
          id?: string
          item_code?: string | null
          item_name: string
          min_stock_level?: number | null
          quantity?: number
          status?: string | null
          supplier?: string | null
          unit?: string | null
          unit_price?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          expiry_date?: string | null
          id?: string
          item_code?: string | null
          item_name?: string
          min_stock_level?: number | null
          quantity?: number
          status?: string | null
          supplier?: string | null
          unit?: string | null
          unit_price?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      patients: {
        Row: {
          address: string
          age: number
          appointment_id: string | null
          created_at: string
          gender: string
          id: string
          is_member: boolean | null
          patient_id: string
          patient_name: string
          phone_number: string
          updated_at: string
          user_id: string
        }
        Insert: {
          address: string
          age: number
          appointment_id?: string | null
          created_at?: string
          gender: string
          id?: string
          is_member?: boolean | null
          patient_id: string
          patient_name: string
          phone_number: string
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string
          age?: number
          appointment_id?: string | null
          created_at?: string
          gender?: string
          id?: string
          is_member?: boolean | null
          patient_id?: string
          patient_name?: string
          phone_number?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      tests: {
        Row: {
          clinic_cut: number | null
          created_at: string
          discount_amount: number | null
          discount_percent: number | null
          doctor_payment: number | null
          id: string
          patient_id: string
          price: number
          referral_doctor: string | null
          sub_group: string
          test_date: string
          test_name: string
        }
        Insert: {
          clinic_cut?: number | null
          created_at?: string
          discount_amount?: number | null
          discount_percent?: number | null
          doctor_payment?: number | null
          id?: string
          patient_id: string
          price: number
          referral_doctor?: string | null
          sub_group: string
          test_date?: string
          test_name: string
        }
        Update: {
          clinic_cut?: number | null
          created_at?: string
          discount_amount?: number | null
          discount_percent?: number | null
          doctor_payment?: number | null
          id?: string
          patient_id?: string
          price?: number
          referral_doctor?: string | null
          sub_group?: string
          test_date?: string
          test_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "tests_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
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

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
