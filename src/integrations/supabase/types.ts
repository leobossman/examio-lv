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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      ai_tutor_usage: {
        Row: {
          count: number
          day: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          day: string
          updated_at?: string
          user_id: string
        }
        Update: {
          count?: number
          day?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_tutor_usage_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      attempts: {
        Row: {
          correct: boolean
          created_at: string
          id: string
          points_earned: number
          task_id: string
          time_spent_sec: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          correct?: boolean
          created_at?: string
          id?: string
          points_earned?: number
          task_id: string
          time_spent_sec?: number
          user_id: string
        }
        Update: {
          correct?: boolean
          created_at?: string
          id?: string
          points_earned?: number
          task_id?: string
          time_spent_sec?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attempts_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      diagnostic_runs: {
        Row: {
          completed_at: string | null
          created_at: string
          grade: string
          id: string
          level: string
          score: number | null
          subject: string
          task_ids: string[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          grade: string
          id?: string
          level: string
          score?: number | null
          subject: string
          task_ids: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          grade?: string
          id?: string
          level?: string
          score?: number | null
          subject?: string
          task_ids?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      duels: {
        Row: {
          created_at: string
          finished_at: string | null
          id: string
          mistakes: NonNullable<Json>
          opponent_kind: string
          opponent_name: string
          opponent_score: number
          opponent_seconds: number
          outcome: string | null
          score: number | null
          seconds: number | null
          status: string
          subject: string
          task_ids: string[]
          user_id: string
          xp_awarded: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          finished_at?: string | null
          id?: string
          mistakes?: NonNullable<Json>
          opponent_kind: string
          opponent_name: string
          opponent_score: number
          opponent_seconds: number
          outcome?: string | null
          score?: number | null
          seconds?: number | null
          status?: string
          subject: string
          task_ids: string[]
          user_id: string
          xp_awarded?: number
        }
        Update: {
          created_at?: string
          finished_at?: string | null
          id?: string
          mistakes?: NonNullable<Json>
          opponent_kind?: string
          opponent_name?: string
          opponent_score?: number
          opponent_seconds?: number
          outcome?: string | null
          score?: number | null
          seconds?: number | null
          status?: string
          subject?: string
          task_ids?: string[]
          user_id?: string
          xp_awarded?: number
        }
        Relationships: []
      }
      essay_prompts: {
        Row: {
          created_at: string
          id: string
          level: string
          max_words: number
          min_words: number
          prompt: string
          rubric: NonNullable<Json>
          source: string
          status: string
          subject: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          level: string
          max_words?: number
          min_words?: number
          prompt: string
          rubric?: NonNullable<Json>
          source?: string
          status?: string
          subject: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          level?: string
          max_words?: number
          min_words?: number
          prompt?: string
          rubric?: NonNullable<Json>
          source?: string
          status?: string
          subject?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      essay_submissions: {
        Row: {
          created_at: string
          id: string
          prompt_id: string
          result: Json | null
          text: string
          total: number | null
          user_id: string
          word_count: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          prompt_id: string
          result?: Json | null
          text: string
          total?: number | null
          user_id: string
          word_count?: number
        }
        Update: {
          created_at?: string
          id?: string
          prompt_id?: string
          result?: Json | null
          text?: string
          total?: number | null
          user_id?: string
          word_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "essay_submissions_prompt_id_fkey"
            columns: ["prompt_id"]
            isOneToOne: false
            referencedRelation: "essay_prompts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "essay_submissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      flashcard_days: {
        Row: {
          day: string
          reviews: number
          user_id: string
          xp: number
        }
        ComputedFields: never
        Insert: {
          day: string
          reviews?: number
          user_id: string
          xp?: number
        }
        Update: {
          day?: string
          reviews?: number
          user_id?: string
          xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "flashcard_days_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      flashcard_reviews: {
        Row: {
          card_id: string
          created_at: string
          due_at: string
          ease: number
          interval_days: number
          last_reviewed_at: string
          reps: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          card_id: string
          created_at?: string
          due_at?: string
          ease?: number
          interval_days?: number
          last_reviewed_at?: string
          reps?: number
          user_id: string
        }
        Update: {
          card_id?: string
          created_at?: string
          due_at?: string
          ease?: number
          interval_days?: number
          last_reviewed_at?: string
          reps?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "flashcard_reviews_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "flashcards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flashcard_reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      flashcards: {
        Row: {
          back: string
          created_at: string
          front: string
          id: string
          level: string
          source: string
          status: string
          subject: string
          topic: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          back: string
          created_at?: string
          front: string
          id?: string
          level: string
          source?: string
          status?: string
          subject: string
          topic?: string
          updated_at?: string
        }
        Update: {
          back?: string
          created_at?: string
          front?: string
          id?: string
          level?: string
          source?: string
          status?: string
          subject?: string
          topic?: string
          updated_at?: string
        }
        Relationships: []
      }
      friendships: {
        Row: {
          addressee: string
          created_at: string
          requester: string
          status: string
        }
        ComputedFields: never
        Insert: {
          addressee: string
          created_at?: string
          requester: string
          status?: string
        }
        Update: {
          addressee?: string
          created_at?: string
          requester?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "friendships_addressee_fkey"
            columns: ["addressee"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "friendships_requester_fkey"
            columns: ["requester"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      persona_summaries: {
        Row: {
          created_at: string
          summary: string
          user_id: string
          week: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          summary: string
          user_id: string
          week: string
        }
        Update: {
          created_at?: string
          summary?: string
          user_id?: string
          week?: string
        }
        Relationships: [
          {
            foreignKeyName: "persona_summaries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          baseline: string | null
          created_at: string
          display_name: string | null
          exams: NonNullable<Json>
          goal: string | null
          grade: string | null
          id: string
          onboarded: boolean
          starting_difficulty: number | null
          streak: number
          struggle: string | null
          updated_at: string
          xp: number
        }
        ComputedFields: never
        Insert: {
          baseline?: string | null
          created_at?: string
          display_name?: string | null
          exams?: NonNullable<Json>
          goal?: string | null
          grade?: string | null
          id: string
          onboarded?: boolean
          starting_difficulty?: number | null
          streak?: number
          struggle?: string | null
          updated_at?: string
          xp?: number
        }
        Update: {
          baseline?: string | null
          created_at?: string
          display_name?: string | null
          exams?: NonNullable<Json>
          goal?: string | null
          grade?: string | null
          id?: string
          onboarded?: boolean
          starting_difficulty?: number | null
          streak?: number
          struggle?: string | null
          updated_at?: string
          xp?: number
        }
        Relationships: []
      }
      simulator_sessions: {
        Row: {
          created_at: string
          id: string
          level: string
          mistakes: NonNullable<Json>
          part_scores: NonNullable<Json>
          part_seconds: NonNullable<Json>
          score: number
          subject: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          level: string
          mistakes?: NonNullable<Json>
          part_scores?: NonNullable<Json>
          part_seconds?: NonNullable<Json>
          score: number
          subject: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          level?: string
          mistakes?: NonNullable<Json>
          part_scores?: NonNullable<Json>
          part_seconds?: NonNullable<Json>
          score?: number
          subject?: string
          user_id?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          answer: string
          created_at: string
          difficulty: number
          exam_part: number | null
          explanation: string
          grades: string[]
          id: string
          level: string | null
          options: NonNullable<Json>
          points: number
          question: string
          source: string
          status: string
          steps: NonNullable<Json>
          subject: string
          topic: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer?: string
          created_at?: string
          difficulty?: number
          exam_part?: number | null
          explanation?: string
          grades: string[]
          id: string
          level?: string | null
          options?: NonNullable<Json>
          points?: number
          question: string
          source?: string
          status?: string
          steps?: NonNullable<Json>
          subject: string
          topic: string
          type: string
          updated_at?: string
        }
        Update: {
          answer?: string
          created_at?: string
          difficulty?: number
          exam_part?: number | null
          explanation?: string
          grades?: string[]
          id?: string
          level?: string | null
          options?: NonNullable<Json>
          points?: number
          question?: string
          source?: string
          status?: string
          steps?: NonNullable<Json>
          subject?: string
          topic?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      team_members: {
        Row: {
          joined_at: string
          team_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          joined_at?: string
          team_id: string
          user_id: string
        }
        Update: {
          joined_at?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          code: string
          created_at: string
          id: string
          name: string
          owner: string
          weekly_goal_xp: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          name: string
          owner: string
          weekly_goal_xp?: number
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          name?: string
          owner?: string
          weekly_goal_xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "teams_owner_fkey"
            columns: ["owner"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_achievements: {
        Row: {
          code: string
          earned_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          earned_at?: string
          user_id: string
        }
        Update: {
          code?: string
          earned_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      compute_xp: { Args: { p_user: string }; Returns: number }
      content_matches_profile: {
        Args: { p_level: string; p_subject: string; p_user: string }
        Returns: boolean
      }
      finish_duel: {
        Args: { p_answers: Json; p_duel_id: string; p_user_id: string }
        Returns: Json
      }
      finish_graded_duel: {
        Args: { p_duel_id: string; p_graded: Json; p_user_id: string }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      learning_leaderboard: {
        Args: Record<PropertyKey, never>
        Returns: {
          is_self: boolean
          name: string
          streak: number
          xp: number
        }[]
      }
      learning_leaderboard_for_user: {
        Args: { p_user_id: string }
        Returns: {
          is_self: boolean
          name: string
          streak: number
          xp: number
        }[]
      }
      my_team_id: { Args: Record<PropertyKey, never>; Returns: string }
      normalize_answer: { Args: { p_value: string }; Returns: string }
      record_attempt: {
        Args: {
          p_answer: string
          p_self_points?: number
          p_task_id: string
          p_time_spent_sec: number
          p_user_id: string
        }
        Returns: Json
      }
      record_attempt_internal: {
        Args: {
          p_answer: string
          p_self_points?: number
          p_task_id: string
          p_time_spent_sec: number
        }
        Returns: Json
      }
      record_flashcard_review: {
        Args: {
          p_card_id: string
          p_ease: number
          p_interval_days: number
          p_new_limit: number
          p_reps: number
          p_user_id: string
          p_xp: number
          p_xp_cap: number
        }
        Returns: Json
      }
      record_graded_attempt: {
        Args: {
          p_correct: boolean
          p_points_earned: number
          p_task_id: string
          p_time_spent_sec: number
          p_user_id: string
        }
        Returns: Json
      }
      refund_tutor_message: { Args: { p_user_id: string }; Returns: undefined }
      start_essay_submission: {
        Args: {
          p_limit: number
          p_prompt_id: string
          p_text: string
          p_user_id: string
          p_word_count: number
        }
        Returns: string
      }
      task_matches_profile: {
        Args: {
          p_grades: string[]
          p_level: string
          p_subject: string
          p_user: string
        }
        Returns: boolean
      }
      use_tutor_message: {
        Args: { p_limit: number; p_user_id: string }
        Returns: number
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
