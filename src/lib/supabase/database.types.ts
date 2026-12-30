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
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      account_entries: {
        Row: {
          account_id: string
          amount: number
          cash_session_id: string | null
          created_at: string
          created_by: string | null
          fee_percent: number
          id: string
          kind: Database["public"]["Enums"]["account_entry_kind"]
          note: string | null
          operator_name: string | null
          order_id: string | null
          organization_id: string
          payment_method: Database["public"]["Enums"]["payment_method"] | null
          surcharge: number
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount: number
          cash_session_id?: string | null
          created_at?: string
          created_by?: string | null
          fee_percent?: number
          id?: string
          kind: Database["public"]["Enums"]["account_entry_kind"]
          note?: string | null
          operator_name?: string | null
          order_id?: string | null
          organization_id: string
          payment_method?: Database["public"]["Enums"]["payment_method"] | null
          surcharge?: number
        }
        Update: {
          account_id?: string
          amount?: number
          cash_session_id?: string | null
          created_at?: string
          created_by?: string | null
          fee_percent?: number
          id?: string
          kind?: Database["public"]["Enums"]["account_entry_kind"]
          note?: string | null
          operator_name?: string | null
          order_id?: string | null
          organization_id?: string
          payment_method?: Database["public"]["Enums"]["payment_method"] | null
          surcharge?: number
        }
        Relationships: [
          {
            foreignKeyName: "account_entries_account_id_organization_id_fkey"
            columns: ["account_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "customer_account_balances"
            referencedColumns: ["account_id", "organization_id"]
          },
          {
            foreignKeyName: "account_entries_account_id_organization_id_fkey"
            columns: ["account_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "customer_accounts"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "account_entries_cash_session_id_fkey"
            columns: ["cash_session_id"]
            isOneToOne: false
            referencedRelation: "cash_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_entries_order_id_organization_id_fkey"
            columns: ["order_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "account_entries_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      cash_movements: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          created_by_name: string | null
          financial_entry_id: string | null
          id: string
          kind: Database["public"]["Enums"]["cash_movement_kind"]
          note: string | null
          organization_id: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          created_by_name?: string | null
          financial_entry_id?: string | null
          id?: string
          kind: Database["public"]["Enums"]["cash_movement_kind"]
          note?: string | null
          organization_id: string
          session_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          created_by_name?: string | null
          financial_entry_id?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["cash_movement_kind"]
          note?: string | null
          organization_id?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cash_movements_financial_entry_id_fkey"
            columns: ["financial_entry_id"]
            isOneToOne: false
            referencedRelation: "financial_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_movements_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_movements_session_id_organization_id_fkey"
            columns: ["session_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "cash_sessions"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      cash_sessions: {
        Row: {
          closed_at: string | null
          closed_by: string | null
          closed_by_name: string | null
          closing_note: string | null
          counted_cash: number | null
          expected_cash: number | null
          id: string
          opened_at: string
          opened_by: string | null
          opened_by_name: string | null
          opening_amount: number
          organization_id: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          closed_by?: string | null
          closed_by_name?: string | null
          closing_note?: string | null
          counted_cash?: number | null
          expected_cash?: number | null
          id?: string
          opened_at?: string
          opened_by?: string | null
          opened_by_name?: string | null
          opening_amount?: number
          organization_id: string
        }
        Update: {
          closed_at?: string | null
          closed_by?: string | null
          closed_by_name?: string | null
          closing_note?: string | null
          counted_cash?: number | null
          expected_cash?: number | null
          id?: string
          opened_at?: string
          opened_by?: string | null
          opened_by_name?: string | null
          opening_amount?: number
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cash_sessions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string
          id: string
          is_on_menu: boolean
          name: string
          organization_id: string
          position: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_on_menu?: boolean
          name: string
          organization_id: string
          position?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_on_menu?: boolean
          name?: string
          organization_id?: string
          position?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_card_charges: {
        Row: {
          amount: number
          closing_date: string
          credit_card_id: string
          entry_id: string
          id: string
          installment_number: number
          organization_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          closing_date: string
          credit_card_id: string
          entry_id: string
          id?: string
          installment_number: number
          organization_id: string
        }
        Update: {
          amount?: number
          closing_date?: string
          credit_card_id?: string
          entry_id?: string
          id?: string
          installment_number?: number
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_card_charges_credit_card_id_fkey"
            columns: ["credit_card_id"]
            isOneToOne: false
            referencedRelation: "credit_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_card_charges_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "financial_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_card_charges_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_cards: {
        Row: {
          closing_day: number
          created_at: string
          due_day: number
          id: string
          is_archived: boolean
          name: string
          organization_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          closing_day: number
          created_at?: string
          due_day: number
          id?: string
          is_archived?: boolean
          name: string
          organization_id: string
          updated_at?: string
        }
        Update: {
          closing_day?: number
          created_at?: string
          due_day?: number
          id?: string
          is_archived?: boolean
          name?: string
          organization_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_cards_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_accounts: {
        Row: {
          archived_at: string | null
          created_at: string
          credit_limit: number | null
          id: string
          is_active: boolean
          name: string
          note: string | null
          organization_id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          credit_limit?: number | null
          id?: string
          is_active?: boolean
          name: string
          note?: string | null
          organization_id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          credit_limit?: number | null
          id?: string
          is_active?: boolean
          name?: string
          note?: string | null
          organization_id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_accounts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_salary_history: {
        Row: {
          changed_at: string
          changed_by_name: string | null
          employee_id: string
          id: string
          organization_id: string
          salary: number
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by_name?: string | null
          employee_id: string
          id?: string
          organization_id: string
          salary: number
        }
        Update: {
          changed_at?: string
          changed_by_name?: string | null
          employee_id?: string
          id?: string
          organization_id?: string
          salary?: number
        }
        Relationships: [
          {
            foreignKeyName: "employee_salary_history_employee_id_organization_id_fkey"
            columns: ["employee_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "employee_salary_history_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_time_off: {
        Row: {
          created_at: string
          created_by_name: string | null
          employee_id: string
          end_date: string
          id: string
          kind: Database["public"]["Enums"]["time_off_kind"]
          notes: string | null
          organization_id: string
          start_date: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by_name?: string | null
          employee_id: string
          end_date: string
          id?: string
          kind: Database["public"]["Enums"]["time_off_kind"]
          notes?: string | null
          organization_id: string
          start_date: string
        }
        Update: {
          created_at?: string
          created_by_name?: string | null
          employee_id?: string
          end_date?: string
          id?: string
          kind?: Database["public"]["Enums"]["time_off_kind"]
          notes?: string | null
          organization_id?: string
          start_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_time_off_employee_id_organization_id_fkey"
            columns: ["employee_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "employee_time_off_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          admission_date: string
          birth_date: string | null
          cbo: string | null
          cpf: string
          created_at: string
          dependents: number
          effective_date: string | null
          employment_type: Database["public"]["Enums"]["employment_type"]
          failed_pin_attempts: number
          has_pin: boolean | null
          has_transport_voucher: boolean
          id: string
          job_title: string
          name: string
          notes: string | null
          organization_id: string
          overtime_policy: Database["public"]["Enums"]["overtime_policy"]
          phone: string | null
          pin_hash: string | null
          pin_locked_until: string | null
          pis: string | null
          salary: number
          termination_date: string | null
          updated_at: string
          work_schedule_id: string | null
        }
        ComputedFields: never
        Insert: {
          admission_date: string
          birth_date?: string | null
          cbo?: string | null
          cpf: string
          created_at?: string
          dependents?: number
          effective_date?: string | null
          employment_type?: Database["public"]["Enums"]["employment_type"]
          failed_pin_attempts?: number
          has_pin?: never
          has_transport_voucher?: boolean
          id?: string
          job_title: string
          name: string
          notes?: string | null
          organization_id: string
          overtime_policy?: Database["public"]["Enums"]["overtime_policy"]
          phone?: string | null
          pin_hash?: string | null
          pin_locked_until?: string | null
          pis?: string | null
          salary: number
          termination_date?: string | null
          updated_at?: string
          work_schedule_id?: string | null
        }
        Update: {
          admission_date?: string
          birth_date?: string | null
          cbo?: string | null
          cpf?: string
          created_at?: string
          dependents?: number
          effective_date?: string | null
          employment_type?: Database["public"]["Enums"]["employment_type"]
          failed_pin_attempts?: number
          has_pin?: never
          has_transport_voucher?: boolean
          id?: string
          job_title?: string
          name?: string
          notes?: string | null
          organization_id?: string
          overtime_policy?: Database["public"]["Enums"]["overtime_policy"]
          phone?: string | null
          pin_hash?: string | null
          pin_locked_until?: string | null
          pis?: string | null
          salary?: number
          termination_date?: string | null
          updated_at?: string
          work_schedule_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employees_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employees_work_schedule_id_organization_id_fkey"
            columns: ["work_schedule_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "work_schedules"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      financial_accounts: {
        Row: {
          created_at: string
          id: string
          is_archived: boolean
          kind: Database["public"]["Enums"]["financial_account_kind"]
          name: string
          opening_balance: number
          organization_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_archived?: boolean
          kind: Database["public"]["Enums"]["financial_account_kind"]
          name: string
          opening_balance?: number
          organization_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_archived?: boolean
          kind?: Database["public"]["Enums"]["financial_account_kind"]
          name?: string
          opening_balance?: number
          organization_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_accounts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_categories: {
        Row: {
          created_at: string
          dre_group: Database["public"]["Enums"]["dre_group"]
          id: string
          is_archived: boolean
          kind: Database["public"]["Enums"]["financial_entry_kind"]
          name: string
          organization_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dre_group: Database["public"]["Enums"]["dre_group"]
          id?: string
          is_archived?: boolean
          kind: Database["public"]["Enums"]["financial_entry_kind"]
          name: string
          organization_id: string
        }
        Update: {
          created_at?: string
          dre_group?: Database["public"]["Enums"]["dre_group"]
          id?: string
          is_archived?: boolean
          kind?: Database["public"]["Enums"]["financial_entry_kind"]
          name?: string
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_categories_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_entries: {
        Row: {
          account_id: string | null
          amount: number
          barcode: string | null
          card_installment_count: number | null
          category_id: string | null
          counts_in_balance: boolean
          created_at: string
          created_by_name: string | null
          credit_card_id: string | null
          description: string
          due_date: string
          id: string
          installment_count: number | null
          installment_group_id: string | null
          installment_number: number | null
          invoice_closing_date: string | null
          kind: Database["public"]["Enums"]["financial_entry_kind"]
          notes: string | null
          organization_id: string
          paid_amount: number | null
          paid_at: string | null
          paid_by_name: string | null
          paid_recorded_at: string | null
          payment_method:
            | Database["public"]["Enums"]["expense_payment_method"]
            | null
          recurrence_id: string | null
          source: Database["public"]["Enums"]["financial_entry_source"]
          source_date: string | null
          source_key: string | null
          supplier_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          amount: number
          barcode?: string | null
          card_installment_count?: number | null
          category_id?: string | null
          counts_in_balance?: boolean
          created_at?: string
          created_by_name?: string | null
          credit_card_id?: string | null
          description: string
          due_date: string
          id?: string
          installment_count?: number | null
          installment_group_id?: string | null
          installment_number?: number | null
          invoice_closing_date?: string | null
          kind: Database["public"]["Enums"]["financial_entry_kind"]
          notes?: string | null
          organization_id: string
          paid_amount?: number | null
          paid_at?: string | null
          paid_by_name?: string | null
          paid_recorded_at?: string | null
          payment_method?:
            | Database["public"]["Enums"]["expense_payment_method"]
            | null
          recurrence_id?: string | null
          source?: Database["public"]["Enums"]["financial_entry_source"]
          source_date?: string | null
          source_key?: string | null
          supplier_id?: string | null
          updated_at?: string
        }
        Update: {
          account_id?: string | null
          amount?: number
          barcode?: string | null
          card_installment_count?: number | null
          category_id?: string | null
          counts_in_balance?: boolean
          created_at?: string
          created_by_name?: string | null
          credit_card_id?: string | null
          description?: string
          due_date?: string
          id?: string
          installment_count?: number | null
          installment_group_id?: string | null
          installment_number?: number | null
          invoice_closing_date?: string | null
          kind?: Database["public"]["Enums"]["financial_entry_kind"]
          notes?: string | null
          organization_id?: string
          paid_amount?: number | null
          paid_at?: string | null
          paid_by_name?: string | null
          paid_recorded_at?: string | null
          payment_method?:
            | Database["public"]["Enums"]["expense_payment_method"]
            | null
          recurrence_id?: string | null
          source?: Database["public"]["Enums"]["financial_entry_source"]
          source_date?: string | null
          source_key?: string | null
          supplier_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_entries_account_id_organization_id_fkey"
            columns: ["account_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "financial_entries_category_id_organization_id_fkey"
            columns: ["category_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "financial_categories"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "financial_entries_credit_card_id_fkey"
            columns: ["credit_card_id"]
            isOneToOne: false
            referencedRelation: "credit_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_entries_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_entries_recurrence_id_organization_id_fkey"
            columns: ["recurrence_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "financial_recurrences"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "financial_entries_supplier_id_organization_id_fkey"
            columns: ["supplier_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "supplier_purchase_summaries"
            referencedColumns: ["supplier_id", "organization_id"]
          },
          {
            foreignKeyName: "financial_entries_supplier_id_organization_id_fkey"
            columns: ["supplier_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      financial_entry_attachments: {
        Row: {
          created_at: string
          entry_id: string
          file_name: string
          id: string
          organization_id: string
          path: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entry_id: string
          file_name: string
          id?: string
          organization_id: string
          path: string
        }
        Update: {
          created_at?: string
          entry_id?: string
          file_name?: string
          id?: string
          organization_id?: string
          path?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_entry_attachments_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "financial_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_entry_attachments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_recurrences: {
        Row: {
          account_id: string | null
          amount: number
          category_id: string | null
          created_at: string
          description: string
          end_date: string | null
          frequency: Database["public"]["Enums"]["recurrence_frequency"]
          generated_until: string | null
          id: string
          kind: Database["public"]["Enums"]["financial_entry_kind"]
          notes: string | null
          organization_id: string
          start_date: string
          supplier_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          amount: number
          category_id?: string | null
          created_at?: string
          description: string
          end_date?: string | null
          frequency: Database["public"]["Enums"]["recurrence_frequency"]
          generated_until?: string | null
          id?: string
          kind: Database["public"]["Enums"]["financial_entry_kind"]
          notes?: string | null
          organization_id: string
          start_date: string
          supplier_id?: string | null
          updated_at?: string
        }
        Update: {
          account_id?: string | null
          amount?: number
          category_id?: string | null
          created_at?: string
          description?: string
          end_date?: string | null
          frequency?: Database["public"]["Enums"]["recurrence_frequency"]
          generated_until?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["financial_entry_kind"]
          notes?: string | null
          organization_id?: string
          start_date?: string
          supplier_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_recurrences_account_id_organization_id_fkey"
            columns: ["account_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "financial_recurrences_category_id_organization_id_fkey"
            columns: ["category_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "financial_categories"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "financial_recurrences_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_recurrences_supplier_id_organization_id_fkey"
            columns: ["supplier_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "supplier_purchase_summaries"
            referencedColumns: ["supplier_id", "organization_id"]
          },
          {
            foreignKeyName: "financial_recurrences_supplier_id_organization_id_fkey"
            columns: ["supplier_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      financial_reserve_movements: {
        Row: {
          amount: number
          created_at: string
          created_by_name: string | null
          id: string
          kind: Database["public"]["Enums"]["financial_reserve_movement_kind"]
          moved_on: string
          note: string | null
          organization_id: string
          reserve_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by_name?: string | null
          id?: string
          kind: Database["public"]["Enums"]["financial_reserve_movement_kind"]
          moved_on: string
          note?: string | null
          organization_id: string
          reserve_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by_name?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["financial_reserve_movement_kind"]
          moved_on?: string
          note?: string | null
          organization_id?: string
          reserve_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_reserve_movements_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_reserve_movements_reserve_id_fkey"
            columns: ["reserve_id"]
            isOneToOne: false
            referencedRelation: "financial_reserves"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_reserves: {
        Row: {
          created_at: string
          id: string
          institution: string
          kind: Database["public"]["Enums"]["financial_reserve_kind"]
          maturity_date: string | null
          name: string
          notes: string | null
          organization_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          institution: string
          kind: Database["public"]["Enums"]["financial_reserve_kind"]
          maturity_date?: string | null
          name: string
          notes?: string | null
          organization_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          institution?: string
          kind?: Database["public"]["Enums"]["financial_reserve_kind"]
          maturity_date?: string | null
          name?: string
          notes?: string | null
          organization_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_reserves_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_transfers: {
        Row: {
          amount: number
          created_at: string
          created_by_name: string | null
          from_account_id: string
          id: string
          notes: string | null
          organization_id: string
          to_account_id: string
          transferred_on: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by_name?: string | null
          from_account_id: string
          id?: string
          notes?: string | null
          organization_id: string
          to_account_id: string
          transferred_on: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by_name?: string | null
          from_account_id?: string
          id?: string
          notes?: string | null
          organization_id?: string
          to_account_id?: string
          transferred_on?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_transfers_from_account_id_organization_id_fkey"
            columns: ["from_account_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "financial_transfers_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_transfers_to_account_id_organization_id_fkey"
            columns: ["to_account_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      holidays: {
        Row: {
          created_at: string
          holiday_date: string
          id: string
          name: string
          organization_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          holiday_date: string
          id?: string
          name: string
          organization_id: string
        }
        Update: {
          created_at?: string
          holiday_date?: string
          id?: string
          name?: string
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "holidays_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      ingredient_components: {
        Row: {
          component_ingredient_id: string
          organization_id: string
          prepared_ingredient_id: string
          quantity: number
        }
        ComputedFields: never
        Insert: {
          component_ingredient_id: string
          organization_id: string
          prepared_ingredient_id: string
          quantity: number
        }
        Update: {
          component_ingredient_id?: string
          organization_id?: string
          prepared_ingredient_id?: string
          quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "ingredient_components_component_ingredient_id_organization_fkey"
            columns: ["component_ingredient_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "ingredients"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "ingredient_components_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ingredient_components_prepared_ingredient_id_organization__fkey"
            columns: ["prepared_ingredient_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "ingredients"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      ingredients: {
        Row: {
          created_at: string
          current_stock: number
          expires_at: string | null
          id: string
          is_prepared: boolean
          label_shelf_life_hours: number | null
          label_storage: Database["public"]["Enums"]["storage_condition"] | null
          minimum_stock: number
          name: string
          organization_id: string
          preparation_instructions: string | null
          supplier_id: string | null
          unit: Database["public"]["Enums"]["measure_unit"]
          unit_cost: number
          updated_at: string
          yield_quantity: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_stock?: number
          expires_at?: string | null
          id?: string
          is_prepared?: boolean
          label_shelf_life_hours?: number | null
          label_storage?:
            | Database["public"]["Enums"]["storage_condition"]
            | null
          minimum_stock?: number
          name: string
          organization_id: string
          preparation_instructions?: string | null
          supplier_id?: string | null
          unit: Database["public"]["Enums"]["measure_unit"]
          unit_cost?: number
          updated_at?: string
          yield_quantity?: number | null
        }
        Update: {
          created_at?: string
          current_stock?: number
          expires_at?: string | null
          id?: string
          is_prepared?: boolean
          label_shelf_life_hours?: number | null
          label_storage?:
            | Database["public"]["Enums"]["storage_condition"]
            | null
          minimum_stock?: number
          name?: string
          organization_id?: string
          preparation_instructions?: string | null
          supplier_id?: string | null
          unit?: Database["public"]["Enums"]["measure_unit"]
          unit_cost?: number
          updated_at?: string
          yield_quantity?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ingredients_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ingredients_supplier_id_organization_id_fkey"
            columns: ["supplier_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "supplier_purchase_summaries"
            referencedColumns: ["supplier_id", "organization_id"]
          },
          {
            foreignKeyName: "ingredients_supplier_id_organization_id_fkey"
            columns: ["supplier_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      kitchen_ticket_items: {
        Row: {
          addons: NonNullable<Json>
          id: string
          note: string | null
          organization_id: string
          product_name: string
          quantity: number
          sort_order: number
          ticket_id: string
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          addons?: NonNullable<Json>
          id?: string
          note?: string | null
          organization_id: string
          product_name: string
          quantity: number
          sort_order?: number
          ticket_id: string
          unit_price?: number
        }
        Update: {
          addons?: NonNullable<Json>
          id?: string
          note?: string | null
          organization_id?: string
          product_name?: string
          quantity?: number
          sort_order?: number
          ticket_id?: string
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "kitchen_ticket_items_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kitchen_ticket_items_ticket_id_organization_id_fkey"
            columns: ["ticket_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "kitchen_tickets"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      kitchen_tickets: {
        Row: {
          created_at: string
          delivered_at: string | null
          id: string
          is_addition: boolean
          note: string | null
          order_id: string
          organization_id: string
          ready_at: string | null
          status: Database["public"]["Enums"]["kitchen_ticket_status"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivered_at?: string | null
          id?: string
          is_addition?: boolean
          note?: string | null
          order_id: string
          organization_id: string
          ready_at?: string | null
          status?: Database["public"]["Enums"]["kitchen_ticket_status"]
        }
        Update: {
          created_at?: string
          delivered_at?: string | null
          id?: string
          is_addition?: boolean
          note?: string | null
          order_id?: string
          organization_id?: string
          ready_at?: string | null
          status?: Database["public"]["Enums"]["kitchen_ticket_status"]
        }
        Relationships: [
          {
            foreignKeyName: "kitchen_tickets_order_id_organization_id_fkey"
            columns: ["order_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "kitchen_tickets_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      loyalty_customers: {
        Row: {
          created_at: string
          id: string
          name: string
          organization_id: string
          phone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          organization_id: string
          phone: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          organization_id?: string
          phone?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "loyalty_customers_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      loyalty_settings: {
        Row: {
          created_at: string
          is_enabled: boolean
          minimum_purchase: number
          organization_id: string
          reward_description: string
          stamps_required: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          is_enabled?: boolean
          minimum_purchase?: number
          organization_id: string
          reward_description?: string
          stamps_required?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          is_enabled?: boolean
          minimum_purchase?: number
          organization_id?: string
          reward_description?: string
          stamps_required?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "loyalty_settings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      loyalty_transactions: {
        Row: {
          created_at: string
          created_by_name: string | null
          customer_id: string
          id: string
          kind: Database["public"]["Enums"]["loyalty_transaction_kind"]
          note: string | null
          order_id: string | null
          organization_id: string
          stamps: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by_name?: string | null
          customer_id: string
          id?: string
          kind: Database["public"]["Enums"]["loyalty_transaction_kind"]
          note?: string | null
          order_id?: string | null
          organization_id: string
          stamps: number
        }
        Update: {
          created_at?: string
          created_by_name?: string | null
          customer_id?: string
          id?: string
          kind?: Database["public"]["Enums"]["loyalty_transaction_kind"]
          note?: string | null
          order_id?: string | null
          organization_id?: string
          stamps?: number
        }
        Relationships: [
          {
            foreignKeyName: "loyalty_transactions_customer_id_organization_id_fkey"
            columns: ["customer_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "loyalty_customers"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "loyalty_transactions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loyalty_transactions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      memberships: {
        Row: {
          allowed_modules: Database["public"]["Enums"]["app_module"][] | null
          can_access_settings: boolean
          created_at: string
          has_owner_access: boolean
          organization_id: string
          role: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          allowed_modules?: Database["public"]["Enums"]["app_module"][] | null
          can_access_settings?: boolean
          created_at?: string
          has_owner_access?: boolean
          organization_id: string
          role: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        Update: {
          allowed_modules?: Database["public"]["Enums"]["app_module"][] | null
          can_access_settings?: boolean
          created_at?: string
          has_owner_access?: boolean
          organization_id?: string
          role?: Database["public"]["Enums"]["member_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "memberships_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      online_orders: {
        Row: {
          accepted_customer_name: string | null
          created_at: string
          customer_name: string
          customer_phone: string | null
          decided_at: string | null
          decided_by: string | null
          device_id: string
          id: string
          items: NonNullable<Json>
          note: string | null
          order_id: string | null
          organization_id: string
          status: Database["public"]["Enums"]["online_order_status"]
          total: number
        }
        ComputedFields: never
        Insert: {
          accepted_customer_name?: string | null
          created_at?: string
          customer_name: string
          customer_phone?: string | null
          decided_at?: string | null
          decided_by?: string | null
          device_id: string
          id: string
          items: NonNullable<Json>
          note?: string | null
          order_id?: string | null
          organization_id: string
          status?: Database["public"]["Enums"]["online_order_status"]
          total: number
        }
        Update: {
          accepted_customer_name?: string | null
          created_at?: string
          customer_name?: string
          customer_phone?: string | null
          decided_at?: string | null
          decided_by?: string | null
          device_id?: string
          id?: string
          items?: NonNullable<Json>
          note?: string | null
          order_id?: string | null
          organization_id?: string
          status?: Database["public"]["Enums"]["online_order_status"]
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "online_orders_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "online_orders_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          addons: NonNullable<Json>
          id: string
          note: string | null
          order_id: string
          organization_id: string
          product_id: string | null
          product_name: string
          quantity: number
          unit_cost: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          addons?: NonNullable<Json>
          id?: string
          note?: string | null
          order_id: string
          organization_id: string
          product_id?: string | null
          product_name: string
          quantity: number
          unit_cost?: number
          unit_price: number
        }
        Update: {
          addons?: NonNullable<Json>
          id?: string
          note?: string | null
          order_id?: string
          organization_id?: string
          product_id?: string | null
          product_name?: string
          quantity?: number
          unit_cost?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_organization_id_fkey"
            columns: ["order_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "order_items_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_organization_id_fkey"
            columns: ["product_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "product_costs"
            referencedColumns: ["product_id", "organization_id"]
          },
          {
            foreignKeyName: "order_items_product_id_organization_id_fkey"
            columns: ["product_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      order_payments: {
        Row: {
          amount: number
          amount_received: number | null
          cash_session_id: string | null
          created_at: string
          created_by: string | null
          customer_account_id: string | null
          fee_percent: number
          id: string
          method: Database["public"]["Enums"]["payment_method"]
          order_id: string
          organization_id: string
          surcharge: number
        }
        ComputedFields: never
        Insert: {
          amount: number
          amount_received?: number | null
          cash_session_id?: string | null
          created_at?: string
          created_by?: string | null
          customer_account_id?: string | null
          fee_percent?: number
          id?: string
          method: Database["public"]["Enums"]["payment_method"]
          order_id: string
          organization_id: string
          surcharge?: number
        }
        Update: {
          amount?: number
          amount_received?: number | null
          cash_session_id?: string | null
          created_at?: string
          created_by?: string | null
          customer_account_id?: string | null
          fee_percent?: number
          id?: string
          method?: Database["public"]["Enums"]["payment_method"]
          order_id?: string
          organization_id?: string
          surcharge?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_payments_cash_session_id_fkey"
            columns: ["cash_session_id"]
            isOneToOne: false
            referencedRelation: "cash_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_payments_order_id_organization_id_fkey"
            columns: ["order_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "order_payments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      order_requests: {
        Row: {
          created_at: string
          id: string
          order_id: string
          organization_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          order_id: string
          organization_id: string
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_requests_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          amount_received: number | null
          canceled_at: string | null
          canceled_by: string | null
          created_at: string
          created_by: string | null
          created_by_operator_name: string | null
          customer_account_id: string | null
          customer_name: string | null
          discount_amount: number
          discount_type: string | null
          discount_value: number | null
          discounted_by: string | null
          id: string
          is_takeaway: boolean
          loyalty_reward_amount: number
          loyalty_reward_product_name: string | null
          note: string | null
          number: number
          organization_id: string
          paid_at: string | null
          paid_by: string | null
          paid_by_operator_name: string | null
          payment_method: Database["public"]["Enums"]["payment_method"] | null
          queue_number: number | null
          service_fee_amount: number
          service_fee_percent: number | null
          status: Database["public"]["Enums"]["order_status"]
          subtotal: number
          table_number: number | null
          takeaway_fee: number
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_received?: number | null
          canceled_at?: string | null
          canceled_by?: string | null
          created_at?: string
          created_by?: string | null
          created_by_operator_name?: string | null
          customer_account_id?: string | null
          customer_name?: string | null
          discount_amount?: number
          discount_type?: string | null
          discount_value?: number | null
          discounted_by?: string | null
          id?: string
          is_takeaway?: boolean
          loyalty_reward_amount?: number
          loyalty_reward_product_name?: string | null
          note?: string | null
          number: number
          organization_id: string
          paid_at?: string | null
          paid_by?: string | null
          paid_by_operator_name?: string | null
          payment_method?: Database["public"]["Enums"]["payment_method"] | null
          queue_number?: number | null
          service_fee_amount?: number
          service_fee_percent?: number | null
          status: Database["public"]["Enums"]["order_status"]
          subtotal: number
          table_number?: number | null
          takeaway_fee?: number
          total: number
          updated_at?: string
        }
        Update: {
          amount_received?: number | null
          canceled_at?: string | null
          canceled_by?: string | null
          created_at?: string
          created_by?: string | null
          created_by_operator_name?: string | null
          customer_account_id?: string | null
          customer_name?: string | null
          discount_amount?: number
          discount_type?: string | null
          discount_value?: number | null
          discounted_by?: string | null
          id?: string
          is_takeaway?: boolean
          loyalty_reward_amount?: number
          loyalty_reward_product_name?: string | null
          note?: string | null
          number?: number
          organization_id?: string
          paid_at?: string | null
          paid_by?: string | null
          paid_by_operator_name?: string | null
          payment_method?: Database["public"]["Enums"]["payment_method"] | null
          queue_number?: number | null
          service_fee_amount?: number
          service_fee_percent?: number | null
          status?: Database["public"]["Enums"]["order_status"]
          subtotal?: number
          table_number?: number | null
          takeaway_fee?: number
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_created_by_profile_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_customer_account_fkey"
            columns: ["customer_account_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "customer_account_balances"
            referencedColumns: ["account_id", "organization_id"]
          },
          {
            foreignKeyName: "orders_customer_account_fkey"
            columns: ["customer_account_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "customer_accounts"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "orders_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_paid_by_profile_fkey"
            columns: ["paid_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_cancel_pins: {
        Row: {
          failed_attempts: number
          locked_until: string | null
          organization_id: string
          pin_hash: string
        }
        ComputedFields: never
        Insert: {
          failed_attempts?: number
          locked_until?: string | null
          organization_id: string
          pin_hash: string
        }
        Update: {
          failed_attempts?: number
          locked_until?: string | null
          organization_id?: string
          pin_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_cancel_pins_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_documents: {
        Row: {
          created_at: string
          expires_on: string | null
          file_name: string
          file_path: string
          id: string
          kind: Database["public"]["Enums"]["document_kind"]
          mime_type: string
          name: string
          notes: string | null
          organization_id: string
          size_bytes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_on?: string | null
          file_name: string
          file_path: string
          id?: string
          kind?: Database["public"]["Enums"]["document_kind"]
          mime_type: string
          name: string
          notes?: string | null
          organization_id: string
          size_bytes: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          expires_on?: string | null
          file_name?: string
          file_path?: string
          id?: string
          kind?: Database["public"]["Enums"]["document_kind"]
          mime_type?: string
          name?: string
          notes?: string | null
          organization_id?: string
          size_bytes?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_documents_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_invitations: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          allowed_modules: Database["public"]["Enums"]["app_module"][]
          can_access_settings: boolean
          created_at: string
          created_by: string | null
          expires_at: string
          id: string
          invitee_name: string
          organization_id: string
          token: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          allowed_modules?: Database["public"]["Enums"]["app_module"][]
          can_access_settings?: boolean
          created_at?: string
          created_by?: string | null
          expires_at?: string
          id?: string
          invitee_name: string
          organization_id: string
          token?: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          allowed_modules?: Database["public"]["Enums"]["app_module"][]
          can_access_settings?: boolean
          created_at?: string
          created_by?: string | null
          expires_at?: string
          id?: string
          invitee_name?: string
          organization_id?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_invitations_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          accepted_payment_methods: Database["public"]["Enums"]["payment_method"][]
          address: string | null
          allows_negative_stock: boolean
          balance_started_at: string | null
          cielo_merchant_id: string | null
          created_at: string
          created_by: string | null
          credit_card_fee_percent: number
          credit_card_settlement_days: number
          debit_card_fee_percent: number
          debit_card_settlement_days: number
          hidden_modules: Database["public"]["Enums"]["app_module"][]
          id: string
          is_cancel_pin_enabled: boolean
          is_card_fee_passed_on: boolean
          is_customer_account_payment_enabled: boolean
          is_discount_enabled: boolean
          is_menu_published: boolean
          is_multiple_carts_enabled: boolean
          is_online_ordering_enabled: boolean
          is_order_tabs_enabled: boolean
          is_product_addons_enabled: boolean
          is_service_fee_enabled: boolean
          is_split_bill_enabled: boolean
          is_takeaway_enabled: boolean
          kitchen_late_minutes: number
          last_order_number: number
          last_queue_number: number
          menu_instagram: string | null
          menu_note: string | null
          menu_ordering_mode: string
          menu_tagline: string | null
          menu_title: string | null
          name: string
          opening_hours: NonNullable<Json>
          phone: string | null
          pix_fee_percent: number
          service_fee_percent: number
          slug: string
          takeaway_fee: number
          tax_id: string | null
          terms_accepted_at: string | null
          terms_accepted_by: string | null
          terms_version: string | null
          timezone: string
          updated_at: string
          get_opening_status: Json | null
          is_accepting_online_orders: boolean | null
        }
        ComputedFields: "get_opening_status" | "is_accepting_online_orders"
        Insert: {
          accepted_payment_methods?: Database["public"]["Enums"]["payment_method"][]
          address?: string | null
          allows_negative_stock?: boolean
          balance_started_at?: string | null
          cielo_merchant_id?: string | null
          created_at?: string
          created_by?: string | null
          credit_card_fee_percent?: number
          credit_card_settlement_days?: number
          debit_card_fee_percent?: number
          debit_card_settlement_days?: number
          hidden_modules?: Database["public"]["Enums"]["app_module"][]
          id?: string
          is_cancel_pin_enabled?: boolean
          is_card_fee_passed_on?: boolean
          is_customer_account_payment_enabled?: boolean
          is_discount_enabled?: boolean
          is_menu_published?: boolean
          is_multiple_carts_enabled?: boolean
          is_online_ordering_enabled?: boolean
          is_order_tabs_enabled?: boolean
          is_product_addons_enabled?: boolean
          is_service_fee_enabled?: boolean
          is_split_bill_enabled?: boolean
          is_takeaway_enabled?: boolean
          kitchen_late_minutes?: number
          last_order_number?: number
          last_queue_number?: number
          menu_instagram?: string | null
          menu_note?: string | null
          menu_ordering_mode?: string
          menu_tagline?: string | null
          menu_title?: string | null
          name: string
          opening_hours?: NonNullable<Json>
          phone?: string | null
          pix_fee_percent?: number
          service_fee_percent?: number
          slug: string
          takeaway_fee?: number
          tax_id?: string | null
          terms_accepted_at?: string | null
          terms_accepted_by?: string | null
          terms_version?: string | null
          timezone?: string
          updated_at?: string
        }
        Update: {
          accepted_payment_methods?: Database["public"]["Enums"]["payment_method"][]
          address?: string | null
          allows_negative_stock?: boolean
          balance_started_at?: string | null
          cielo_merchant_id?: string | null
          created_at?: string
          created_by?: string | null
          credit_card_fee_percent?: number
          credit_card_settlement_days?: number
          debit_card_fee_percent?: number
          debit_card_settlement_days?: number
          hidden_modules?: Database["public"]["Enums"]["app_module"][]
          id?: string
          is_cancel_pin_enabled?: boolean
          is_card_fee_passed_on?: boolean
          is_customer_account_payment_enabled?: boolean
          is_discount_enabled?: boolean
          is_menu_published?: boolean
          is_multiple_carts_enabled?: boolean
          is_online_ordering_enabled?: boolean
          is_order_tabs_enabled?: boolean
          is_product_addons_enabled?: boolean
          is_service_fee_enabled?: boolean
          is_split_bill_enabled?: boolean
          is_takeaway_enabled?: boolean
          kitchen_late_minutes?: number
          last_order_number?: number
          last_queue_number?: number
          menu_instagram?: string | null
          menu_note?: string | null
          menu_ordering_mode?: string
          menu_tagline?: string | null
          menu_title?: string | null
          name?: string
          opening_hours?: NonNullable<Json>
          phone?: string | null
          pix_fee_percent?: number
          service_fee_percent?: number
          slug?: string
          takeaway_fee?: number
          tax_id?: string | null
          terms_accepted_at?: string | null
          terms_accepted_by?: string | null
          terms_version?: string | null
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      payroll_settings: {
        Row: {
          inss_brackets: NonNullable<Json>
          irrf_brackets: NonNullable<Json>
          irrf_dependent_deduction: number
          irrf_exempt_up_to: number
          irrf_reduction_constant: number
          irrf_reduction_factor: number
          irrf_reduction_up_to: number
          irrf_simplified_deduction: number
          is_salary_paid_next_month: boolean
          night_shift_rate: number
          organization_id: string
          overtime_rate: number
          rest_day_overtime_rate: number
          salary_payment_day: number | null
          salary_payment_rule: Database["public"]["Enums"]["salary_payment_rule"]
          transport_voucher_rate: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          inss_brackets?: NonNullable<Json>
          irrf_brackets?: NonNullable<Json>
          irrf_dependent_deduction?: number
          irrf_exempt_up_to?: number
          irrf_reduction_constant?: number
          irrf_reduction_factor?: number
          irrf_reduction_up_to?: number
          irrf_simplified_deduction?: number
          is_salary_paid_next_month?: boolean
          night_shift_rate?: number
          organization_id: string
          overtime_rate?: number
          rest_day_overtime_rate?: number
          salary_payment_day?: number | null
          salary_payment_rule?: Database["public"]["Enums"]["salary_payment_rule"]
          transport_voucher_rate?: number
          updated_at?: string
        }
        Update: {
          inss_brackets?: NonNullable<Json>
          irrf_brackets?: NonNullable<Json>
          irrf_dependent_deduction?: number
          irrf_exempt_up_to?: number
          irrf_reduction_constant?: number
          irrf_reduction_factor?: number
          irrf_reduction_up_to?: number
          irrf_simplified_deduction?: number
          is_salary_paid_next_month?: boolean
          night_shift_rate?: number
          organization_id?: string
          overtime_rate?: number
          rest_day_overtime_rate?: number
          salary_payment_day?: number | null
          salary_payment_rule?: Database["public"]["Enums"]["salary_payment_rule"]
          transport_voucher_rate?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payroll_settings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      payslips: {
        Row: {
          created_at: string
          deduction_amount: number
          details: NonNullable<Json>
          employee_id: string
          employee_snapshot: NonNullable<Json>
          fgts_amount: number
          fgts_base: number
          gross_amount: number
          hour_bank_balance_minutes: number
          id: string
          inss_base: number
          irrf_base: number
          issued_at: string | null
          issued_by_name: string | null
          items: NonNullable<Json>
          kind: Database["public"]["Enums"]["payslip_kind"]
          manual_items: NonNullable<Json>
          net_amount: number
          organization_id: string
          payment_due_date: string | null
          reference_month: string
          status: Database["public"]["Enums"]["payslip_status"]
          time_off_id: string | null
          timesheet_summary: NonNullable<Json>
          updated_at: string
          describe_payslip_payable: string | null
        }
        ComputedFields: "describe_payslip_payable"
        Insert: {
          created_at?: string
          deduction_amount?: number
          details?: NonNullable<Json>
          employee_id: string
          employee_snapshot: NonNullable<Json>
          fgts_amount?: number
          fgts_base?: number
          gross_amount?: number
          hour_bank_balance_minutes?: number
          id?: string
          inss_base?: number
          irrf_base?: number
          issued_at?: string | null
          issued_by_name?: string | null
          items?: NonNullable<Json>
          kind?: Database["public"]["Enums"]["payslip_kind"]
          manual_items?: NonNullable<Json>
          net_amount?: number
          organization_id: string
          payment_due_date?: string | null
          reference_month: string
          status?: Database["public"]["Enums"]["payslip_status"]
          time_off_id?: string | null
          timesheet_summary?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          created_at?: string
          deduction_amount?: number
          details?: NonNullable<Json>
          employee_id?: string
          employee_snapshot?: NonNullable<Json>
          fgts_amount?: number
          fgts_base?: number
          gross_amount?: number
          hour_bank_balance_minutes?: number
          id?: string
          inss_base?: number
          irrf_base?: number
          issued_at?: string | null
          issued_by_name?: string | null
          items?: NonNullable<Json>
          kind?: Database["public"]["Enums"]["payslip_kind"]
          manual_items?: NonNullable<Json>
          net_amount?: number
          organization_id?: string
          payment_due_date?: string | null
          reference_month?: string
          status?: Database["public"]["Enums"]["payslip_status"]
          time_off_id?: string | null
          timesheet_summary?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payslips_employee_id_organization_id_fkey"
            columns: ["employee_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "payslips_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payslips_time_off_id_fkey"
            columns: ["time_off_id"]
            isOneToOne: false
            referencedRelation: "employee_time_off"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_admins: {
        Row: {
          email: string
        }
        ComputedFields: never
        Insert: {
          email: string
        }
        Update: {
          email?: string
        }
        Relationships: []
      }
      product_addon_links: {
        Row: {
          addon_id: string
          organization_id: string
          product_id: string
        }
        ComputedFields: never
        Insert: {
          addon_id: string
          organization_id: string
          product_id: string
        }
        Update: {
          addon_id?: string
          organization_id?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_addon_links_addon_id_organization_id_fkey"
            columns: ["addon_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "product_addons"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "product_addon_links_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_addon_links_product_id_organization_id_fkey"
            columns: ["product_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "product_costs"
            referencedColumns: ["product_id", "organization_id"]
          },
          {
            foreignKeyName: "product_addon_links_product_id_organization_id_fkey"
            columns: ["product_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      product_addons: {
        Row: {
          created_at: string
          id: string
          ingredient_id: string | null
          ingredient_quantity: number | null
          is_active: boolean
          name: string
          organization_id: string
          price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ingredient_id?: string | null
          ingredient_quantity?: number | null
          is_active?: boolean
          name: string
          organization_id: string
          price: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          ingredient_id?: string | null
          ingredient_quantity?: number | null
          is_active?: boolean
          name?: string
          organization_id?: string
          price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_addons_ingredient_id_organization_id_fkey"
            columns: ["ingredient_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "ingredients"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "product_addons_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      product_ingredients: {
        Row: {
          ingredient_id: string
          organization_id: string
          product_id: string
          quantity: number
        }
        ComputedFields: never
        Insert: {
          ingredient_id: string
          organization_id: string
          product_id: string
          quantity: number
        }
        Update: {
          ingredient_id?: string
          organization_id?: string
          product_id?: string
          quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_ingredients_ingredient_id_organization_id_fkey"
            columns: ["ingredient_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "ingredients"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "product_ingredients_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_ingredients_product_id_organization_id_fkey"
            columns: ["product_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "product_costs"
            referencedColumns: ["product_id", "organization_id"]
          },
          {
            foreignKeyName: "product_ingredients_product_id_organization_id_fkey"
            columns: ["product_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      product_stock_movements: {
        Row: {
          created_at: string
          id: string
          order_id: string | null
          organization_id: string
          product_id: string
          quantity: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          order_id?: string | null
          organization_id: string
          product_id: string
          quantity: number
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string | null
          organization_id?: string
          product_id?: string
          quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_stock_movements_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_stock_movements_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_stock_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "product_costs"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "product_stock_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      production_batches: {
        Row: {
          batches: number
          created_by: string | null
          created_by_name: string | null
          expected_quantity: number
          id: string
          ingredient_id: string
          organization_id: string
          produced_at: string
          produced_quantity: number
          total_cost: number
        }
        ComputedFields: never
        Insert: {
          batches: number
          created_by?: string | null
          created_by_name?: string | null
          expected_quantity: number
          id?: string
          ingredient_id: string
          organization_id: string
          produced_at?: string
          produced_quantity: number
          total_cost: number
        }
        Update: {
          batches?: number
          created_by?: string | null
          created_by_name?: string | null
          expected_quantity?: number
          id?: string
          ingredient_id?: string
          organization_id?: string
          produced_at?: string
          produced_quantity?: number
          total_cost?: number
        }
        Relationships: [
          {
            foreignKeyName: "production_batches_ingredient_id_organization_id_fkey"
            columns: ["ingredient_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "ingredients"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "production_batches_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category_id: string | null
          created_at: string
          daily_luck_weekdays: number[]
          id: string
          image_url: string | null
          is_active: boolean
          is_daily_luck: boolean
          is_on_menu: boolean
          menu_description: string | null
          menu_detail: string | null
          minimum_stock: number
          name: string
          organization_id: string
          position: number | null
          price: number
          purchase_unit_cost: number | null
          stock_quantity: number | null
          supplier_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          daily_luck_weekdays?: number[]
          id?: string
          image_url?: string | null
          is_active?: boolean
          is_daily_luck?: boolean
          is_on_menu?: boolean
          menu_description?: string | null
          menu_detail?: string | null
          minimum_stock?: number
          name: string
          organization_id: string
          position?: number | null
          price: number
          purchase_unit_cost?: number | null
          stock_quantity?: number | null
          supplier_id?: string | null
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          daily_luck_weekdays?: number[]
          id?: string
          image_url?: string | null
          is_active?: boolean
          is_daily_luck?: boolean
          is_on_menu?: boolean
          menu_description?: string | null
          menu_detail?: string | null
          minimum_stock?: number
          name?: string
          organization_id?: string
          position?: number | null
          price?: number
          purchase_unit_cost?: number | null
          stock_quantity?: number | null
          supplier_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_organization_id_fkey"
            columns: ["category_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "products_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_supplier_id_organization_id_fkey"
            columns: ["supplier_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "supplier_purchase_summaries"
            referencedColumns: ["supplier_id", "organization_id"]
          },
          {
            foreignKeyName: "products_supplier_id_organization_id_fkey"
            columns: ["supplier_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      purchase_invoices: {
        Row: {
          access_key: string
          created_at: string
          created_by: string | null
          id: string
          issued_at: string | null
          number: string | null
          organization_id: string
          supplier_id: string | null
          total_amount: number
        }
        ComputedFields: never
        Insert: {
          access_key: string
          created_at?: string
          created_by?: string | null
          id?: string
          issued_at?: string | null
          number?: string | null
          organization_id: string
          supplier_id?: string | null
          total_amount?: number
        }
        Update: {
          access_key?: string
          created_at?: string
          created_by?: string | null
          id?: string
          issued_at?: string | null
          number?: string | null
          organization_id?: string
          supplier_id?: string | null
          total_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "purchase_invoices_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_invoices_supplier_id_organization_id_fkey"
            columns: ["supplier_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "supplier_purchase_summaries"
            referencedColumns: ["supplier_id", "organization_id"]
          },
          {
            foreignKeyName: "purchase_invoices_supplier_id_organization_id_fkey"
            columns: ["supplier_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      purchase_order_items: {
        Row: {
          id: string
          ingredient_id: string | null
          order_id: string
          organization_id: string
          product_id: string | null
          quantity: number | null
          received_cost: number | null
          received_quantity: number | null
          requested_text: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          ingredient_id?: string | null
          order_id: string
          organization_id: string
          product_id?: string | null
          quantity?: number | null
          received_cost?: number | null
          received_quantity?: number | null
          requested_text?: string | null
        }
        Update: {
          id?: string
          ingredient_id?: string | null
          order_id?: string
          organization_id?: string
          product_id?: string | null
          quantity?: number | null
          received_cost?: number | null
          received_quantity?: number | null
          requested_text?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_order_items_ingredient_id_organization_id_fkey"
            columns: ["ingredient_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "ingredients"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "purchase_order_items_order_id_organization_id_fkey"
            columns: ["order_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "purchase_order_items_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_product_id_organization_id_fkey"
            columns: ["product_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "product_costs"
            referencedColumns: ["product_id", "organization_id"]
          },
          {
            foreignKeyName: "purchase_order_items_product_id_organization_id_fkey"
            columns: ["product_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      purchase_orders: {
        Row: {
          created_at: string
          created_by: string | null
          created_by_name: string | null
          id: string
          organization_id: string
          received_at: string | null
          received_by_name: string | null
          status: Database["public"]["Enums"]["purchase_order_status"]
          supplier_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          created_by_name?: string | null
          id?: string
          organization_id: string
          received_at?: string | null
          received_by_name?: string | null
          status?: Database["public"]["Enums"]["purchase_order_status"]
          supplier_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          created_by_name?: string | null
          id?: string
          organization_id?: string
          received_at?: string | null
          received_by_name?: string | null
          status?: Database["public"]["Enums"]["purchase_order_status"]
          supplier_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_orders_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_supplier_id_organization_id_fkey"
            columns: ["supplier_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "supplier_purchase_summaries"
            referencedColumns: ["supplier_id", "organization_id"]
          },
          {
            foreignKeyName: "purchase_orders_supplier_id_organization_id_fkey"
            columns: ["supplier_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      stock_entries: {
        Row: {
          created_at: string
          created_by: string | null
          entered_at: string
          expires_at: string | null
          financial_entry_id: string | null
          id: string
          ingredient_id: string
          organization_id: string
          payment_due_date: string | null
          previous_unit_cost: number | null
          quantity: number
          supplier_id: string | null
          total_cost: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          entered_at?: string
          expires_at?: string | null
          financial_entry_id?: string | null
          id?: string
          ingredient_id: string
          organization_id: string
          payment_due_date?: string | null
          previous_unit_cost?: number | null
          quantity: number
          supplier_id?: string | null
          total_cost: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          entered_at?: string
          expires_at?: string | null
          financial_entry_id?: string | null
          id?: string
          ingredient_id?: string
          organization_id?: string
          payment_due_date?: string | null
          previous_unit_cost?: number | null
          quantity?: number
          supplier_id?: string | null
          total_cost?: number
        }
        Relationships: [
          {
            foreignKeyName: "stock_entries_financial_entry_id_fkey"
            columns: ["financial_entry_id"]
            isOneToOne: false
            referencedRelation: "financial_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_entries_ingredient_id_organization_id_fkey"
            columns: ["ingredient_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "ingredients"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "stock_entries_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_entries_supplier_id_organization_id_fkey"
            columns: ["supplier_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "supplier_purchase_summaries"
            referencedColumns: ["supplier_id", "organization_id"]
          },
          {
            foreignKeyName: "stock_entries_supplier_id_organization_id_fkey"
            columns: ["supplier_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      stock_losses: {
        Row: {
          created_at: string
          created_by: string | null
          created_by_name: string | null
          id: string
          ingredient_id: string
          loss_date: string
          note: string | null
          organization_id: string
          quantity: number
          reason: Database["public"]["Enums"]["stock_loss_reason"]
          unit_cost: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          created_by_name?: string | null
          id?: string
          ingredient_id: string
          loss_date: string
          note?: string | null
          organization_id: string
          quantity: number
          reason: Database["public"]["Enums"]["stock_loss_reason"]
          unit_cost: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          created_by_name?: string | null
          id?: string
          ingredient_id?: string
          loss_date?: string
          note?: string | null
          organization_id?: string
          quantity?: number
          reason?: Database["public"]["Enums"]["stock_loss_reason"]
          unit_cost?: number
        }
        Relationships: [
          {
            foreignKeyName: "stock_losses_ingredient_id_organization_id_fkey"
            columns: ["ingredient_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "ingredients"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "stock_losses_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_movements: {
        Row: {
          created_at: string
          id: string
          ingredient_id: string
          order_id: string | null
          organization_id: string
          production_batch_id: string | null
          quantity: number
          stock_loss_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ingredient_id: string
          order_id?: string | null
          organization_id: string
          production_batch_id?: string | null
          quantity: number
          stock_loss_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          ingredient_id?: string
          order_id?: string | null
          organization_id?: string
          production_batch_id?: string | null
          quantity?: number
          stock_loss_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_ingredient_id_organization_id_fkey"
            columns: ["ingredient_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "ingredients"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "stock_movements_order_id_organization_id_fkey"
            columns: ["order_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "stock_movements_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_production_batch_id_fkey"
            columns: ["production_batch_id"]
            isOneToOne: false
            referencedRelation: "production_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_stock_loss_id_fkey"
            columns: ["stock_loss_id"]
            isOneToOne: false
            referencedRelation: "stock_losses"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_payments: {
        Row: {
          amount: number
          asaas_payment_id: string | null
          created_at: string
          id: string
          months: number
          note: string | null
          organization_id: string
          paid_until: string
          recorded_by: string | null
          reverted_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          asaas_payment_id?: string | null
          created_at?: string
          id?: string
          months?: number
          note?: string | null
          organization_id: string
          paid_until: string
          recorded_by?: string | null
          reverted_at?: string | null
        }
        Update: {
          amount?: number
          asaas_payment_id?: string | null
          created_at?: string
          id?: string
          months?: number
          note?: string | null
          organization_id?: string
          paid_until?: string
          recorded_by?: string | null
          reverted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subscription_payments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          asaas_billing_type: string | null
          asaas_customer_id: string | null
          asaas_subscription_id: string | null
          billing_cycle: Database["public"]["Enums"]["billing_cycle"]
          created_at: string
          monthly_price: number
          notes: string | null
          organization_id: string
          paid_until: string | null
          payment_reported_at: string | null
          plan: Database["public"]["Enums"]["subscription_plan"]
          trial_ends_at: string
          updated_at: string
          yearly_price: number
        }
        ComputedFields: never
        Insert: {
          asaas_billing_type?: string | null
          asaas_customer_id?: string | null
          asaas_subscription_id?: string | null
          billing_cycle?: Database["public"]["Enums"]["billing_cycle"]
          created_at?: string
          monthly_price: number
          notes?: string | null
          organization_id: string
          paid_until?: string | null
          payment_reported_at?: string | null
          plan?: Database["public"]["Enums"]["subscription_plan"]
          trial_ends_at: string
          updated_at?: string
          yearly_price?: number
        }
        Update: {
          asaas_billing_type?: string | null
          asaas_customer_id?: string | null
          asaas_subscription_id?: string | null
          billing_cycle?: Database["public"]["Enums"]["billing_cycle"]
          created_at?: string
          monthly_price?: number
          notes?: string | null
          organization_id?: string
          paid_until?: string | null
          payment_reported_at?: string | null
          plan?: Database["public"]["Enums"]["subscription_plan"]
          trial_ends_at?: string
          updated_at?: string
          yearly_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_products: {
        Row: {
          created_at: string
          id: string
          ingredient_id: string
          organization_id: string
          product_code: string
          supplier_id: string
          units_per_package: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ingredient_id: string
          organization_id: string
          product_code: string
          supplier_id: string
          units_per_package: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          ingredient_id?: string
          organization_id?: string
          product_code?: string
          supplier_id?: string
          units_per_package?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_products_ingredient_id_organization_id_fkey"
            columns: ["ingredient_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "ingredients"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "supplier_products_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_products_supplier_id_organization_id_fkey"
            columns: ["supplier_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "supplier_purchase_summaries"
            referencedColumns: ["supplier_id", "organization_id"]
          },
          {
            foreignKeyName: "supplier_products_supplier_id_organization_id_fkey"
            columns: ["supplier_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      suppliers: {
        Row: {
          contact_name: string | null
          created_at: string
          id: string
          name: string
          notes: string | null
          organization_id: string
          phone: string | null
          purchase_url: string | null
          supplied_items: string | null
          tax_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contact_name?: string | null
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          organization_id: string
          phone?: string | null
          purchase_url?: string | null
          supplied_items?: string | null
          tax_id?: string | null
          updated_at?: string
        }
        Update: {
          contact_name?: string | null
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          organization_id?: string
          phone?: string | null
          purchase_url?: string | null
          supplied_items?: string | null
          tax_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      task_completions: {
        Row: {
          completed_at: string
          completed_by: string | null
          completed_on: string
          id: string
          operator_name: string | null
          organization_id: string
          period_start: string
          task_id: string
          temperature: number | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          completed_by?: string | null
          completed_on: string
          id?: string
          operator_name?: string | null
          organization_id: string
          period_start: string
          task_id: string
          temperature?: number | null
        }
        Update: {
          completed_at?: string
          completed_by?: string | null
          completed_on?: string
          id?: string
          operator_name?: string | null
          organization_id?: string
          period_start?: string
          task_id?: string
          temperature?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "task_completions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_completions_task_id_organization_id_fkey"
            columns: ["task_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      task_lists: {
        Row: {
          created_at: string
          id: string
          name: string
          organization_id: string
          period: Database["public"]["Enums"]["task_period"] | null
          position: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          organization_id: string
          period?: Database["public"]["Enums"]["task_period"] | null
          position?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          organization_id?: string
          period?: Database["public"]["Enums"]["task_period"] | null
          position?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_lists_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          assigned_user_id: string | null
          created_at: string
          due_day: number | null
          due_weekday: number | null
          frequency: Database["public"]["Enums"]["task_frequency"]
          id: string
          instructions: string | null
          kind: Database["public"]["Enums"]["task_kind"]
          list_id: string
          max_temperature: number | null
          min_temperature: number | null
          organization_id: string
          position: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_user_id?: string | null
          created_at?: string
          due_day?: number | null
          due_weekday?: number | null
          frequency?: Database["public"]["Enums"]["task_frequency"]
          id?: string
          instructions?: string | null
          kind?: Database["public"]["Enums"]["task_kind"]
          list_id: string
          max_temperature?: number | null
          min_temperature?: number | null
          organization_id: string
          position?: number
          title: string
          updated_at?: string
        }
        Update: {
          assigned_user_id?: string | null
          created_at?: string
          due_day?: number | null
          due_weekday?: number | null
          frequency?: Database["public"]["Enums"]["task_frequency"]
          id?: string
          instructions?: string | null
          kind?: Database["public"]["Enums"]["task_kind"]
          list_id?: string
          max_temperature?: number | null
          min_temperature?: number | null
          organization_id?: string
          position?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_list_id_organization_id_fkey"
            columns: ["list_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "task_lists"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "tasks_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      time_punch_counters: {
        Row: {
          last_hash: string
          last_nsr: number
          organization_id: string
        }
        ComputedFields: never
        Insert: {
          last_hash?: string
          last_nsr?: number
          organization_id: string
        }
        Update: {
          last_hash?: string
          last_nsr?: number
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "time_punch_counters_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      time_punch_voids: {
        Row: {
          created_at: string
          id: string
          organization_id: string
          punch_id: string
          reason: string
          voided_by: string | null
          voided_by_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          organization_id: string
          punch_id: string
          reason: string
          voided_by?: string | null
          voided_by_name?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          organization_id?: string
          punch_id?: string
          reason?: string
          voided_by?: string | null
          voided_by_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "time_punch_voids_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_punch_voids_punch_id_organization_id_fkey"
            columns: ["punch_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "time_punches"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      time_punches: {
        Row: {
          created_at: string
          employee_id: string
          hash: string
          id: string
          nsr: number
          organization_id: string
          punched_at: string
          reason: string | null
          recorded_by: string | null
          recorded_by_name: string | null
          source: Database["public"]["Enums"]["time_punch_source"]
          work_date: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          employee_id: string
          hash: string
          id?: string
          nsr: number
          organization_id: string
          punched_at: string
          reason?: string | null
          recorded_by?: string | null
          recorded_by_name?: string | null
          source: Database["public"]["Enums"]["time_punch_source"]
          work_date: string
        }
        Update: {
          created_at?: string
          employee_id?: string
          hash?: string
          id?: string
          nsr?: number
          organization_id?: string
          punched_at?: string
          reason?: string | null
          recorded_by?: string | null
          recorded_by_name?: string | null
          source?: Database["public"]["Enums"]["time_punch_source"]
          work_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "time_punches_employee_id_organization_id_fkey"
            columns: ["employee_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "time_punches_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      work_schedule_days: {
        Row: {
          break_end: string | null
          break_start: string | null
          end_time: string
          id: string
          organization_id: string
          schedule_id: string
          start_time: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          break_end?: string | null
          break_start?: string | null
          end_time: string
          id?: string
          organization_id: string
          schedule_id: string
          start_time: string
          weekday: number
        }
        Update: {
          break_end?: string | null
          break_start?: string | null
          end_time?: string
          id?: string
          organization_id?: string
          schedule_id?: string
          start_time?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "work_schedule_days_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_schedule_days_schedule_id_organization_id_fkey"
            columns: ["schedule_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "work_schedules"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      work_schedules: {
        Row: {
          created_at: string
          daily_tolerance_minutes: number
          id: string
          mark_tolerance_minutes: number
          name: string
          organization_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          daily_tolerance_minutes?: number
          id?: string
          mark_tolerance_minutes?: number
          name: string
          organization_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          daily_tolerance_minutes?: number
          id?: string
          mark_tolerance_minutes?: number
          name?: string
          organization_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_schedules_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      customer_account_balances: {
        Row: {
          account_id: string | null
          balance: number | null
          last_entry_at: string | null
          organization_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "customer_accounts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      product_costs: {
        Row: {
          organization_id: string | null
          product_id: string | null
          unit_cost: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "products_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_purchase_summaries: {
        Row: {
          entry_count: number | null
          last_entry_at: string | null
          organization_id: string | null
          supplier_id: string | null
          total_spent: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "suppliers_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      accept_invitation: { Args: { p_token: string }; Returns: string }
      accept_online_order: {
        Args: { p_online_order_id: string }
        Returns: {
          customer_name: string
          order_id: string
        }[]
      }
      add_business_days: {
        Args: { p_date: string; p_days: number }
        Returns: string
      }
      add_cash_movement: {
        Args: {
          p_amount: number
          p_kind: Database["public"]["Enums"]["cash_movement_kind"]
          p_note: string
          p_organization_id: string
        }
        Returns: string
      }
      add_cash_withdrawal_attachments: {
        Args: {
          p_attachments: Json
          p_entry_id: string
          p_organization_id: string
        }
        Returns: undefined
      }
      add_manual_time_punch: {
        Args: {
          p_employee_id: string
          p_punched_at: string
          p_reason: string
          p_work_date: string
        }
        Returns: number
      }
      add_manual_time_punches: {
        Args: {
          p_employee_id: string
          p_punched_ats: string[]
          p_reason: string
          p_work_date: string
        }
        Returns: undefined
      }
      add_order_items: {
        Args: {
          p_items: Json
          p_note?: string
          p_order_id: string
          p_placed_at?: string
          p_request_id?: string
        }
        Returns: number
      }
      add_product_stock: {
        Args: {
          p_minimum_stock?: number
          p_payment_date?: string
          p_product_id: string
          p_quantity: number
          p_supplier_id?: string
          p_total_cost: number
        }
        Returns: number
      }
      adjust_ingredient_stock: {
        Args: { p_ingredient_id: string; p_quantity: number }
        Returns: undefined
      }
      adjust_loyalty_stamps: {
        Args: { p_customer_id: string; p_note: string; p_stamps: number }
        Returns: number
      }
      admin_delete_organization: {
        Args: { p_organization_id: string }
        Returns: string
      }
      admin_list_subscriptions: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_record_subscription_payment: {
        Args: {
          p_amount: number
          p_months: number
          p_note: string
          p_organization_id: string
        }
        Returns: string
      }
      admin_update_subscription: {
        Args: {
          p_billing_cycle: Database["public"]["Enums"]["billing_cycle"]
          p_monthly_price: number
          p_notes: string
          p_organization_id: string
          p_plan: Database["public"]["Enums"]["subscription_plan"]
          p_trial_ends_at: string
          p_yearly_price: number
        }
        Returns: undefined
      }
      append_time_punch: {
        Args: {
          p_employee_id: string
          p_organization_id: string
          p_punched_at: string
          p_reason: string
          p_source: Database["public"]["Enums"]["time_punch_source"]
          p_work_date: string
        }
        Returns: {
          created_at: string
          employee_id: string
          hash: string
          id: string
          nsr: number
          organization_id: string
          punched_at: string
          reason: string | null
          recorded_by: string | null
          recorded_by_name: string | null
          source: Database["public"]["Enums"]["time_punch_source"]
          work_date: string
        }
        SetofOptions: {
          from: "*"
          to: "time_punches"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      apply_employee_pin_hash: {
        Args: { p_employee_id: string; p_pin_hash: string }
        Returns: undefined
      }
      apply_loyalty_reward: {
        Args: {
          p_order_id: string
          p_phone: string
          p_product_name: string
          p_unit_price: number
        }
        Returns: undefined
      }
      apply_order_adjustments: {
        Args: {
          p_discount_type: string
          p_discount_value: number
          p_has_service_fee: boolean
          p_order_id: string
        }
        Returns: number
      }
      assert_payment_method_accepted: {
        Args: {
          p_method: Database["public"]["Enums"]["payment_method"]
          p_organization_id: string
        }
        Returns: undefined
      }
      blend_unit_cost: {
        Args: {
          p_added_cost: number
          p_added_quantity: number
          p_stock: number
          p_unit_cost: number
        }
        Returns: number
      }
      build_cash_session_summary: {
        Args: { p_session_id: string }
        Returns: Json
      }
      build_table_customer_name: {
        Args: { p_customer_name: string; p_table_number: number }
        Returns: string
      }
      can_attach_cash_withdrawal_document: {
        Args: { p_entry_id: string; p_organization_id: string }
        Returns: boolean
      }
      can_manage_storage_folder: {
        Args: { p_object_name: string }
        Returns: boolean
      }
      can_upload_cash_withdrawal_document: {
        Args: { p_object_name: string }
        Returns: boolean
      }
      cancel_order: { Args: { p_order_id: string }; Returns: undefined }
      cancel_paid_order: {
        Args: { p_order_id: string; p_pin?: string }
        Returns: string
      }
      cancel_purchase_order: {
        Args: { p_order_id: string }
        Returns: undefined
      }
      charge_customer_account: {
        Args: {
          p_account_id: string
          p_amount: number
          p_order_id: string
          p_organization_id: string
        }
        Returns: undefined
      }
      check_cancel_authorization: {
        Args: { p_organization_id: string; p_pin: string }
        Returns: string
      }
      choose_billing_cycle: {
        Args: {
          p_billing_cycle: Database["public"]["Enums"]["billing_cycle"]
          p_organization_id: string
        }
        Returns: undefined
      }
      choose_subscription_plan: {
        Args: {
          p_organization_id: string
          p_plan: Database["public"]["Enums"]["subscription_plan"]
        }
        Returns: undefined
      }
      close_cash_session: {
        Args: {
          p_counted_cash: number
          p_note: string
          p_organization_id: string
        }
        Returns: Json
      }
      close_stale_orders: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      complete_order_if_done: {
        Args: { p_order_id: string }
        Returns: undefined
      }
      count_day_punches: {
        Args: { p_employee_id: string; p_work_date: string }
        Returns: number
      }
      create_employee_pin: {
        Args: { p_employee_id: string; p_pin: string }
        Returns: undefined
      }
      create_ingredients: {
        Args: {
          p_ingredients: Json
          p_organization_id: string
          p_payment_date?: string
          p_supplier_id?: string
        }
        Returns: string
      }
      create_kitchen_ticket: {
        Args: {
          p_is_addition: boolean
          p_items: Json
          p_note: string
          p_order_id: string
          p_organization_id: string
        }
        Returns: string
      }
      create_organization: {
        Args: { p_name: string; p_slug: string }
        Returns: {
          accepted_payment_methods: Database["public"]["Enums"]["payment_method"][]
          address: string | null
          allows_negative_stock: boolean
          balance_started_at: string | null
          cielo_merchant_id: string | null
          created_at: string
          created_by: string | null
          credit_card_fee_percent: number
          credit_card_settlement_days: number
          debit_card_fee_percent: number
          debit_card_settlement_days: number
          hidden_modules: Database["public"]["Enums"]["app_module"][]
          id: string
          is_cancel_pin_enabled: boolean
          is_card_fee_passed_on: boolean
          is_customer_account_payment_enabled: boolean
          is_discount_enabled: boolean
          is_menu_published: boolean
          is_multiple_carts_enabled: boolean
          is_online_ordering_enabled: boolean
          is_order_tabs_enabled: boolean
          is_product_addons_enabled: boolean
          is_service_fee_enabled: boolean
          is_split_bill_enabled: boolean
          is_takeaway_enabled: boolean
          kitchen_late_minutes: number
          last_order_number: number
          last_queue_number: number
          menu_instagram: string | null
          menu_note: string | null
          menu_ordering_mode: string
          menu_tagline: string | null
          menu_title: string | null
          name: string
          opening_hours: NonNullable<Json>
          phone: string | null
          pix_fee_percent: number
          service_fee_percent: number
          slug: string
          takeaway_fee: number
          tax_id: string | null
          terms_accepted_at: string | null
          terms_accepted_by: string | null
          terms_version: string | null
          timezone: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "organizations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_preparation: {
        Args: {
          p_components: Json
          p_instructions?: string
          p_minimum_stock?: number
          p_name: string
          p_organization_id: string
          p_unit: Database["public"]["Enums"]["measure_unit"]
          p_yield_quantity: number
        }
        Returns: string
      }
      create_purchase_order: {
        Args: {
          p_items: Json
          p_organization_id: string
          p_supplier_id?: string
        }
        Returns: string
      }
      current_actor_name: {
        Args: { p_organization_id: string }
        Returns: string
      }
      current_operator_name: {
        Args: { p_organization_id: string }
        Returns: string
      }
      current_person_name: {
        Args: { p_organization_id: string }
        Returns: string
      }
      default_plan_price: {
        Args: { p_plan: Database["public"]["Enums"]["subscription_plan"] }
        Returns: number
      }
      default_plan_yearly_price: {
        Args: { p_plan: Database["public"]["Enums"]["subscription_plan"] }
        Returns: number
      }
      delete_account_charge: {
        Args: { p_entry_id: string }
        Returns: undefined
      }
      delete_customer_account: {
        Args: { p_account_id: string }
        Returns: undefined
      }
      delete_my_account: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      delete_preparation: {
        Args: { p_ingredient_id: string }
        Returns: undefined
      }
      deliver_offline_kitchen_ticket: {
        Args: { p_delivered_at: string; p_ticket_id: string }
        Returns: undefined
      }
      describe_payslip_payable: {
        Args: {
          p_payslip: Omit<
            Database["public"]["Tables"]["payslips"]["Row"],
            Database["public"]["Tables"]["payslips"]["ComputedFields"]
          >
        }
        Returns: string
      }
      get_account_balance: { Args: { p_account_id: string }; Returns: number }
      get_addons_total: { Args: { p_addons: Json }; Returns: number }
      get_available_loyalty_settings: {
        Args: { p_organization_id: string }
        Returns: {
          created_at: string
          is_enabled: boolean
          minimum_purchase: number
          organization_id: string
          reward_description: string
          stamps_required: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "loyalty_settings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      get_balance_sales_receipts: {
        Args: { p_organization_id: string; p_today: string }
        Returns: number
      }
      get_credit_card_closing_date: {
        Args: { p_closing_day: number; p_purchased_on: string }
        Returns: string
      }
      get_credit_card_closing_in_month: {
        Args: { p_closing_day: number; p_month: string }
        Returns: string
      }
      get_credit_card_due_date: {
        Args: { p_closing_date: string; p_due_day: number }
        Returns: string
      }
      get_financial_account_balance: {
        Args: { p_account_id: string; p_today: string }
        Returns: number
      }
      get_financial_analysis: {
        Args: {
          p_from: string
          p_horizon_days: number
          p_organization_id: string
          p_to: string
        }
        Returns: Json
      }
      get_financial_overview: {
        Args: { p_from: string; p_organization_id: string; p_to: string }
        Returns: Json
      }
      get_income_statement: {
        Args: { p_from: string; p_organization_id: string; p_to: string }
        Returns: Json
      }
      get_invitation: {
        Args: { p_token: string }
        Returns: {
          invitee_name: string
          organization_name: string
          status: string
        }[]
      }
      get_loyalty_balance: { Args: { p_customer_id: string }; Returns: number }
      get_online_order_status: {
        Args: { p_online_order_id: string }
        Returns: Json
      }
      get_open_cash_session: {
        Args: { p_organization_id: string }
        Returns: Json
      }
      get_open_weekdays: {
        Args: { p_organization_id: string }
        Returns: number[]
      }
      get_opening_status: {
        Args: {
          p_organization: Omit<
            Database["public"]["Tables"]["organizations"]["Row"],
            Database["public"]["Tables"]["organizations"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      get_payment_fee_percent: {
        Args: {
          p_method: Database["public"]["Enums"]["payment_method"]
          p_organization_id: string
        }
        Returns: number
      }
      get_payment_surcharge: {
        Args: {
          p_amount: number
          p_fee_percent: number
          p_organization_id: string
        }
        Returns: number
      }
      get_pending_receivables: {
        Args: { p_organization_id: string; p_today: string }
        Returns: Json
      }
      get_public_loyalty_program: { Args: { p_slug: string }; Returns: Json }
      get_public_loyalty_status: {
        Args: { p_phone: string; p_slug: string }
        Returns: Json
      }
      get_public_menu: { Args: { p_slug: string }; Returns: Json }
      get_reported_balance: {
        Args: { p_organization_id: string }
        Returns: number
      }
      get_reserve_movement_signed_amount: {
        Args: {
          p_amount: number
          p_kind: Database["public"]["Enums"]["financial_reserve_movement_kind"]
        }
        Returns: number
      }
      get_sales_receipts: {
        Args: { p_from: string; p_organization_id: string; p_to: string }
        Returns: number
      }
      get_sales_report: {
        Args: {
          p_from?: string
          p_organization_id: string
          p_period?: Database["public"]["Enums"]["sales_report_period"]
          p_to?: string
        }
        Returns: Json
      }
      grant_module_to_settings_members: {
        Args: {
          p_module: Database["public"]["Enums"]["app_module"]
          p_organization_id: string
        }
        Returns: undefined
      }
      has_any_module_access: {
        Args: {
          p_modules: Database["public"]["Enums"]["app_module"][]
          p_organization_id: string
        }
        Returns: boolean
      }
      has_loyalty_stamp_today: {
        Args: { p_customer_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          org_id: string
          roles: Database["public"]["Enums"]["member_role"][]
        }
        Returns: boolean
      }
      import_purchase_invoice: {
        Args: { p_invoice: Json; p_organization_id: string }
        Returns: string
      }
      is_accepting_online_orders: {
        Args: {
          p_organization: Omit<
            Database["public"]["Tables"]["organizations"]["Row"],
            Database["public"]["Tables"]["organizations"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      is_customer_name_in_use: {
        Args: { p_customer_name: string; p_organization_id: string }
        Returns: boolean
      }
      is_kitchen_enabled: {
        Args: { p_organization_id: string }
        Returns: boolean
      }
      is_member: { Args: { org_id: string }; Returns: boolean }
      is_platform_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_primary_owner: { Args: { org_id: string }; Returns: boolean }
      list_cash_sessions: {
        Args: {
          p_end_date: string
          p_organization_id: string
          p_start_date: string
        }
        Returns: Json
      }
      list_loyalty_customers: {
        Args: { p_organization_id: string }
        Returns: {
          balance: number
          created_at: string
          id: string
          last_visit_at: string
          name: string
          phone: string
          total_earned: number
          total_redeemed: number
        }[]
      }
      list_my_owned_organizations: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          name: string
        }[]
      }
      list_organization_members: {
        Args: { p_organization_id: string }
        Returns: {
          allowed_modules: Database["public"]["Enums"]["app_module"][]
          can_access_settings: boolean
          created_at: string
          email: string
          full_name: string
          has_owner_access: boolean
          role: Database["public"]["Enums"]["member_role"]
          user_id: string
        }[]
      }
      list_time_clock_employees: {
        Args: { p_organization_id: string }
        Returns: {
          has_pin: boolean
          id: string
          job_title: string
          name: string
        }[]
      }
      lock_open_order: {
        Args: { p_order_id: string }
        Returns: {
          amount_received: number | null
          canceled_at: string | null
          canceled_by: string | null
          created_at: string
          created_by: string | null
          created_by_operator_name: string | null
          customer_account_id: string | null
          customer_name: string | null
          discount_amount: number
          discount_type: string | null
          discount_value: number | null
          discounted_by: string | null
          id: string
          is_takeaway: boolean
          loyalty_reward_amount: number
          loyalty_reward_product_name: string | null
          note: string | null
          number: number
          organization_id: string
          paid_at: string | null
          paid_by: string | null
          paid_by_operator_name: string | null
          payment_method: Database["public"]["Enums"]["payment_method"] | null
          queue_number: number | null
          service_fee_amount: number
          service_fee_percent: number | null
          status: Database["public"]["Enums"]["order_status"]
          subtotal: number
          table_number: number | null
          takeaway_fee: number
          total: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      max_day_punches: { Args: Record<PropertyKey, never>; Returns: number }
      move_order_stock: {
        Args: {
          p_allow_negative?: boolean
          p_is_return: boolean
          p_items: Json
          p_order_id: string
          p_organization_id: string
        }
        Returns: undefined
      }
      normalize_addon_ids: { Args: { p_addon_ids: Json }; Returns: string[] }
      normalize_order_payments: {
        Args: {
          p_amount_received: number
          p_customer_account_id: string
          p_payment_method: Database["public"]["Enums"]["payment_method"]
          p_payments: Json
        }
        Returns: Json
      }
      open_cash_session: {
        Args: { p_opening_amount: number; p_organization_id: string }
        Returns: string
      }
      organization_today: {
        Args: { p_organization_id: string }
        Returns: string
      }
      pay_order: {
        Args: {
          p_amount_received?: number
          p_customer_account_id?: string
          p_discount_type?: string
          p_discount_value?: number
          p_has_service_fee?: boolean
          p_loyalty_phone?: string
          p_loyalty_reward_product_id?: string
          p_order_id: string
          p_payment_method?: Database["public"]["Enums"]["payment_method"]
          p_payments?: Json
        }
        Returns: number
      }
      place_online_order: {
        Args: {
          p_customer_name: string
          p_device_id: string
          p_items: Json
          p_note?: string
          p_online_order_id: string
          p_slug: string
        }
        Returns: string
      }
      place_order: {
        Args: {
          p_amount_received?: number
          p_customer_account_id?: string
          p_customer_name?: string
          p_discount_type?: string
          p_discount_value?: number
          p_has_service_fee?: boolean
          p_is_takeaway?: boolean
          p_items: Json
          p_loyalty_phone?: string
          p_loyalty_reward_product_id?: string
          p_note?: string
          p_organization_id: string
          p_payment_method?: Database["public"]["Enums"]["payment_method"]
          p_payments?: Json
          p_placed_at?: string
          p_queue_number?: number
          p_request_id?: string
          p_send_to_kitchen?: boolean
        }
        Returns: {
          order_id: string
          order_number: number
          order_total: number
        }[]
      }
      place_waiter_order: {
        Args: {
          p_customer_name: string
          p_items: Json
          p_note?: string
          p_organization_id: string
          p_table_number: number
        }
        Returns: string
      }
      receive_purchase_order: {
        Args: { p_items: Json; p_order_id: string; p_payment_due_date?: string }
        Returns: number
      }
      record_asaas_payment: {
        Args: {
          p_amount: number
          p_asaas_payment_id: string
          p_asaas_subscription_id: string
        }
        Returns: undefined
      }
      record_loyalty_purchase: {
        Args: { p_name?: string; p_order_id: string; p_phone: string }
        Returns: number
      }
      record_order_payments: {
        Args: {
          p_order_id: string
          p_organization_id: string
          p_paid_at: string
          p_payments: Json
          p_total: number
        }
        Returns: undefined
      }
      recurrence_step: {
        Args: {
          p_frequency: Database["public"]["Enums"]["recurrence_frequency"]
          p_index: number
        }
        Returns: string
      }
      redeem_loyalty_reward: {
        Args: { p_customer_id: string }
        Returns: number
      }
      register_account_payment: {
        Args: {
          p_account_id: string
          p_amount: number
          p_note?: string
          p_payment_method: Database["public"]["Enums"]["payment_method"]
        }
        Returns: number
      }
      register_production: {
        Args: {
          p_batches: number
          p_ingredient_id: string
          p_produced_quantity?: number
        }
        Returns: {
          batch_id: string
          produced_quantity: number
          total_cost: number
        }[]
      }
      register_stock_loss: {
        Args: {
          p_ingredient_id: string
          p_note?: string
          p_organization_id: string
          p_quantity: number
          p_reason: Database["public"]["Enums"]["stock_loss_reason"]
          p_total_value?: number
        }
        Returns: string
      }
      register_time_punch: {
        Args: { p_employee_id: string; p_pin: string }
        Returns: Json
      }
      reject_online_order: {
        Args: { p_online_order_id: string }
        Returns: undefined
      }
      release_order_queue_number: {
        Args: { p_organization_id: string; p_queue_number: number }
        Returns: undefined
      }
      remove_credit_card_charges: {
        Args: { p_entry_id: string }
        Returns: undefined
      }
      remove_member: {
        Args: { p_organization_id: string; p_user_id: string }
        Returns: undefined
      }
      remove_order_item: {
        Args: { p_order_item_id: string; p_quantity?: number }
        Returns: number
      }
      rename_order_customer: {
        Args: { p_customer_name: string; p_order_id: string }
        Returns: undefined
      }
      reopen_order: {
        Args: { p_order_id: string; p_pin?: string }
        Returns: string
      }
      reorder_products: {
        Args: { p_organization_id: string; p_product_ids: string[] }
        Returns: undefined
      }
      report_subscription_payment: {
        Args: { p_organization_id: string }
        Returns: undefined
      }
      reserve_order_queue_number: {
        Args: { p_organization_id: string }
        Returns: number
      }
      reset_person_pin: { Args: { p_employee_id: string }; Returns: undefined }
      resolve_item_addons: {
        Args: {
          p_addon_ids: string[]
          p_allow_inactive: boolean
          p_organization_id: string
          p_product_id: string
        }
        Returns: Json
      }
      resolve_offline_customer_name: {
        Args: { p_customer_name: string; p_organization_id: string }
        Returns: string
      }
      return_order_stock: {
        Args: { p_order_id: string; p_organization_id: string }
        Returns: undefined
      }
      revert_asaas_payment: {
        Args: { p_asaas_payment_id: string }
        Returns: undefined
      }
      save_asaas_customer: {
        Args: { p_customer_id: string; p_organization_id: string }
        Returns: undefined
      }
      save_asaas_subscription: {
        Args: {
          p_billing_type: string
          p_customer_id: string
          p_organization_id: string
          p_subscription_id: string
        }
        Returns: undefined
      }
      save_customer_account: {
        Args: {
          p_account_id?: string
          p_credit_limit?: number
          p_is_active?: boolean
          p_name: string
          p_note?: string
          p_organization_id: string
          p_phone?: string
        }
        Returns: string
      }
      save_ingredient_label_defaults: {
        Args: {
          p_ingredient_id: string
          p_shelf_life_hours: number
          p_storage: Database["public"]["Enums"]["storage_condition"]
        }
        Returns: undefined
      }
      save_prepared_recipe: {
        Args: {
          p_components: Json
          p_ingredient_id: string
          p_instructions?: string
          p_is_prepared: boolean
          p_yield_quantity: number
        }
        Returns: undefined
      }
      save_product: {
        Args: {
          p_addon_ids: string[]
          p_category_id?: string
          p_daily_luck_weekdays?: number[]
          p_image_url?: string
          p_initial_payment_date?: string
          p_initial_total_cost?: number
          p_is_active: boolean
          p_is_daily_luck?: boolean
          p_is_on_menu: boolean
          p_menu_description?: string
          p_menu_detail?: string
          p_minimum_stock?: number
          p_name: string
          p_organization_id: string
          p_price: number
          p_product_id?: string
          p_recipe: Json
          p_stock_quantity?: number
          p_supplier_id?: string
        }
        Returns: string
      }
      set_cancel_pin: {
        Args: { p_organization_id: string; p_pin: string }
        Returns: undefined
      }
      set_kitchen_ticket_status: {
        Args: {
          p_status: Database["public"]["Enums"]["kitchen_ticket_status"]
          p_ticket_id: string
        }
        Returns: undefined
      }
      set_online_order_phone: {
        Args: {
          p_device_id: string
          p_online_order_id: string
          p_phone: string
        }
        Returns: undefined
      }
      set_opening_balance: {
        Args: { p_amount: number; p_organization_id: string }
        Returns: undefined
      }
      set_order_table: {
        Args: { p_order_id: string; p_table_number: number }
        Returns: undefined
      }
      set_product_addons: {
        Args: { p_addon_ids: string[]; p_product_id: string }
        Returns: undefined
      }
      set_task_done: {
        Args: { p_is_done: boolean; p_task_id: string; p_temperature?: number }
        Returns: undefined
      }
      settle_order: {
        Args: {
          p_order_id: string
          p_organization_id: string
          p_paid_at: string
          p_payments: Json
          p_total: number
        }
        Returns: undefined
      }
      sync_credit_card_invoice: {
        Args: { p_closing_date: string; p_credit_card_id: string }
        Returns: undefined
      }
      sync_financial_recurrences: {
        Args: { p_organization_id: string; p_until: string }
        Returns: undefined
      }
      task_period_start: {
        Args: {
          p_day: string
          p_frequency: Database["public"]["Enums"]["task_frequency"]
        }
        Returns: string
      }
      undo_stock_purchase: { Args: { p_entry_id: string }; Returns: number }
      update_member_access: {
        Args: {
          p_allowed_modules: Database["public"]["Enums"]["app_module"][]
          p_can_access_settings: boolean
          p_full_name: string
          p_has_owner_access?: boolean
          p_organization_id: string
          p_user_id: string
        }
        Returns: undefined
      }
      update_preparation: {
        Args: {
          p_components: Json
          p_ingredient_id: string
          p_instructions?: string
          p_minimum_stock?: number
          p_name: string
          p_yield_quantity: number
        }
        Returns: undefined
      }
      update_product_stock_settings: {
        Args: {
          p_counted_quantity?: number
          p_is_stock_tracked: boolean
          p_minimum_stock: number
          p_payment_date?: string
          p_product_id: string
          p_quantity?: number
          p_supplier_id?: string
          p_total_cost?: number
        }
        Returns: number
      }
      update_stock_loss: {
        Args: {
          p_loss_id: string
          p_note?: string
          p_quantity: number
          p_reason: Database["public"]["Enums"]["stock_loss_reason"]
          p_total_value?: number
        }
        Returns: undefined
      }
      void_time_punch: {
        Args: { p_punch_id: string; p_reason: string }
        Returns: undefined
      }
    }
    Enums: {
      account_entry_kind: "charge" | "payment"
      app_module:
        | "pos"
        | "order_tabs"
        | "kitchen"
        | "customer_accounts"
        | "tasks"
        | "categories"
        | "products"
        | "ingredients"
        | "suppliers"
        | "sales_report"
        | "time_clock"
        | "employees"
        | "payroll"
        | "finance"
        | "dashboard"
        | "loyalty"
        | "documents"
        | "cash_register"
      billing_cycle: "monthly" | "yearly"
      cash_movement_kind: "withdrawal" | "supply"
      document_kind:
        | "company_registration"
        | "tax_registration"
        | "operating_license"
        | "health_license"
        | "fire_certificate"
        | "lease_agreement"
        | "digital_certificate"
        | "other"
      dre_group:
        | "revenue"
        | "other_income"
        | "sales_deductions"
        | "cost_of_goods"
        | "packaging"
        | "personnel"
        | "occupancy"
        | "marketing"
        | "administrative"
        | "financial"
        | "investment"
      employment_type: "clt" | "apprentice" | "intern"
      expense_payment_method:
        | "pix"
        | "boleto"
        | "debit_card"
        | "credit_card"
        | "bank_transfer"
        | "cash"
      financial_account_kind:
        | "cash"
        | "bank"
        | "card_acquirer"
        | "digital_wallet"
      financial_entry_kind: "income" | "expense"
      financial_entry_source:
        | "manual"
        | "sales"
        | "sales_fee"
        | "customer_payments"
        | "customer_payments_fee"
        | "stock_purchase"
        | "payroll_salary"
        | "payroll_fgts"
        | "payroll_taxes"
      financial_reserve_kind: "cdb" | "treasury" | "savings" | "fund" | "other"
      financial_reserve_movement_kind:
        | "initial"
        | "deposit"
        | "withdrawal"
        | "yield"
      kitchen_ticket_status: "waiting" | "preparing" | "ready" | "delivered"
      loyalty_transaction_kind: "earn" | "redeem" | "adjust"
      measure_unit: "unit" | "g" | "kg" | "ml" | "l"
      member_role: "owner" | "manager" | "cashier" | "kitchen" | "waiter"
      online_order_status: "pending" | "accepted" | "rejected"
      order_status: "in_kitchen" | "ready" | "completed" | "canceled"
      overtime_policy: "paid" | "hour_bank" | "absences_only"
      payment_method:
        | "cash"
        | "pix"
        | "credit_card"
        | "debit_card"
        | "customer_account"
      payslip_kind:
        | "monthly"
        | "vacation"
        | "thirteenth_first"
        | "thirteenth_second"
      payslip_status: "draft" | "issued"
      purchase_order_status: "pending" | "received" | "canceled"
      recurrence_frequency:
        | "weekly"
        | "biweekly"
        | "monthly"
        | "bimonthly"
        | "quarterly"
        | "semiannual"
        | "yearly"
      salary_payment_rule: "fifth_business_day" | "last_day" | "fixed_day"
      sales_report_period:
        | "today"
        | "yesterday"
        | "last_7_days"
        | "last_30_days"
        | "this_month"
        | "last_month"
      stock_loss_reason:
        | "expired"
        | "spoiled"
        | "preparation_error"
        | "dropped"
        | "other"
      storage_condition: "room_temperature" | "refrigerated" | "frozen"
      subscription_plan: "essential" | "management" | "complete"
      task_frequency: "daily" | "weekly" | "monthly"
      task_kind: "check" | "temperature"
      task_period:
        | "opening"
        | "service"
        | "closing"
        | "cleaning"
        | "food_safety"
      time_off_kind:
        | "medical_certificate"
        | "vacation"
        | "day_off"
        | "justified_absence"
        | "unjustified_absence"
      time_punch_source: "clock" | "manual"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      account_entry_kind: ["charge", "payment"],
      app_module: [
        "pos",
        "order_tabs",
        "kitchen",
        "customer_accounts",
        "tasks",
        "categories",
        "products",
        "ingredients",
        "suppliers",
        "sales_report",
        "time_clock",
        "employees",
        "payroll",
        "finance",
        "dashboard",
        "loyalty",
        "documents",
        "cash_register",
      ],
      billing_cycle: ["monthly", "yearly"],
      cash_movement_kind: ["withdrawal", "supply"],
      document_kind: [
        "company_registration",
        "tax_registration",
        "operating_license",
        "health_license",
        "fire_certificate",
        "lease_agreement",
        "digital_certificate",
        "other",
      ],
      dre_group: [
        "revenue",
        "other_income",
        "sales_deductions",
        "cost_of_goods",
        "packaging",
        "personnel",
        "occupancy",
        "marketing",
        "administrative",
        "financial",
        "investment",
      ],
      employment_type: ["clt", "apprentice", "intern"],
      expense_payment_method: [
        "pix",
        "boleto",
        "debit_card",
        "credit_card",
        "bank_transfer",
        "cash",
      ],
      financial_account_kind: [
        "cash",
        "bank",
        "card_acquirer",
        "digital_wallet",
      ],
      financial_entry_kind: ["income", "expense"],
      financial_entry_source: [
        "manual",
        "sales",
        "sales_fee",
        "customer_payments",
        "customer_payments_fee",
        "stock_purchase",
        "payroll_salary",
        "payroll_fgts",
        "payroll_taxes",
      ],
      financial_reserve_kind: ["cdb", "treasury", "savings", "fund", "other"],
      financial_reserve_movement_kind: [
        "initial",
        "deposit",
        "withdrawal",
        "yield",
      ],
      kitchen_ticket_status: ["waiting", "preparing", "ready", "delivered"],
      loyalty_transaction_kind: ["earn", "redeem", "adjust"],
      measure_unit: ["unit", "g", "kg", "ml", "l"],
      member_role: ["owner", "manager", "cashier", "kitchen", "waiter"],
      online_order_status: ["pending", "accepted", "rejected"],
      order_status: ["in_kitchen", "ready", "completed", "canceled"],
      overtime_policy: ["paid", "hour_bank", "absences_only"],
      payment_method: [
        "cash",
        "pix",
        "credit_card",
        "debit_card",
        "customer_account",
      ],
      payslip_kind: [
        "monthly",
        "vacation",
        "thirteenth_first",
        "thirteenth_second",
      ],
      payslip_status: ["draft", "issued"],
      purchase_order_status: ["pending", "received", "canceled"],
      recurrence_frequency: [
        "weekly",
        "biweekly",
        "monthly",
        "bimonthly",
        "quarterly",
        "semiannual",
        "yearly",
      ],
      salary_payment_rule: ["fifth_business_day", "last_day", "fixed_day"],
      sales_report_period: [
        "today",
        "yesterday",
        "last_7_days",
        "last_30_days",
        "this_month",
        "last_month",
      ],
      stock_loss_reason: [
        "expired",
        "spoiled",
        "preparation_error",
        "dropped",
        "other",
      ],
      storage_condition: ["room_temperature", "refrigerated", "frozen"],
      subscription_plan: ["essential", "management", "complete"],
      task_frequency: ["daily", "weekly", "monthly"],
      task_kind: ["check", "temperature"],
      task_period: ["opening", "service", "closing", "cleaning", "food_safety"],
      time_off_kind: [
        "medical_certificate",
        "vacation",
        "day_off",
        "justified_absence",
        "unjustified_absence",
      ],
      time_punch_source: ["clock", "manual"],
    },
  },
} as const
