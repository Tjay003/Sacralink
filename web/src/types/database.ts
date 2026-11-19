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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          church_id: string | null
          created_at: string | null
          entity_id: string | null
          entity_type: string | null
          id: string
          metadata: Json | null
          user_id: string | null
        }
        Insert: {
          action: string
          church_id?: string | null
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          metadata?: Json | null
          user_id?: string | null
        }
        Update: {
          action?: string
          church_id?: string | null
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          metadata?: Json | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "church_stats"
            referencedColumns: ["church_id"]
          },
          {
            foreignKeyName: "activity_logs_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      announcements: {
        Row: {
          body: string
          church_id: string
          created_at: string | null
          created_by: string | null
          expires_at: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          is_pinned: boolean | null
          title: string
          updated_at: string | null
        }
        Insert: {
          body: string
          church_id: string
          created_at?: string | null
          created_by?: string | null
          expires_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_pinned?: boolean | null
          title: string
          updated_at?: string | null
        }
        Update: {
          body?: string
          church_id?: string
          created_at?: string | null
          created_by?: string | null
          expires_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_pinned?: boolean | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "announcements_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "church_stats"
            referencedColumns: ["church_id"]
          },
          {
            foreignKeyName: "announcements_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      appointment_documents: {
        Row: {
          appointment_id: string
          created_at: string | null
          file_name: string
          file_size: number | null
          file_type: string | null
          file_url: string
          id: string
          requirement_id: string | null
          uploaded_at: string | null
          uploaded_by: string | null
        }
        Insert: {
          appointment_id: string
          created_at?: string | null
          file_name: string
          file_size?: number | null
          file_type?: string | null
          file_url: string
          id?: string
          requirement_id?: string | null
          uploaded_at?: string | null
          uploaded_by?: string | null
        }
        Update: {
          appointment_id?: string
          created_at?: string | null
          file_name?: string
          file_size?: number | null
          file_type?: string | null
          file_url?: string
          id?: string
          requirement_id?: string | null
          uploaded_at?: string | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "appointment_documents_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "sacrament_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      appointment_changes: {
        Row: {
          action: string
          after_values: Json
          appointment_id: string
          before_values: Json
          changed_by: string | null
          church_id: string
          created_at: string
          id: string
          reason: string | null
        }
        Insert: {
          action: string
          after_values?: Json
          appointment_id: string
          before_values?: Json
          changed_by?: string | null
          church_id: string
          created_at?: string
          id?: string
          reason?: string | null
        }
        Update: {
          action?: string
          after_values?: Json
          appointment_id?: string
          before_values?: Json
          changed_by?: string | null
          church_id?: string
          created_at?: string
          id?: string
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "appointment_changes_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_changes_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_changes_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      appointments: {
        Row: {
          admin_feedback: string | null
          appointment_date: string
          appointment_time: string
          cancellation_reason: string | null
          church_id: string
          created_at: string | null
          id: string
          notes: string | null
          priest_id: string | null
          requested_priest_id: string | null
          reschedule_reason: string | null
          rescheduled_from_date: string | null
          service_type: string
          service_type_id: string | null
          status: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          admin_feedback?: string | null
          appointment_date: string
          appointment_time: string
          cancellation_reason?: string | null
          church_id: string
          created_at?: string | null
          id?: string
          notes?: string | null
          priest_id?: string | null
          requested_priest_id?: string | null
          reschedule_reason?: string | null
          rescheduled_from_date?: string | null
          service_type: string
          service_type_id?: string | null
          status?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          admin_feedback?: string | null
          appointment_date?: string
          appointment_time?: string
          cancellation_reason?: string | null
          church_id?: string
          created_at?: string | null
          id?: string
          notes?: string | null
          priest_id?: string | null
          requested_priest_id?: string | null
          reschedule_reason?: string | null
          rescheduled_from_date?: string | null
          service_type?: string
          service_type_id?: string | null
          status?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "church_stats"
            referencedColumns: ["church_id"]
          },
          {
            foreignKeyName: "appointments_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_priest_id_fkey"
            columns: ["priest_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_requested_priest_id_fkey"
            columns: ["requested_priest_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_service_type_id_fkey"
            columns: ["service_type_id"]
            isOneToOne: false
            referencedRelation: "church_service_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      church_announcements: {
        Row: {
          church_id: string
          content: string
          category: 'general' | 'mass_schedule' | 'event' | 'emergency' | 'reminder'
          created_at: string | null
          created_by: string | null
          id: string
          is_pinned: boolean | null
          scheduled_at: string | null
          target_audience: 'everyone' | 'parishioners'
          title: string
          updated_at: string | null
        }
        Insert: {
          church_id: string
          content: string
          category?: 'general' | 'mass_schedule' | 'event' | 'emergency' | 'reminder'
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_pinned?: boolean | null
          scheduled_at?: string | null
          target_audience?: 'everyone' | 'parishioners'
          title: string
          updated_at?: string | null
        }
        Update: {
          church_id?: string
          content?: string
          category?: 'general' | 'mass_schedule' | 'event' | 'emergency' | 'reminder'
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_pinned?: boolean | null
          scheduled_at?: string | null
          target_audience?: 'everyone' | 'parishioners'
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "church_announcements_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "church_stats"
            referencedColumns: ["church_id"]
          },
          {
            foreignKeyName: "church_announcements_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "church_announcements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      church_service_types: {
        Row: {
          church_id: string
          created_at: string | null
          deleted_at: string | null
          description: string | null
          display_order: number
          id: string
          is_hidden: boolean
          kind: string | null
          min_advance_days: number
          name: string
        }
        Insert: {
          church_id: string
          created_at?: string | null
          deleted_at?: string | null
          description?: string | null
          display_order?: number
          id?: string
          is_hidden?: boolean
          kind?: string | null
          min_advance_days?: number
          name: string
        }
        Update: {
          church_id?: string
          created_at?: string | null
          deleted_at?: string | null
          description?: string | null
          display_order?: number
          id?: string
          is_hidden?: boolean
          kind?: string | null
          min_advance_days?: number
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "church_service_types_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "church_stats"
            referencedColumns: ["church_id"]
          },
          {
            foreignKeyName: "church_service_types_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
        ]
      }
      church_favorites: {
        Row: {
          id: string
          user_id: string
          church_id: string
          created_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          church_id: string
          created_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          church_id?: string
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "church_favorites_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "church_favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      church_images: {
        Row: {
          church_id: string
          created_at: string | null
          display_order: number | null
          id: string
          image_url: string
          uploaded_by: string | null
        }
        Insert: {
          church_id: string
          created_at?: string | null
          display_order?: number | null
          id?: string
          image_url: string
          uploaded_by?: string | null
        }
        Update: {
          church_id?: string
          created_at?: string | null
          display_order?: number | null
          id?: string
          image_url?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "church_images_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "church_stats"
            referencedColumns: ["church_id"]
          },
          {
            foreignKeyName: "church_images_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "church_images_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      churches: {
        Row: {
          accept_cashless: boolean | null
          address: string
          archived_admin_id: string | null
          archived_at: string | null
          candle_count: number | null
          contact_number: string | null
          created_at: string | null
          description: string | null
          donation_qr_url: string | null
          email: string | null
          facebook_url: string | null
          featured_image_url: string | null
          gcash_number: string | null
          gcash_qr_url: string | null
          id: string
          is_active: boolean | null
          is_live: boolean | null
          latitude: number | null
          livestream_platform: string | null
          livestream_started_at: string | null
          livestream_title: string | null
          livestream_url: string | null
          longitude: number | null
          maya_number: string | null
          maya_qr_url: string | null
          name: string
          operating_hours: Json | null
          panorama_url: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          accept_cashless?: boolean | null
          address: string
          archived_admin_id?: string | null
          archived_at?: string | null
          candle_count?: number | null
          contact_number?: string | null
          created_at?: string | null
          description?: string | null
          donation_qr_url?: string | null
          email?: string | null
          facebook_url?: string | null
          featured_image_url?: string | null
          gcash_number?: string | null
          gcash_qr_url?: string | null
          id?: string
          is_active?: boolean | null
          is_live?: boolean | null
          latitude?: number | null
          livestream_platform?: string | null
          livestream_started_at?: string | null
          livestream_title?: string | null
          livestream_url?: string | null
          longitude?: number | null
          maya_number?: string | null
          maya_qr_url?: string | null
          name: string
          operating_hours?: Json | null
          panorama_url?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          accept_cashless?: boolean | null
          address?: string
          archived_admin_id?: string | null
          archived_at?: string | null
          candle_count?: number | null
          contact_number?: string | null
          created_at?: string | null
          description?: string | null
          donation_qr_url?: string | null
          email?: string | null
          facebook_url?: string | null
          featured_image_url?: string | null
          gcash_number?: string | null
          gcash_qr_url?: string | null
          id?: string
          is_active?: boolean | null
          is_live?: boolean | null
          latitude?: number | null
          livestream_platform?: string | null
          livestream_started_at?: string | null
          livestream_title?: string | null
          livestream_url?: string | null
          longitude?: number | null
          maya_number?: string | null
          maya_qr_url?: string | null
          name?: string
          operating_hours?: Json | null
          panorama_url?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      church_candle_prayers: {
        Row: {
          church_id: string
          created_at: string | null
          id: string
          intention_text: string | null
          user_id: string | null
        }
        Insert: {
          church_id: string
          created_at?: string | null
          id?: string
          intention_text?: string | null
          user_id?: string | null
        }
        Update: {
          church_id?: string
          created_at?: string | null
          id?: string
          intention_text?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "church_candle_prayers_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "church_candle_prayers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      church_chat_logs: {
        Row: {
          answer: string
          church_id: string | null
          created_at: string | null
          id: string
          question: string
          user_id: string | null
        }
        Insert: {
          answer: string
          church_id?: string | null
          created_at?: string | null
          id?: string
          question: string
          user_id?: string | null
        }
        Update: {
          answer?: string
          church_id?: string | null
          created_at?: string | null
          id?: string
          question?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "church_chat_logs_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "church_chat_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      church_knowledge_chunks: {
        Row: {
          content: string
          created_at: string | null
          id: string
          church_id: string
          source_id: string | null
          source_type: string | null
          updated_at: string | null
        }
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          church_id: string
          source_id?: string | null
          source_type?: string | null
          updated_at?: string | null
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          church_id?: string
          source_id?: string | null
          source_type?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "church_knowledge_chunks_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
        ]
      }
      church_knowledge_sections: {
        Row: {
          content: string
          created_at: string | null
          created_by: string | null
          display_order: number
          id: string
          church_id: string
          title: string
          updated_at: string | null
        }
        Insert: {
          content: string
          created_at?: string | null
          created_by?: string | null
          display_order?: number
          id?: string
          church_id: string
          title: string
          updated_at?: string | null
        }
        Update: {
          content?: string
          created_at?: string | null
          created_by?: string | null
          display_order?: number
          id?: string
          church_id?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "church_knowledge_sections_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
        ]
      }
      donations: {
        Row: {
          amount: number
          church_id: string
          created_at: string | null
          id: string
          notes: string | null
          proof_url: string | null
          reference_number: string | null
          show_as_supporter: boolean
          status: Database["public"]["Enums"]["donation_status"] | null
          user_id: string
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          amount: number
          church_id: string
          created_at?: string | null
          id?: string
          notes?: string | null
          proof_url?: string | null
          reference_number?: string | null
          show_as_supporter?: boolean
          status?: Database["public"]["Enums"]["donation_status"] | null
          user_id: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          amount?: number
          church_id?: string
          created_at?: string | null
          id?: string
          notes?: string | null
          proof_url?: string | null
          reference_number?: string | null
          show_as_supporter?: boolean
          status?: Database["public"]["Enums"]["donation_status"] | null
          user_id?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "donations_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "church_stats"
            referencedColumns: ["church_id"]
          },
          {
            foreignKeyName: "donations_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donations_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mass_schedules: {
        Row: {
          church_id: string
          created_at: string | null
          day_of_week: string
          id: string
          language: string | null
          presiding_priest_id: string | null
          time: string
        }
        Insert: {
          church_id: string
          created_at?: string | null
          day_of_week: string
          id?: string
          language?: string | null
          presiding_priest_id?: string | null
          time: string
        }
        Update: {
          church_id?: string
          created_at?: string | null
          day_of_week?: string
          id?: string
          language?: string | null
          presiding_priest_id?: string | null
          time?: string
        }
        Relationships: [
          {
            foreignKeyName: "mass_schedules_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "church_stats"
            referencedColumns: ["church_id"]
          },
          {
            foreignKeyName: "mass_schedules_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mass_schedules_presiding_priest_id_fkey"
            columns: ["presiding_priest_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string | null
          id: string
          is_read: boolean | null
          link: string | null
          message: string
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          link?: string | null
          message: string
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          link?: string | null
          message?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      parish_applications: {
        Row: {
          address: string
          applicant_id: string | null
          celebret_url: string
          checklist: Json | null
          church_id: string | null
          contact_number: string | null
          created_at: string | null
          decree_url: string
          description: string | null
          email: string | null
          gcash_number: string | null
          id: string
          latitude: number | null
          longitude: number | null
          maya_number: string | null
          parish_name: string
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          applicant_attempts: number
          applicant_checklist: Json | null
          applicant_files_delete_after: string | null
          applicant_id_path: string | null
          applicant_legal_name: string | null
          applicant_phone: string | null
          applicant_position: string | null
          applicant_rejection_reason: string | null
          applicant_reviewed_at: string | null
          applicant_reviewed_by: string | null
          applicant_selfie_path: string | null
          applicant_status: string
          updated_at: string | null
        }
        Insert: {
          address: string
          applicant_id?: string | null
          celebret_url: string
          checklist?: Json | null
          church_id?: string | null
          contact_number?: string | null
          created_at?: string | null
          decree_url: string
          description?: string | null
          email?: string | null
          gcash_number?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          maya_number?: string | null
          parish_name: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          applicant_attempts?: number
          applicant_checklist?: Json | null
          applicant_files_delete_after?: string | null
          applicant_id_path?: string | null
          applicant_legal_name?: string | null
          applicant_phone?: string | null
          applicant_position?: string | null
          applicant_rejection_reason?: string | null
          applicant_reviewed_at?: string | null
          applicant_reviewed_by?: string | null
          applicant_selfie_path?: string | null
          applicant_status?: string
          updated_at?: string | null
        }
        Update: {
          address?: string
          applicant_id?: string | null
          celebret_url?: string
          checklist?: Json | null
          church_id?: string | null
          contact_number?: string | null
          created_at?: string | null
          decree_url?: string
          description?: string | null
          email?: string | null
          gcash_number?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          maya_number?: string | null
          parish_name?: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          applicant_attempts?: number
          applicant_checklist?: Json | null
          applicant_files_delete_after?: string | null
          applicant_id_path?: string | null
          applicant_legal_name?: string | null
          applicant_phone?: string | null
          applicant_position?: string | null
          applicant_rejection_reason?: string | null
          applicant_reviewed_at?: string | null
          applicant_reviewed_by?: string | null
          applicant_selfie_path?: string | null
          applicant_status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "parish_applications_applicant_id_fkey"
            columns: ["applicant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "parish_applications_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "parish_applications_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      priest_availability: {
        Row: {
          available_date: string | null
          blackout_end: string | null
          blackout_start: string | null
          church_id: string | null
          created_at: string | null
          day_of_week: number | null
          end_time: string | null
          id: string
          is_blocked: boolean | null
          notes: string | null
          priest_id: string
          reason: string
          start_time: string | null
          updated_at: string | null
        }
        Insert: {
          available_date?: string | null
          blackout_end?: string | null
          blackout_start?: string | null
          church_id?: string | null
          created_at?: string | null
          day_of_week?: number | null
          end_time?: string | null
          id?: string
          is_blocked?: boolean | null
          notes?: string | null
          priest_id: string
          reason?: string
          start_time?: string | null
          updated_at?: string | null
        }
        Update: {
          available_date?: string | null
          blackout_end?: string | null
          blackout_start?: string | null
          church_id?: string | null
          created_at?: string | null
          day_of_week?: number | null
          end_time?: string | null
          id?: string
          is_blocked?: boolean | null
          notes?: string | null
          priest_id?: string
          reason?: string
          start_time?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "priest_availability_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "church_stats"
            referencedColumns: ["church_id"]
          },
          {
            foreignKeyName: "priest_availability_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "priest_availability_priest_id_fkey"
            columns: ["priest_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          assigned_church_id: string | null
          avatar_url: string | null
          church_id: string | null
          created_at: string | null
          deleted_at: string | null
          archived_at: string | null
          suspended_at: string | null
          suspended_by: string | null
          suspension_reason: string | null
          email: string | null
          fcm_token: string | null
          full_name: string | null
          id: string
          is_priest?: boolean | null
          is_verified: boolean | null
          phone_number: string | null
          role: Database["public"]["Enums"]["user_role"] | null
          updated_at: string | null
        }
        Insert: {
          assigned_church_id?: string | null
          avatar_url?: string | null
          church_id?: string | null
          created_at?: string | null
          deleted_at?: string | null
          archived_at?: string | null
          suspended_at?: string | null
          suspended_by?: string | null
          suspension_reason?: string | null
          email?: string | null
          fcm_token?: string | null
          full_name?: string | null
          id: string
          is_priest?: boolean | null
          is_verified?: boolean | null
          phone_number?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
        }
        Update: {
          assigned_church_id?: string | null
          avatar_url?: string | null
          church_id?: string | null
          created_at?: string | null
          deleted_at?: string | null
          archived_at?: string | null
          suspended_at?: string | null
          suspended_by?: string | null
          suspension_reason?: string | null
          email?: string | null
          fcm_token?: string | null
          full_name?: string | null
          id?: string
          is_priest?: boolean | null
          is_verified?: boolean | null
          phone_number?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_assigned_church_id_fkey"
            columns: ["assigned_church_id"]
            isOneToOne: false
            referencedRelation: "church_stats"
            referencedColumns: ["church_id"]
          },
          {
            foreignKeyName: "profiles_assigned_church_id_fkey"
            columns: ["assigned_church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "church_stats"
            referencedColumns: ["church_id"]
          },
          {
            foreignKeyName: "profiles_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
        ]
      }
      qr_verification_codes: {
        Row: {
          attempts: number
          channel: string
          church_id: string
          created_at: string
          expires_at: string
          id: string
          otp_hash: string
          reference_code: string
          user_id: string
          verified_at: string | null
        }
        Insert: {
          attempts?: number
          channel: string
          church_id: string
          created_at?: string
          expires_at?: string
          id?: string
          otp_hash: string
          reference_code: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          attempts?: number
          channel?: string
          church_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          otp_hash?: string
          reference_code?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "qr_verification_codes_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qr_verification_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sacrament_requirements: {
        Row: {
          allowed_file_types: string[] | null
          church_id: string
          created_at: string | null
          description: string | null
          display_order: number | null
          id: string
          is_required: boolean | null
          requirement_name: string
          service_type: string
          service_type_id: string | null
        }
        Insert: {
          allowed_file_types?: string[] | null
          church_id: string
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_required?: boolean | null
          requirement_name: string
          service_type: string
          service_type_id?: string | null
        }
        Update: {
          allowed_file_types?: string[] | null
          church_id?: string
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_required?: boolean | null
          requirement_name?: string
          service_type?: string
          service_type_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sacrament_requirements_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "church_stats"
            referencedColumns: ["church_id"]
          },
          {
            foreignKeyName: "sacrament_requirements_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sacrament_requirements_service_type_id_fkey"
            columns: ["service_type_id"]
            isOneToOne: false
            referencedRelation: "church_service_types"
            referencedColumns: ["id"]
          },
        ]
      }
      service_durations: {
        Row: {
          church_id: string
          duration_minutes: number
          id: string
          max_per_day: number | null
          service_type: Database["public"]["Enums"]["sacrament_type"]
        }
        Insert: {
          church_id: string
          duration_minutes?: number
          id?: string
          max_per_day?: number | null
          service_type: Database["public"]["Enums"]["sacrament_type"]
        }
        Update: {
          church_id?: string
          duration_minutes?: number
          id?: string
          max_per_day?: number | null
          service_type?: Database["public"]["Enums"]["sacrament_type"]
        }
        Relationships: [
          {
            foreignKeyName: "service_durations_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "church_stats"
            referencedColumns: ["church_id"]
          },
          {
            foreignKeyName: "service_durations_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
        ]
      }
      system_announcements: {
        Row: {
          content: string
          created_at: string | null
          created_by: string | null
          expires_at: string | null
          id: string
          is_active: boolean | null
          title: string
          type: string | null
          updated_at: string | null
        }
        Insert: {
          content: string
          created_at?: string | null
          created_by?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          title: string
          type?: string | null
          updated_at?: string | null
        }
        Update: {
          content?: string
          created_at?: string | null
          created_by?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          title?: string
          type?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "system_announcements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          assigned_to?: string | null
          category?: string | null
          church_id: string | null
          created_at: string
          created_by: string | null
          id: string
          /** Computed column (migration 065): request with select('*, is_legacy_direct') */
          is_legacy_direct?: boolean | null
          /** Computed column (migration 072): request with select('*, other_participant_blocked') */
          other_participant_blocked?: boolean | null
          status?: string | null
          ticket_number?: string | null
          ticket_lane?: 'church' | 'platform' | null
          escalated_at?: string | null
          reopen_count?: number
          linked_ticket_id?: string | null
          sent_back_at?: string | null
          /** The person a deletion request or Report-a-person ticket is about (migration 073) */
          subject_user_id?: string | null
          title: string | null
          type: string
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          category?: string | null
          church_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          status?: string | null
          ticket_number?: string | null
          ticket_lane?: 'church' | 'platform' | null
          escalated_at?: string | null
          reopen_count?: number
          linked_ticket_id?: string | null
          sent_back_at?: string | null
          /** The person a deletion request or Report-a-person ticket is about (migration 073) */
          subject_user_id?: string | null
          title?: string | null
          type?: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          category?: string | null
          church_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          status?: string | null
          ticket_number?: string | null
          ticket_lane?: 'church' | 'platform' | null
          escalated_at?: string | null
          reopen_count?: number
          linked_ticket_id?: string | null
          sent_back_at?: string | null
          /** The person a deletion request or Report-a-person ticket is about (migration 073) */
          subject_user_id?: string | null
          title?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_participants: {
        Row: {
          conversation_id: string
          created_at: string
          id: string
          last_read_at: string | null
          user_id: string
        }
        Insert: {
          conversation_id: string
          created_at?: string
          id?: string
          last_read_at?: string | null
          user_id: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          id?: string
          last_read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_participants_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          message_type: string
          metadata: Json
          sender_id: string
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          message_type?: string
          metadata?: Json
          sender_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          message_type?: string
          metadata?: Json
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      church_stats: {
        Row: {
          appointments_last_30_days: number | null
          approved_appointments: number | null
          church_id: string | null
          church_name: string | null
          church_status: string | null
          completed_appointments: number | null
          last_updated: string | null
          pending_appointments: number | null
          staff_count: number | null
          total_appointments: number | null
          upcoming_appointments: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      verify_qr_otp: {
        Args: {
          p_church_id: string
          p_reference_code: string
          p_otp: string
        }
        Returns: boolean
      }
      church_restore_status: {
        Args: { p_church_id: string }
        Returns: Json
      }
      restore_church: {
        Args: { p_church_id: string; p_new_admin_id?: string | null }
        Returns: Json
      }
      purge_expired_archived_users: {
        Args: Record<string, never>
        Returns: number
      }
      restore_user_account: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      cancel_appointment: {
        Args: { p_appointment_id: string; p_reason: string }
        Returns: undefined
      }
      church_has_admin: {
        Args: { _church_id: string }
        Returns: boolean
      }
      is_ticket_handler: {
        Args: { _conversation_id: string; _user_id: string }
        Returns: boolean
      }
      ticket_escalate: {
        Args: { p_ticket_id: string; p_reason: string }
        Returns: undefined
      }
      ticket_request_review: {
        Args: { p_ticket_id: string }
        Returns: undefined
      }
      ticket_send_back: {
        Args: { p_ticket_id: string; p_note: string }
        Returns: undefined
      }
      ticket_request_delete: {
        Args: { p_ticket_id: string }
        Returns: undefined
      }
      ticket_request_suspend: {
        Args: { p_ticket_id: string; p_reason: string }
        Returns: undefined
      }
      ticket_request_decline: {
        Args: { p_ticket_id: string; p_note: string }
        Returns: undefined
      }
      list_escalated_ticket_stubs: {
        Args: Record<string, never>
        Returns: { ticket_number: string; escalated_at: string }[]
      }
      ticket_reopen: {
        Args: { p_ticket_id: string }
        Returns: undefined
      }
      ticket_set_status: {
        Args: { p_ticket_id: string; p_status: string }
        Returns: undefined
      }
      ticket_assign: {
        Args: { p_ticket_id: string; p_assignee: string | null }
        Returns: undefined
      }
      create_ticket: {
        Args: {
          p_lane: string
          p_church_id: string
          p_category: string
          p_subject: string
          p_message: string
          p_linked_ticket_id?: string | null
          p_subject_user_id?: string | null
        }
        Returns: string
      }
      change_appointment_celebrant: {
        Args: { p_appointment_id: string; p_new_priest_id: string; p_reason: string }
        Returns: undefined
      }
      approve_appointment: {
        Args: { p_appointment_id: string; p_priest_id?: string | null; p_admin_feedback?: string | null }
        Returns: undefined
      }
      list_direct_contacts: {
        Args: Record<PropertyKey, never>
        Returns: Array<{
          id: string
          full_name: string | null
          email: string | null
          avatar_url: string | null
          role: string
          is_priest: boolean
          church_id: string | null
          assigned_church_id: string | null
          church_name: string | null
        }>
      }
      may_start_direct: {
        Args: { _initiator: string; _target: string }
        Returns: boolean
      }
      ensure_church_staff_channel: {
        Args: { p_church_id: string }
        Returns: string
      }
      start_direct_conversation: {
        Args: { p_target: string }
        Returns: string
      }
      direct_is_legacy: {
        Args: { _conversation_id: string }
        Returns: boolean
      }
      get_my_unread_message_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_parish_clergy: {
        Args: { p_church_id: string }
        Returns: {
          designation: string
          name: string
          priest_id: string
          status: string
          title: string
        }[]
      }
      evaluate_parish_celebrants: {
        Args: {
          p_church_id: string
          p_date: string
          p_time: string | null
          p_exclude_appointment_id?: string | null
        }
        Returns: {
          badge_text: string
          badge_variant: string
          daily_count: number
          eligible: boolean
          priest_id: string
          status: string
          warnings: string[]
        }[]
      }
      check_parish_slot: {
        Args: { p_church_id: string; p_date: string; p_time: string }
        Returns: {
          has_eligible_priest: boolean
          priest_count: number
          slot_taken: boolean
        }[]
      }
      can_manage_church_services: {
        Args: { p_church_id: string }
        Returns: boolean
      }
      delete_church_service_type: {
        Args: { p_service_type_id: string }
        Returns: string
      }
      seed_church_service_types: {
        Args: { p_church_id: string }
        Returns: {
          church_id: string
          created_at: string | null
          deleted_at: string | null
          description: string | null
          display_order: number
          id: string
          is_hidden: boolean
          kind: string | null
          min_advance_days: number
          name: string
        }[]
      }
      reject_appointment: {
        Args: { p_appointment_id: string; p_admin_feedback?: string | null }
        Returns: undefined
      }
      restore_appointment: {
        Args: { p_appointment_id: string; p_reason: string }
        Returns: undefined
      }
      mark_appointment_celebrated: {
        Args: { p_appointment_id: string; p_note?: string | null }
        Returns: undefined
      }
      reschedule_appointment: {
        Args: {
          p_appointment_id: string
          p_new_date: string
          p_new_time: string
          p_new_priest_id?: string | null
          p_reason: string
        }
        Returns: undefined
      }
      light_church_candle: {
        Args: { target_church_id: string; user_intention?: string | null }
        Returns: number
      }
      delete_user_account: { Args: { p_user_id: string }; Returns: undefined }
      delete_own_account: { Args: never; Returns: undefined }
      can_delete_own_account: { Args: never; Returns: Json }
      suspend_user: { Args: { p_user_id: string; p_reason: string }; Returns: undefined }
      reactivate_user: { Args: { p_user_id: string }; Returns: undefined }
      get_user_review_summary: { Args: { p_user_id: string }; Returns: Json }
      refresh_church_stats: { Args: never; Returns: undefined }
      submit_applicant_verification: {
        Args: {
          p_application_id: string
          p_legal_name: string
          p_position: string
          p_phone: string
          p_id_path: string
          p_selfie_path: string
        }
        Returns: undefined
      }
      review_applicant_verification: {
        Args: {
          p_application_id: string
          p_passed: boolean
          p_checklist: Json
          p_reason?: string | null
        }
        Returns: undefined
      }
      approve_parish_application: {
        Args: { p_application_id: string; p_checklist: Json }
        Returns: { church_id: string; church_created: boolean }[]
      }
      church_deletion_impact: { Args: { p_church_id: string }; Returns: Json }
      delete_church: { Args: { p_church_id: string }; Returns: Json }
      set_user_role: {
        Args: {
          p_user_id: string
          p_role: Database["public"]["Enums"]["user_role"]
          p_church_id?: string | null
          p_is_priest?: boolean | null
        }
        Returns: undefined
      }
      transfer_super_admin: {
        Args: { target_user_id: string }
        Returns: Json
      }
      update_church_livestream: {
        Args: {
          p_church_id: string
          p_is_live?: boolean | null
          p_livestream_url?: string | null
          p_livestream_title?: string | null
          p_livestream_platform?: string | null
        }
        Returns: Json
      }
    }
    Enums: {
      appt_status:
      | "pending"
      | "approved"
      | "rejected"
      | "rescheduled"
      | "completed"
      | "cancelled"
      donation_status: "pending" | "verified" | "rejected"
      sacrament_type:
      | "baptism"
      | "wedding"
      | "funeral"
      | "confirmation"
      | "counseling"
      | "mass_intention"
      | "confession"
      | "anointing"
      user_role:
      | "super_admin"
      | "admin"
      | "priest"
      | "volunteer"
      | "user"
      | "church_admin"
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
    Enums: {
      appt_status: [
        "pending",
        "approved",
        "rejected",
        "rescheduled",
        "completed",
        "cancelled",
      ],
      donation_status: ["pending", "verified", "rejected"],
      sacrament_type: [
        "baptism",
        "wedding",
        "funeral",
        "confirmation",
        "counseling",
        "mass_intention",
        "confession",
        "anointing",
      ],
      user_role: [
        "super_admin",
        "admin",
        "priest",
        "volunteer",
        "user",
        "church_admin",
      ],
    },
  },
} as const

// Custom type aliases for convenience
export type ChurchAnnouncement = Tables<"church_announcements">
export type SystemAnnouncement = Tables<"system_announcements">
export type Profile = Tables<"profiles">
export type Church = Tables<"churches">
export type ChurchCandlePrayer = Tables<"church_candle_prayers">
export type Appointment = Tables<"appointments">
export type Donation = Tables<"donations">
export type MassSchedule = Tables<"mass_schedules">
export type ChurchKnowledgeChunk = Tables<"church_knowledge_chunks">
export type ChurchKnowledgeSection = Tables<"church_knowledge_sections">
export type ChurchChatLog = Tables<"church_chat_logs">
export type Conversation = Tables<"conversations">
export type ConversationParticipant = Tables<"conversation_participants">
export type Message = Tables<"messages">
export type UserRole = Enums<"user_role">

