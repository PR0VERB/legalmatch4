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
      audit_logs: {
        Row: {
          action: string
          compliance_category: string | null
          created_at: string
          error_message: string | null
          id: string
          ip_address: unknown | null
          new_values: Json | null
          old_values: Json | null
          resource_id: string | null
          resource_type: string
          retention_period: unknown | null
          success: boolean | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          compliance_category?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          ip_address?: unknown | null
          new_values?: Json | null
          old_values?: Json | null
          resource_id?: string | null
          resource_type: string
          retention_period?: unknown | null
          success?: boolean | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          compliance_category?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          ip_address?: unknown | null
          new_values?: Json | null
          old_values?: Json | null
          resource_id?: string | null
          resource_type?: string
          retention_period?: unknown | null
          success?: boolean | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      chat_sessions: {
        Row: {
          consultation_id: string
          created_at: string
          id: string
          is_active: boolean | null
          last_message_at: string | null
          last_message_id: string | null
          lawyer_id: string
          lawyer_unread_count: number | null
          updated_at: string
          user_id: string
          user_unread_count: number | null
        }
        Insert: {
          consultation_id: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          last_message_at?: string | null
          last_message_id?: string | null
          lawyer_id: string
          lawyer_unread_count?: number | null
          updated_at?: string
          user_id: string
          user_unread_count?: number | null
        }
        Update: {
          consultation_id?: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          last_message_at?: string | null
          last_message_id?: string | null
          lawyer_id?: string
          lawyer_unread_count?: number | null
          updated_at?: string
          user_id?: string
          user_unread_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_sessions_consultation_id_fkey"
            columns: ["consultation_id"]
            isOneToOne: true
            referencedRelation: "consultations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_sessions_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      consultation_analytics: {
        Row: {
          booking_to_consultation_hours: number | null
          client_retention_likelihood: number | null
          client_satisfaction_score: number | null
          consultation_duration_actual: number | null
          consultation_id: string
          created_at: string
          follow_up_required: boolean | null
          id: string
          lawyer_preparation_time: number | null
          outcome_category: string | null
          resolution_type: string | null
          revenue_impact: number | null
          updated_at: string
        }
        Insert: {
          booking_to_consultation_hours?: number | null
          client_retention_likelihood?: number | null
          client_satisfaction_score?: number | null
          consultation_duration_actual?: number | null
          consultation_id: string
          created_at?: string
          follow_up_required?: boolean | null
          id?: string
          lawyer_preparation_time?: number | null
          outcome_category?: string | null
          resolution_type?: string | null
          revenue_impact?: number | null
          updated_at?: string
        }
        Update: {
          booking_to_consultation_hours?: number | null
          client_retention_likelihood?: number | null
          client_satisfaction_score?: number | null
          consultation_duration_actual?: number | null
          consultation_id?: string
          created_at?: string
          follow_up_required?: boolean | null
          id?: string
          lawyer_preparation_time?: number | null
          outcome_category?: string | null
          resolution_type?: string | null
          revenue_impact?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "consultation_analytics_consultation_id_fkey"
            columns: ["consultation_id"]
            isOneToOne: true
            referencedRelation: "consultations"
            referencedColumns: ["id"]
          }
        ]
      }
      consultation_notes: {
        Row: {
          author_id: string
          consultation_id: string
          content: string
          created_at: string
          id: string
          is_private: boolean | null
          note_type: string | null
          updated_at: string
        }
        Insert: {
          author_id: string
          consultation_id: string
          content: string
          created_at?: string
          id?: string
          is_private?: boolean | null
          note_type?: string | null
          updated_at?: string
        }
        Update: {
          author_id?: string
          consultation_id?: string
          content?: string
          created_at?: string
          id?: string
          is_private?: boolean | null
          note_type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "consultation_notes_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultation_notes_consultation_id_fkey"
            columns: ["consultation_id"]
            isOneToOne: false
            referencedRelation: "consultations"
            referencedColumns: ["id"]
          }
        ]
      }
      consultations: {
        Row: {
          cancelled_at: string | null
          cancelled_by: string | null
          cancellation_reason: string | null
          completed_at: string | null
          created_at: string
          duration: number | null
          fee: number
          id: string
          lawyer_id: string
          location_address: string | null
          meeting_link: string | null
          meeting_type: string | null
          notes: string | null
          payment_id: string | null
          payment_status: string | null
          private_notes: string | null
          query_id: string | null
          scheduled_at: string
          status: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          cancelled_at?: string | null
          cancelled_by?: string | null
          cancellation_reason?: string | null
          completed_at?: string | null
          created_at?: string
          duration?: number | null
          fee: number
          id?: string
          lawyer_id: string
          location_address?: string | null
          meeting_link?: string | null
          meeting_type?: string | null
          notes?: string | null
          payment_id?: string | null
          payment_status?: string | null
          private_notes?: string | null
          query_id?: string | null
          scheduled_at: string
          status?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cancelled_at?: string | null
          cancelled_by?: string | null
          cancellation_reason?: string | null
          completed_at?: string | null
          created_at?: string
          duration?: number | null
          fee?: number
          id?: string
          lawyer_id?: string
          location_address?: string | null
          meeting_link?: string | null
          meeting_type?: string | null
          notes?: string | null
          payment_id?: string | null
          payment_status?: string | null
          private_notes?: string | null
          query_id?: string | null
          scheduled_at?: string
          status?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "consultations_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultations_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultations_query_id_fkey"
            columns: ["query_id"]
            isOneToOne: false
            referencedRelation: "legal_queries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      dispute_messages: {
        Row: {
          attachments: Json | null
          author_id: string
          content: string
          created_at: string
          dispute_id: string
          id: string
          is_internal: boolean | null
        }
        Insert: {
          attachments?: Json | null
          author_id: string
          content: string
          created_at?: string
          dispute_id: string
          id?: string
          is_internal?: boolean | null
        }
        Update: {
          attachments?: Json | null
          author_id?: string
          content?: string
          created_at?: string
          dispute_id?: string
          id?: string
          is_internal?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "dispute_messages_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dispute_messages_dispute_id_fkey"
            columns: ["dispute_id"]
            isOneToOne: false
            referencedRelation: "disputes"
            referencedColumns: ["id"]
          }
        ]
      }
      disputes: {
        Row: {
          assigned_to: string | null
          consultation_id: string
          created_at: string
          description: string
          dispute_type: string
          id: string
          lawyer_id: string
          priority: string | null
          resolution: string | null
          resolution_type: string | null
          resolved_at: string | null
          resolved_by: string | null
          status: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          assigned_to?: string | null
          consultation_id: string
          created_at?: string
          description: string
          dispute_type: string
          id?: string
          lawyer_id: string
          priority?: string | null
          resolution?: string | null
          resolution_type?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          assigned_to?: string | null
          consultation_id?: string
          created_at?: string
          description?: string
          dispute_type?: string
          id?: string
          lawyer_id?: string
          priority?: string | null
          resolution?: string | null
          resolution_type?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "disputes_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_consultation_id_fkey"
            columns: ["consultation_id"]
            isOneToOne: false
            referencedRelation: "consultations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      earning_transactions: {
        Row: {
          consultation_id: string
          created_at: string
          gross_amount: number
          id: string
          lawyer_id: string
          net_amount: number
          payment_id: string
          payout_date: string | null
          payout_id: string | null
          platform_fee: number
          platform_fee_rate: number | null
          status: string | null
          tax_withheld: number | null
        }
        Insert: {
          consultation_id: string
          created_at?: string
          gross_amount: number
          id?: string
          lawyer_id: string
          net_amount: number
          payment_id: string
          payout_date?: string | null
          payout_id?: string | null
          platform_fee: number
          platform_fee_rate?: number | null
          status?: string | null
          tax_withheld?: number | null
        }
        Update: {
          consultation_id?: string
          created_at?: string
          gross_amount?: number
          id?: string
          lawyer_id?: string
          net_amount?: number
          payment_id?: string
          payout_date?: string | null
          payout_id?: string | null
          platform_fee?: number
          platform_fee_rate?: number | null
          status?: string | null
          tax_withheld?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "earning_transactions_consultation_id_fkey"
            columns: ["consultation_id"]
            isOneToOne: false
            referencedRelation: "consultations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "earning_transactions_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "earning_transactions_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          }
        ]
      }
      email_templates: {
        Row: {
          created_at: string
          created_by: string | null
          html_content: string
          id: string
          is_active: boolean | null
          name: string
          subject: string
          template_key: string
          text_content: string
          updated_at: string
          variables: Json | null
          version: number | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          html_content: string
          id?: string
          is_active?: boolean | null
          name: string
          subject: string
          template_key: string
          text_content: string
          updated_at?: string
          variables?: Json | null
          version?: number | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          html_content?: string
          id?: string
          is_active?: boolean | null
          name?: string
          subject?: string
          template_key?: string
          text_content?: string
          updated_at?: string
          variables?: Json | null
          version?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "email_templates_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      file_access_logs: {
        Row: {
          access_type: string
          accessed_at: string
          accessed_by: string
          failure_reason: string | null
          file_upload_id: string
          id: string
          ip_address: unknown | null
          success: boolean | null
          user_agent: string | null
        }
        Insert: {
          access_type: string
          accessed_at?: string
          accessed_by: string
          failure_reason?: string | null
          file_upload_id: string
          id?: string
          ip_address?: unknown | null
          success?: boolean | null
          user_agent?: string | null
        }
        Update: {
          access_type?: string
          accessed_at?: string
          accessed_by?: string
          failure_reason?: string | null
          file_upload_id?: string
          id?: string
          ip_address?: unknown | null
          success?: boolean | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "file_access_logs_accessed_by_fkey"
            columns: ["accessed_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "file_access_logs_file_upload_id_fkey"
            columns: ["file_upload_id"]
            isOneToOne: false
            referencedRelation: "file_uploads"
            referencedColumns: ["id"]
          }
        ]
      }
      file_sharing: {
        Row: {
          access_count: number | null
          consultation_id: string | null
          created_at: string
          expires_at: string | null
          file_upload_id: string
          id: string
          is_active: boolean | null
          max_access_count: number | null
          permission_type: string | null
          shared_by: string
          shared_with: string | null
        }
        Insert: {
          access_count?: number | null
          consultation_id?: string | null
          created_at?: string
          expires_at?: string | null
          file_upload_id: string
          id?: string
          is_active?: boolean | null
          max_access_count?: number | null
          permission_type?: string | null
          shared_by: string
          shared_with?: string | null
        }
        Update: {
          access_count?: number | null
          consultation_id?: string | null
          created_at?: string
          expires_at?: string | null
          file_upload_id?: string
          id?: string
          is_active?: boolean | null
          max_access_count?: number | null
          permission_type?: string | null
          shared_by?: string
          shared_with?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "file_sharing_consultation_id_fkey"
            columns: ["consultation_id"]
            isOneToOne: false
            referencedRelation: "consultations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "file_sharing_file_upload_id_fkey"
            columns: ["file_upload_id"]
            isOneToOne: false
            referencedRelation: "file_uploads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "file_sharing_shared_by_fkey"
            columns: ["shared_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "file_sharing_shared_with_fkey"
            columns: ["shared_with"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      file_uploads: {
        Row: {
          consultation_id: string | null
          created_at: string
          encryption_key_id: string | null
          expires_at: string | null
          file_name: string
          file_path: string
          file_size: number
          file_url: string | null
          id: string
          is_encrypted: boolean | null
          is_public: boolean | null
          mime_type: string
          original_name: string
          thumbnail_url: string | null
          upload_status: string | null
          user_id: string
          virus_scan_result: string | null
          virus_scan_status: string | null
        }
        Insert: {
          consultation_id?: string | null
          created_at?: string
          encryption_key_id?: string | null
          expires_at?: string | null
          file_name: string
          file_path: string
          file_size: number
          file_url?: string | null
          id?: string
          is_encrypted?: boolean | null
          is_public?: boolean | null
          mime_type: string
          original_name: string
          thumbnail_url?: string | null
          upload_status?: string | null
          user_id: string
          virus_scan_result?: string | null
          virus_scan_status?: string | null
        }
        Update: {
          consultation_id?: string | null
          created_at?: string
          encryption_key_id?: string | null
          expires_at?: string | null
          file_name?: string
          file_path?: string
          file_size?: number
          file_url?: string | null
          id?: string
          is_encrypted?: boolean | null
          is_public?: boolean | null
          mime_type?: string
          original_name?: string
          thumbnail_url?: string | null
          upload_status?: string | null
          user_id?: string
          virus_scan_result?: string | null
          virus_scan_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "file_uploads_consultation_id_fkey"
            columns: ["consultation_id"]
            isOneToOne: false
            referencedRelation: "consultations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "file_uploads_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      file_versions: {
        Row: {
          change_notes: string | null
          created_at: string
          file_path: string
          file_size: number
          file_upload_id: string
          id: string
          is_current: boolean | null
          uploaded_by: string
          version_number: number
        }
        Insert: {
          change_notes?: string | null
          created_at?: string
          file_path: string
          file_size: number
          file_upload_id: string
          id?: string
          is_current?: boolean | null
          uploaded_by: string
          version_number: number
        }
        Update: {
          change_notes?: string | null
          created_at?: string
          file_path?: string
          file_size?: number
          file_upload_id?: string
          id?: string
          is_current?: boolean | null
          uploaded_by?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "file_versions_file_upload_id_fkey"
            columns: ["file_upload_id"]
            isOneToOne: false
            referencedRelation: "file_uploads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "file_versions_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      financial_accounts: {
        Row: {
          available_balance: number | null
          created_at: string
          id: string
          last_payout_at: string | null
          lawyer_id: string
          pending_balance: number | null
          total_earnings: number | null
          total_fees_paid: number | null
          total_payouts: number | null
          updated_at: string
        }
        Insert: {
          available_balance?: number | null
          created_at?: string
          id?: string
          last_payout_at?: string | null
          lawyer_id: string
          pending_balance?: number | null
          total_earnings?: number | null
          total_fees_paid?: number | null
          total_payouts?: number | null
          updated_at?: string
        }
        Update: {
          available_balance?: number | null
          created_at?: string
          id?: string
          last_payout_at?: string | null
          lawyer_id?: string
          pending_balance?: number | null
          total_earnings?: number | null
          total_fees_paid?: number | null
          total_payouts?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_accounts_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: true
            referencedRelation: "lawyer_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      lawyer_availability: {
        Row: {
          created_at: string
          day_of_week: number | null
          end_time: string
          hourly_rate: number | null
          id: string
          is_active: boolean | null
          is_recurring: boolean | null
          lawyer_id: string
          specific_date: string | null
          start_time: string
        }
        Insert: {
          created_at?: string
          day_of_week?: number | null
          end_time: string
          hourly_rate?: number | null
          id?: string
          is_active?: boolean | null
          is_recurring?: boolean | null
          lawyer_id: string
          specific_date?: string | null
          start_time: string
        }
        Update: {
          created_at?: string
          day_of_week?: number | null
          end_time?: string
          hourly_rate?: number | null
          id?: string
          is_active?: boolean | null
          is_recurring?: boolean | null
          lawyer_id?: string
          specific_date?: string | null
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_availability_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      lawyer_bank_details: {
        Row: {
          account_holder: string
          account_number: string
          account_type: string | null
          bank_name: string
          branch_code: string
          created_at: string
          id: string
          is_verified: boolean | null
          lawyer_id: string
          updated_at: string
        }
        Insert: {
          account_holder: string
          account_number: string
          account_type?: string | null
          bank_name: string
          branch_code: string
          created_at?: string
          id?: string
          is_verified?: boolean | null
          lawyer_id: string
          updated_at?: string
        }
        Update: {
          account_holder?: string
          account_number?: string
          account_type?: string | null
          bank_name?: string
          branch_code?: string
          created_at?: string
          id?: string
          is_verified?: boolean | null
          lawyer_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_bank_details_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: true
            referencedRelation: "lawyer_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      lawyer_calendar_events: {
        Row: {
          consultation_id: string | null
          created_at: string
          description: string | null
          end_time: string
          event_type: string | null
          id: string
          is_available: boolean | null
          lawyer_id: string
          start_time: string
          title: string
        }
        Insert: {
          consultation_id?: string | null
          created_at?: string
          description?: string | null
          end_time: string
          event_type?: string | null
          id?: string
          is_available?: boolean | null
          lawyer_id: string
          start_time: string
          title: string
        }
        Update: {
          consultation_id?: string | null
          created_at?: string
          description?: string | null
          end_time?: string
          event_type?: string | null
          id?: string
          is_available?: boolean | null
          lawyer_id?: string
          start_time?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_calendar_events_consultation_id_fkey"
            columns: ["consultation_id"]
            isOneToOne: false
            referencedRelation: "consultations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_calendar_events_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      lawyer_certifications: {
        Row: {
          certification_name: string
          created_at: string
          credential_id: string | null
          expiry_date: string | null
          id: string
          is_active: boolean | null
          issue_date: string | null
          issuing_organization: string
          lawyer_id: string
        }
        Insert: {
          certification_name: string
          created_at?: string
          credential_id?: string | null
          expiry_date?: string | null
          id?: string
          is_active?: boolean | null
          issue_date?: string | null
          issuing_organization: string
          lawyer_id: string
        }
        Update: {
          certification_name?: string
          created_at?: string
          credential_id?: string | null
          expiry_date?: string | null
          id?: string
          is_active?: boolean | null
          issue_date?: string | null
          issuing_organization?: string
          lawyer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_certifications_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      lawyer_education: {
        Row: {
          created_at: string
          degree: string
          graduation_year: number
          honors: string | null
          id: string
          institution: string
          is_law_degree: boolean | null
          lawyer_id: string
        }
        Insert: {
          created_at?: string
          degree: string
          graduation_year: number
          honors?: string | null
          id?: string
          institution: string
          is_law_degree?: boolean | null
          lawyer_id: string
        }
        Update: {
          created_at?: string
          degree?: string
          graduation_year?: number
          honors?: string | null
          id?: string
          institution?: string
          is_law_degree?: boolean | null
          lawyer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_education_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      lawyer_files: {
        Row: {
          category: string
          created_at: string
          description: string | null
          download_count: number | null
          file_upload_id: string
          id: string
          is_portfolio_item: boolean | null
          is_public: boolean | null
          is_template: boolean | null
          lawyer_id: string
          tags: string[] | null
          title: string
          updated_at: string
        }
        Insert: {
          category: string
          created_at?: string
          description?: string | null
          download_count?: number | null
          file_upload_id: string
          id?: string
          is_portfolio_item?: boolean | null
          is_public?: boolean | null
          is_template?: boolean | null
          lawyer_id: string
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          download_count?: number | null
          file_upload_id?: string
          id?: string
          is_portfolio_item?: boolean | null
          is_public?: boolean | null
          is_template?: boolean | null
          lawyer_id?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_files_file_upload_id_fkey"
            columns: ["file_upload_id"]
            isOneToOne: false
            referencedRelation: "file_uploads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_files_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      lawyer_performance_metrics: {
        Row: {
          average_consultation_fee: number | null
          average_rating: number | null
          cancelled_consultations: number | null
          client_retention_rate: number | null
          completed_consultations: number | null
          consultation_completion_rate: number | null
          created_at: string
          dispute_rate: number | null
          id: string
          lawyer_id: string
          no_show_consultations: number | null
          period_end: string
          period_start: string
          referral_rate: number | null
          response_time_avg: number | null
          total_consultations: number | null
          total_revenue: number | null
        }
        Insert: {
          average_consultation_fee?: number | null
          average_rating?: number | null
          cancelled_consultations?: number | null
          client_retention_rate?: number | null
          completed_consultations?: number | null
          consultation_completion_rate?: number | null
          created_at?: string
          dispute_rate?: number | null
          id?: string
          lawyer_id: string
          no_show_consultations?: number | null
          period_end: string
          period_start: string
          referral_rate?: number | null
          response_time_avg?: number | null
          total_consultations?: number | null
          total_revenue?: number | null
        }
        Update: {
          average_consultation_fee?: number | null
          average_rating?: number | null
          cancelled_consultations?: number | null
          client_retention_rate?: number | null
          completed_consultations?: number | null
          consultation_completion_rate?: number | null
          created_at?: string
          dispute_rate?: number | null
          id?: string
          lawyer_id?: string
          no_show_consultations?: number | null
          period_end?: string
          period_start?: string
          referral_rate?: number | null
          response_time_avg?: number | null
          total_consultations?: number | null
          total_revenue?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_performance_metrics_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      lawyer_practice_areas: {
        Row: {
          created_at: string
          expertise_level: string | null
          id: string
          is_primary: boolean | null
          lawyer_id: string
          practice_area_id: string
          specialization_notes: string | null
          years_experience: number | null
        }
        Insert: {
          created_at?: string
          expertise_level?: string | null
          id?: string
          is_primary?: boolean | null
          lawyer_id: string
          practice_area_id: string
          specialization_notes?: string | null
          years_experience?: number | null
        }
        Update: {
          created_at?: string
          expertise_level?: string | null
          id?: string
          is_primary?: boolean | null
          lawyer_id?: string
          practice_area_id?: string
          specialization_notes?: string | null
          years_experience?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_practice_areas_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_practice_areas_practice_area_id_fkey"
            columns: ["practice_area_id"]
            isOneToOne: false
            referencedRelation: "practice_areas"
            referencedColumns: ["id"]
          }
        ]
      }
      lawyer_profiles: {
        Row: {
          bio: string | null
          can_accept_clients: boolean | null
          consultation_fee: number | null
          created_at: string
          firm_address: string | null
          firm_name: string | null
          hourly_rate: number | null
          id: string
          is_available: boolean | null
          is_verified: boolean | null
          languages: string[] | null
          location: string | null
          lpc_number: string | null
          minimum_session_duration: number | null
          position: string | null
          rating: number | null
          response_time: number | null
          review_count: number | null
          sla_compliance: number | null
          specializations: string[] | null
          updated_at: string
          user_id: string
          verification_status: string | null
          years_experience: number | null
        }
        Insert: {
          bio?: string | null
          can_accept_clients?: boolean | null
          consultation_fee?: number | null
          created_at?: string
          firm_address?: string | null
          firm_name?: string | null
          hourly_rate?: number | null
          id?: string
          is_available?: boolean | null
          is_verified?: boolean | null
          languages?: string[] | null
          location?: string | null
          lpc_number?: string | null
          minimum_session_duration?: number | null
          position?: string | null
          rating?: number | null
          response_time?: number | null
          review_count?: number | null
          sla_compliance?: number | null
          specializations?: string[] | null
          updated_at?: string
          user_id: string
          verification_status?: string | null
          years_experience?: number | null
        }
        Update: {
          bio?: string | null
          can_accept_clients?: boolean | null
          consultation_fee?: number | null
          created_at?: string
          firm_address?: string | null
          firm_name?: string | null
          hourly_rate?: number | null
          id?: string
          is_available?: boolean | null
          is_verified?: boolean | null
          languages?: string[] | null
          location?: string | null
          lpc_number?: string | null
          minimum_session_duration?: number | null
          position?: string | null
          rating?: number | null
          response_time?: number | null
          review_count?: number | null
          sla_compliance?: number | null
          specializations?: string[] | null
          updated_at?: string
          user_id?: string
          verification_status?: string | null
          years_experience?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      lawyer_ratings_summary: {
        Row: {
          average_rating: number | null
          last_review_at: string | null
          lawyer_id: string
          rating_distribution: Json | null
          total_reviews: number | null
          updated_at: string
        }
        Insert: {
          average_rating?: number | null
          last_review_at?: string | null
          lawyer_id: string
          rating_distribution?: Json | null
          total_reviews?: number | null
          updated_at?: string
        }
        Update: {
          average_rating?: number | null
          last_review_at?: string | null
          lawyer_id?: string
          rating_distribution?: Json | null
          total_reviews?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_ratings_summary_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: true
            referencedRelation: "lawyer_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      lawyer_verification_documents: {
        Row: {
          document_type: string
          file_name: string
          file_size: number | null
          file_url: string
          id: string
          lawyer_id: string
          mime_type: string | null
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string | null
          uploaded_at: string
        }
        Insert: {
          document_type: string
          file_name: string
          file_size?: number | null
          file_url: string
          id?: string
          lawyer_id: string
          mime_type?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
          uploaded_at?: string
        }
        Update: {
          document_type?: string
          file_name?: string
          file_size?: number | null
          file_url?: string
          id?: string
          lawyer_id?: string
          mime_type?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
          uploaded_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_verification_documents_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_verification_documents_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      legal_queries: {
        Row: {
          additional_info: string | null
          ai_confidence: number | null
          budget_max: number | null
          budget_min: number | null
          created_at: string
          description: string
          id: string
          matched_at: string | null
          practice_area_id: string | null
          preferred_contact_method: string | null
          status: string | null
          updated_at: string
          urgency: string | null
          user_id: string
        }
        Insert: {
          additional_info?: string | null
          ai_confidence?: number | null
          budget_max?: number | null
          budget_min?: number | null
          created_at?: string
          description: string
          id?: string
          matched_at?: string | null
          practice_area_id?: string | null
          preferred_contact_method?: string | null
          status?: string | null
          updated_at?: string
          urgency?: string | null
          user_id: string
        }
        Update: {
          additional_info?: string | null
          ai_confidence?: number | null
          budget_max?: number | null
          budget_min?: number | null
          created_at?: string
          description?: string
          id?: string
          matched_at?: string | null
          practice_area_id?: string | null
          preferred_contact_method?: string | null
          status?: string | null
          updated_at?: string
          urgency?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "legal_queries_practice_area_id_fkey"
            columns: ["practice_area_id"]
            isOneToOne: false
            referencedRelation: "practice_areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "legal_queries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      message_attachments: {
        Row: {
          created_at: string
          encryption_key_id: string | null
          file_name: string
          file_size: number
          file_url: string
          id: string
          is_encrypted: boolean | null
          message_id: string
          mime_type: string
          original_name: string
          thumbnail_url: string | null
          upload_status: string | null
        }
        Insert: {
          created_at?: string
          encryption_key_id?: string | null
          file_name: string
          file_size: number
          file_url: string
          id?: string
          is_encrypted?: boolean | null
          message_id: string
          mime_type: string
          original_name: string
          thumbnail_url?: string | null
          upload_status?: string | null
        }
        Update: {
          created_at?: string
          encryption_key_id?: string | null
          file_name?: string
          file_size?: number
          file_url?: string
          id?: string
          is_encrypted?: boolean | null
          message_id?: string
          mime_type?: string
          original_name?: string
          thumbnail_url?: string | null
          upload_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "message_attachments_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          }
        ]
      }
      message_reactions: {
        Row: {
          created_at: string
          id: string
          message_id: string
          reaction_type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message_id: string
          reaction_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message_id?: string
          reaction_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      messages: {
        Row: {
          chat_session_id: string
          content: string
          created_at: string
          edited_at: string | null
          encryption_key_id: string | null
          id: string
          is_deleted: boolean | null
          is_encrypted: boolean | null
          message_type: string | null
          read_at: string | null
          read_by: string | null
          reply_to_id: string | null
          sender_id: string
          sender_type: string
        }
        Insert: {
          chat_session_id: string
          content: string
          created_at?: string
          edited_at?: string | null
          encryption_key_id?: string | null
          id?: string
          is_deleted?: boolean | null
          is_encrypted?: boolean | null
          message_type?: string | null
          read_at?: string | null
          read_by?: string | null
          reply_to_id?: string | null
          sender_id: string
          sender_type: string
        }
        Update: {
          chat_session_id?: string
          content?: string
          created_at?: string
          edited_at?: string | null
          encryption_key_id?: string | null
          id?: string
          is_deleted?: boolean | null
          is_encrypted?: boolean | null
          message_type?: string | null
          read_at?: string | null
          read_by?: string | null
          reply_to_id?: string | null
          sender_id?: string
          sender_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_chat_session_id_fkey"
            columns: ["chat_session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_read_by_fkey"
            columns: ["read_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_reply_to_id_fkey"
            columns: ["reply_to_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      notification_batches: {
        Row: {
          completed_at: string | null
          created_at: string
          created_by: string
          delivered_count: number | null
          description: string | null
          failed_count: number | null
          id: string
          name: string
          recipient_count: number | null
          scheduled_at: string | null
          sent_count: number | null
          started_at: string | null
          status: string | null
          template_id: string | null
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          created_by: string
          delivered_count?: number | null
          description?: string | null
          failed_count?: number | null
          id?: string
          name: string
          recipient_count?: number | null
          scheduled_at?: string | null
          sent_count?: number | null
          started_at?: string | null
          status?: string | null
          template_id?: string | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          created_by?: string
          delivered_count?: number | null
          description?: string | null
          failed_count?: number | null
          id?: string
          name?: string
          recipient_count?: number | null
          scheduled_at?: string | null
          sent_count?: number | null
          started_at?: string | null
          status?: string | null
          template_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notification_batches_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_batches_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "email_templates"
            referencedColumns: ["id"]
          }
        ]
      }
      notification_logs: {
        Row: {
          bounced_at: string | null
          channel: string
          clicked_at: string | null
          created_at: string
          delivered_at: string | null
          error_message: string | null
          id: string
          notification_id: string
          opened_at: string | null
          provider: string | null
          provider_message_id: string | null
          recipient: string
          status: string
        }
        Insert: {
          bounced_at?: string | null
          channel: string
          clicked_at?: string | null
          created_at?: string
          delivered_at?: string | null
          error_message?: string | null
          id?: string
          notification_id: string
          opened_at?: string | null
          provider?: string | null
          provider_message_id?: string | null
          recipient: string
          status: string
        }
        Update: {
          bounced_at?: string | null
          channel?: string
          clicked_at?: string | null
          created_at?: string
          delivered_at?: string | null
          error_message?: string | null
          id?: string
          notification_id?: string
          opened_at?: string | null
          provider?: string | null
          provider_message_id?: string | null
          recipient?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_logs_notification_id_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "notifications"
            referencedColumns: ["id"]
          }
        ]
      }
      notification_preferences: {
        Row: {
          consultation_reminders: boolean | null
          created_at: string
          digest_frequency: string | null
          email_notifications: boolean | null
          id: string
          marketing_emails: boolean | null
          message_notifications: boolean | null
          payment_notifications: boolean | null
          push_notifications: boolean | null
          quiet_hours_end: string | null
          quiet_hours_start: string | null
          review_notifications: boolean | null
          security_alerts: boolean | null
          sms_notifications: boolean | null
          timezone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          consultation_reminders?: boolean | null
          created_at?: string
          digest_frequency?: string | null
          email_notifications?: boolean | null
          id?: string
          marketing_emails?: boolean | null
          message_notifications?: boolean | null
          payment_notifications?: boolean | null
          push_notifications?: boolean | null
          quiet_hours_end?: string | null
          quiet_hours_start?: string | null
          review_notifications?: boolean | null
          security_alerts?: boolean | null
          sms_notifications?: boolean | null
          timezone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          consultation_reminders?: boolean | null
          created_at?: string
          digest_frequency?: string | null
          email_notifications?: boolean | null
          id?: string
          marketing_emails?: boolean | null
          message_notifications?: boolean | null
          payment_notifications?: boolean | null
          push_notifications?: boolean | null
          quiet_hours_end?: string | null
          quiet_hours_start?: string | null
          review_notifications?: boolean | null
          security_alerts?: boolean | null
          sms_notifications?: boolean | null
          timezone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      notifications: {
        Row: {
          action_text: string | null
          action_url: string | null
          channel: string | null
          created_at: string
          data: Json | null
          delivery_attempts: number | null
          delivery_status: string | null
          expires_at: string | null
          id: string
          is_read: boolean | null
          message: string
          priority: string | null
          read_at: string | null
          sent_at: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          action_text?: string | null
          action_url?: string | null
          channel?: string | null
          created_at?: string
          data?: Json | null
          delivery_attempts?: number | null
          delivery_status?: string | null
          expires_at?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          priority?: string | null
          read_at?: string | null
          sent_at?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          action_text?: string | null
          action_url?: string | null
          channel?: string | null
          created_at?: string
          data?: Json | null
          delivery_attempts?: number | null
          delivery_status?: string | null
          expires_at?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          priority?: string | null
          read_at?: string | null
          sent_at?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      onboarding_documents: {
        Row: {
          created_at: string
          document_type: string
          file_upload_id: string
          id: string
          is_required: boolean | null
          session_id: string
          step_number: number
          verification_notes: string | null
          verification_status: string | null
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          created_at?: string
          document_type: string
          file_upload_id: string
          id?: string
          is_required?: boolean | null
          session_id: string
          step_number: number
          verification_notes?: string | null
          verification_status?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          created_at?: string
          document_type?: string
          file_upload_id?: string
          id?: string
          is_required?: boolean | null
          session_id?: string
          step_number?: number
          verification_notes?: string | null
          verification_status?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_documents_file_upload_id_fkey"
            columns: ["file_upload_id"]
            isOneToOne: false
            referencedRelation: "file_uploads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "onboarding_documents_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "onboarding_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "onboarding_documents_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      onboarding_progress_log: {
        Row: {
          action: string
          created_at: string
          data: Json | null
          id: string
          ip_address: unknown | null
          session_id: string
          step_number: number
          user_agent: string | null
        }
        Insert: {
          action: string
          created_at?: string
          data?: Json | null
          id?: string
          ip_address?: unknown | null
          session_id: string
          step_number: number
          user_agent?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          data?: Json | null
          id?: string
          ip_address?: unknown | null
          session_id?: string
          step_number?: number
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_progress_log_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "onboarding_sessions"
            referencedColumns: ["id"]
          }
        ]
      }
      onboarding_sessions: {
        Row: {
          approved_at: string | null
          completed_steps: number[] | null
          completion_percentage: number | null
          created_at: string
          current_step: number | null
          expires_at: string | null
          id: string
          ip_address: unknown | null
          last_activity: string | null
          rejected_at: string | null
          rejection_reason: string | null
          session_token: string
          status: string | null
          submitted_at: string | null
          terms_agreed: boolean | null
          terms_agreed_at: string | null
          total_steps: number | null
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          approved_at?: string | null
          completed_steps?: number[] | null
          completion_percentage?: number | null
          created_at?: string
          current_step?: number | null
          expires_at?: string | null
          id?: string
          ip_address?: unknown | null
          last_activity?: string | null
          rejected_at?: string | null
          rejection_reason?: string | null
          session_token: string
          status?: string | null
          submitted_at?: string | null
          terms_agreed?: boolean | null
          terms_agreed_at?: string | null
          total_steps?: number | null
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          approved_at?: string | null
          completed_steps?: number[] | null
          completion_percentage?: number | null
          created_at?: string
          current_step?: number | null
          expires_at?: string | null
          id?: string
          ip_address?: unknown | null
          last_activity?: string | null
          rejected_at?: string | null
          rejection_reason?: string | null
          session_token?: string
          status?: string | null
          submitted_at?: string | null
          terms_agreed?: boolean | null
          terms_agreed_at?: string | null
          total_steps?: number | null
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      onboarding_step_data: {
        Row: {
          auto_saved_at: string | null
          completed_at: string | null
          created_at: string
          data: Json
          id: string
          is_completed: boolean | null
          is_valid: boolean | null
          session_id: string
          step_name: string
          step_number: number
          updated_at: string
          validation_errors: Json | null
        }
        Insert: {
          auto_saved_at?: string | null
          completed_at?: string | null
          created_at?: string
          data?: Json
          id?: string
          is_completed?: boolean | null
          is_valid?: boolean | null
          session_id: string
          step_name: string
          step_number: number
          updated_at?: string
          validation_errors?: Json | null
        }
        Update: {
          auto_saved_at?: string | null
          completed_at?: string | null
          created_at?: string
          data?: Json
          id?: string
          is_completed?: boolean | null
          is_valid?: boolean | null
          session_id?: string
          step_name?: string
          step_number?: number
          updated_at?: string
          validation_errors?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_step_data_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "onboarding_sessions"
            referencedColumns: ["id"]
          }
        ]
      }
      payment_intents: {
        Row: {
          amount: number
          client_secret: string
          consultation_id: string
          created_at: string
          currency: string | null
          id: string
          metadata: Json | null
          status: string | null
          stripe_payment_intent_id: string | null
          updated_at: string
        }
        Insert: {
          amount: number
          client_secret: string
          consultation_id: string
          created_at?: string
          currency?: string | null
          id?: string
          metadata?: Json | null
          status?: string | null
          stripe_payment_intent_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          client_secret?: string
          consultation_id?: string
          created_at?: string
          currency?: string | null
          id?: string
          metadata?: Json | null
          status?: string | null
          stripe_payment_intent_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_intents_consultation_id_fkey"
            columns: ["consultation_id"]
            isOneToOne: false
            referencedRelation: "consultations"
            referencedColumns: ["id"]
          }
        ]
      }
      payments: {
        Row: {
          amount: number
          consultation_id: string
          created_at: string
          currency: string | null
          failure_reason: string | null
          id: string
          net_amount: number | null
          payment_intent_id: string | null
          payment_method: string
          platform_fee: number | null
          processed_at: string | null
          provider_fee: number | null
          refund_amount: number | null
          refund_reason: string | null
          refunded_at: string | null
          status: string | null
          transaction_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          consultation_id: string
          created_at?: string
          currency?: string | null
          failure_reason?: string | null
          id?: string
          net_amount?: number | null
          payment_intent_id?: string | null
          payment_method: string
          platform_fee?: number | null
          processed_at?: string | null
          provider_fee?: number | null
          refund_amount?: number | null
          refund_reason?: string | null
          refunded_at?: string | null
          status?: string | null
          transaction_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          consultation_id?: string
          created_at?: string
          currency?: string | null
          failure_reason?: string | null
          id?: string
          net_amount?: number | null
          payment_intent_id?: string | null
          payment_method?: string
          platform_fee?: number | null
          processed_at?: string | null
          provider_fee?: number | null
          refund_amount?: number | null
          refund_reason?: string | null
          refunded_at?: string | null
          status?: string | null
          transaction_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_consultation_id_fkey"
            columns: ["consultation_id"]
            isOneToOne: false
            referencedRelation: "consultations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      payout_requests: {
        Row: {
          amount: number
          bank_account_id: string
          completed_at: string | null
          created_at: string
          currency: string | null
          external_transaction_id: string | null
          failure_reason: string | null
          id: string
          lawyer_id: string
          net_payout_amount: number | null
          processed_at: string | null
          processing_fee: number | null
          requested_at: string
          status: string | null
        }
        Insert: {
          amount: number
          bank_account_id: string
          completed_at?: string | null
          created_at?: string
          currency?: string | null
          external_transaction_id?: string | null
          failure_reason?: string | null
          id?: string
          lawyer_id: string
          net_payout_amount?: number | null
          processed_at?: string | null
          processing_fee?: number | null
          requested_at?: string
          status?: string | null
        }
        Update: {
          amount?: number
          bank_account_id?: string
          completed_at?: string | null
          created_at?: string
          currency?: string | null
          external_transaction_id?: string | null
          failure_reason?: string | null
          id?: string
          lawyer_id?: string
          net_payout_amount?: number | null
          processed_at?: string | null
          processing_fee?: number | null
          requested_at?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payout_requests_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "lawyer_bank_details"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payout_requests_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      practice_area_categories: {
        Row: {
          created_at: string
          description: string | null
          icon: string | null
          id: string
          is_active: boolean | null
          name: string
          slug: string
          sort_order: number | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          slug: string
          sort_order?: number | null
        }
        Update: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          slug?: string
          sort_order?: number | null
        }
        Relationships: []
      }
      practice_areas: {
        Row: {
          category_id: string | null
          created_at: string
          description: string
          icon: string | null
          id: string
          is_active: boolean | null
          name: string
          slug: string
          sort_order: number | null
          updated_at: string
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          description: string
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          slug: string
          sort_order?: number | null
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          description?: string
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          slug?: string
          sort_order?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "practice_areas_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "practice_area_categories"
            referencedColumns: ["id"]
          }
        ]
      }
      professional_references: {
        Row: {
          contact_permission: boolean | null
          contacted_at: string | null
          created_at: string
          email: string
          id: string
          name: string
          organization: string
          phone: string | null
          reference_type: string | null
          relationship: string
          response_comments: string | null
          response_rating: number | null
          response_received: boolean | null
          session_id: string
          title: string
          years_known: number
        }
        Insert: {
          contact_permission?: boolean | null
          contacted_at?: string | null
          created_at?: string
          email: string
          id?: string
          name: string
          organization: string
          phone?: string | null
          reference_type?: string | null
          relationship: string
          response_comments?: string | null
          response_rating?: number | null
          response_received?: boolean | null
          session_id: string
          title: string
          years_known: number
        }
        Update: {
          contact_permission?: boolean | null
          contacted_at?: string | null
          created_at?: string
          email?: string
          id?: string
          name?: string
          organization?: string
          phone?: string | null
          reference_type?: string | null
          relationship?: string
          response_comments?: string | null
          response_rating?: number | null
          response_received?: boolean | null
          session_id?: string
          title?: string
          years_known?: number
        }
        Relationships: [
          {
            foreignKeyName: "professional_references_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "onboarding_sessions"
            referencedColumns: ["id"]
          }
        ]
      }
      review_votes: {
        Row: {
          created_at: string
          id: string
          is_helpful: boolean
          review_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_helpful: boolean
          review_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_helpful?: boolean
          review_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_votes_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "reviews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_votes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      reviews: {
        Row: {
          comment: string | null
          consultation_id: string
          created_at: string
          helpful_count: number | null
          id: string
          is_anonymous: boolean | null
          is_featured: boolean | null
          is_verified: boolean | null
          lawyer_id: string
          rating: number
          responded_at: string | null
          response_from_lawyer: string | null
          title: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          comment?: string | null
          consultation_id: string
          created_at?: string
          helpful_count?: number | null
          id?: string
          is_anonymous?: boolean | null
          is_featured?: boolean | null
          is_verified?: boolean | null
          lawyer_id: string
          rating: number
          responded_at?: string | null
          response_from_lawyer?: string | null
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          comment?: string | null
          consultation_id?: string
          created_at?: string
          helpful_count?: number | null
          id?: string
          is_anonymous?: boolean | null
          is_featured?: boolean | null
          is_verified?: boolean | null
          lawyer_id?: string
          rating?: number
          responded_at?: string | null
          response_from_lawyer?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_consultation_id_fkey"
            columns: ["consultation_id"]
            isOneToOne: true
            referencedRelation: "consultations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      search_analytics: {
        Row: {
          ai_confidence: number | null
          consultation_booked: boolean | null
          created_at: string
          filters_applied: Json | null
          id: string
          practice_area_id: string | null
          results_clicked: number | null
          results_count: number | null
          search_duration_ms: number | null
          search_query: string | null
          user_id: string | null
        }
        Insert: {
          ai_confidence?: number | null
          consultation_booked?: boolean | null
          created_at?: string
          filters_applied?: Json | null
          id?: string
          practice_area_id?: string | null
          results_clicked?: number | null
          results_count?: number | null
          search_duration_ms?: number | null
          search_query?: string | null
          user_id?: string | null
        }
        Update: {
          ai_confidence?: number | null
          consultation_booked?: boolean | null
          created_at?: string
          filters_applied?: Json | null
          id?: string
          practice_area_id?: string | null
          results_clicked?: number | null
          results_count?: number | null
          search_duration_ms?: number | null
          search_query?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "search_analytics_practice_area_id_fkey"
            columns: ["practice_area_id"]
            isOneToOne: false
            referencedRelation: "practice_areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "search_analytics_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      system_metrics: {
        Row: {
          created_at: string
          dimensions: Json | null
          id: string
          metric_name: string
          metric_type: string
          metric_value: number
          period_end: string
          period_start: string
        }
        Insert: {
          created_at?: string
          dimensions?: Json | null
          id?: string
          metric_name: string
          metric_type: string
          metric_value: number
          period_end: string
          period_start: string
        }
        Update: {
          created_at?: string
          dimensions?: Json | null
          id?: string
          metric_name?: string
          metric_type?: string
          metric_value?: number
          period_end?: string
          period_start?: string
        }
        Relationships: []
      }
      typing_indicators: {
        Row: {
          chat_session_id: string
          id: string
          is_typing: boolean | null
          last_typed_at: string
          user_id: string
        }
        Insert: {
          chat_session_id: string
          id?: string
          is_typing?: boolean | null
          last_typed_at?: string
          user_id: string
        }
        Update: {
          chat_session_id?: string
          id?: string
          is_typing?: boolean | null
          last_typed_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "typing_indicators_chat_session_id_fkey"
            columns: ["chat_session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "typing_indicators_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      user_activity_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          duration_ms: number | null
          error_message: string | null
          id: string
          ip_address: unknown | null
          referrer: string | null
          resource_id: string | null
          resource_type: string | null
          session_id: string | null
          success: boolean | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          duration_ms?: number | null
          error_message?: string | null
          id?: string
          ip_address?: unknown | null
          referrer?: string | null
          resource_id?: string | null
          resource_type?: string | null
          session_id?: string | null
          success?: boolean | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          duration_ms?: number | null
          error_message?: string | null
          id?: string
          ip_address?: unknown | null
          referrer?: string | null
          resource_id?: string | null
          resource_type?: string | null
          session_id?: string | null
          success?: boolean | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_activity_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      user_presence: {
        Row: {
          current_page: string | null
          is_typing_in_chat: string | null
          last_seen: string
          status: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          current_page?: string | null
          is_typing_in_chat?: string | null
          last_seen?: string
          status?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          current_page?: string | null
          is_typing_in_chat?: string | null
          last_seen?: string
          status?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_presence_is_typing_in_chat_fkey"
            columns: ["is_typing_in_chat"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_presence_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      user_profiles: {
        Row: {
          created_at: string
          current_role: string
          display_name: string | null
          email: string
          email_verified: boolean | null
          first_name: string
          id: string
          is_active: boolean | null
          last_name: string
          phone: string | null
          phone_verified: boolean | null
          primary_role: string
          profile_image: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_role?: string
          display_name?: string | null
          email: string
          email_verified?: boolean | null
          first_name: string
          id: string
          is_active?: boolean | null
          last_name: string
          phone?: string | null
          phone_verified?: boolean | null
          primary_role?: string
          profile_image?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_role?: string
          display_name?: string | null
          email?: string
          email_verified?: boolean | null
          first_name?: string
          id?: string
          is_active?: boolean | null
          last_name?: string
          phone?: string | null
          phone_verified?: boolean | null
          primary_role?: string
          profile_image?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_profiles_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      user_roles: {
        Row: {
          granted_at: string
          granted_by: string | null
          id: string
          is_active: boolean | null
          role: string
          user_id: string
        }
        Insert: {
          granted_at?: string
          granted_by?: string | null
          id?: string
          is_active?: boolean | null
          role: string
          user_id: string
        }
        Update: {
          granted_at?: string
          granted_by?: string | null
          id?: string
          is_active?: boolean | null
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      user_sessions: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          ip_address: unknown | null
          is_active: boolean | null
          last_activity: string
          session_token: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          ip_address?: unknown | null
          is_active?: boolean | null
          last_activity?: string
          session_token: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          ip_address?: unknown | null
          is_active?: boolean | null
          last_activity?: string
          session_token?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      lawyer_search_view: {
        Row: {
          bio: string | null
          consultation_fee: number | null
          created_at: string | null
          email: string | null
          first_name: string | null
          hourly_rate: number | null
          id: string | null
          is_available: boolean | null
          is_verified: boolean | null
          languages: string[] | null
          last_name: string | null
          location: string | null
          practice_areas: Json | null
          rating: number | null
          response_time: number | null
          review_count: number | null
          search_vector: unknown | null
          specializations: string[] | null
          updated_at: string | null
          user_id: string | null
          years_experience: number | null
        }
        Insert: {
          bio?: string | null
          consultation_fee?: number | null
          created_at?: string | null
          email?: string | null
          first_name?: string | null
          hourly_rate?: number | null
          id?: string | null
          is_available?: boolean | null
          is_verified?: boolean | null
          languages?: string[] | null
          last_name?: string | null
          location?: string | null
          practice_areas?: Json | null
          rating?: number | null
          response_time?: number | null
          review_count?: number | null
          search_vector?: unknown | null
          specializations?: string[] | null
          updated_at?: string | null
          user_id?: string | null
          years_experience?: number | null
        }
        Update: {
          bio?: string | null
          consultation_fee?: number | null
          created_at?: string | null
          email?: string | null
          first_name?: string | null
          hourly_rate?: number | null
          id?: string | null
          is_available?: boolean | null
          is_verified?: boolean | null
          languages?: string[] | null
          last_name?: string | null
          location?: string | null
          practice_areas?: Json | null
          rating?: number | null
          response_time?: number | null
          review_count?: number | null
          search_vector?: unknown | null
          specializations?: string[] | null
          updated_at?: string | null
          user_id?: string | null
          years_experience?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Functions: {
      book_consultation: {
        Args: {
          p_lawyer_id: string
          p_scheduled_at: string
          p_duration: number
          p_meeting_type: string
          p_notes?: string
        }
        Returns: string
      }
      calculate_lawyer_performance_metrics: {
        Args: {
          p_lawyer_id: string
          p_period_start: string
          p_period_end: string
        }
        Returns: undefined
      }
      check_onboarding_session_recovery: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      cleanup_expired_files: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_data: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_presence_data: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      create_notification: {
        Args: {
          p_user_id: string
          p_type: string
          p_title: string
          p_message: string
          p_data?: Json
          p_action_url?: string
          p_priority?: string
        }
        Returns: string
      }
      generate_system_metrics: {
        Args: {
          p_period_start: string
          p_period_end: string
        }
        Returns: undefined
      }
      get_consultation_dashboard: {
        Args: {
          p_user_id: string
        }
        Returns: Json
      }
      get_lawyer_availability_slots: {
        Args: {
          p_lawyer_id: string
          p_start_date: string
          p_end_date: string
        }
        Returns: Json
      }
      get_lawyer_with_details: {
        Args: {
          lawyer_user_id: string
        }
        Returns: Json
      }
      get_onboarding_progress: {
        Args: {
          p_session_token: string
        }
        Returns: Json
      }
      get_practice_area_stats: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_user_roles: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      log_file_access: {
        Args: {
          p_file_id: string
          p_access_type: string
          p_ip_address?: unknown
          p_user_agent?: string
        }
        Returns: undefined
      }
      log_user_activity: {
        Args: {
          p_action: string
          p_resource_type?: string
          p_resource_id?: string
          p_details?: Json
          p_duration_ms?: number
        }
        Returns: undefined
      }
      mark_all_notifications_read: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      mark_messages_as_read: {
        Args: {
          p_chat_session_id: string
        }
        Returns: undefined
      }
      mark_notification_read: {
        Args: {
          p_notification_id: string
        }
        Returns: undefined
      }
      process_payout_request: {
        Args: {
          p_payout_id: string
          p_external_transaction_id?: string
          p_processing_fee?: number
        }
        Returns: undefined
      }
      refresh_lawyer_search_view: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      save_onboarding_step_data: {
        Args: {
          p_session_token: string
          p_step_number: number
          p_step_name: string
          p_data: Json
        }
        Returns: Json
      }
      search_lawyers: {
        Args: {
          p_search_query?: string
          p_practice_area_ids?: string[]
          p_min_rating?: number
          p_max_hourly_rate?: number
          p_location?: string
          p_languages?: string[]
          p_sort_by?: string
          p_sort_order?: string
          p_limit?: number
          p_offset?: number
        }
        Returns: {
          lawyer_data: Json
          total_count: number
        }[]
      }
      set_typing_indicator: {
        Args: {
          p_chat_session_id: string
          p_is_typing: boolean
        }
        Returns: undefined
      }
      share_file: {
        Args: {
          p_file_id: string
          p_shared_with?: string
          p_permission_type?: string
          p_expires_hours?: number
          p_max_access_count?: number
        }
        Returns: string
      }
      start_onboarding_session: {
        Args: {
          p_terms_agreed: boolean
        }
        Returns: string
      }
      submit_onboarding: {
        Args: {
          p_session_token: string
        }
        Returns: Json
      }
      switch_user_role: {
        Args: {
          target_role: string
        }
        Returns: Json
      }
      update_user_presence: {
        Args: {
          p_status?: string
          p_current_page?: string
        }
        Returns: undefined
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