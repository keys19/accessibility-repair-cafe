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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      comments: {
        Row: {
          author_id: string | null
          body: string
          created_at: string
          id: string
          is_anonymous: boolean
          is_hidden: boolean
          parent_id: string | null
          post_id: string
          section: Database["public"]["Enums"]["comment_section"]
          upvote_count: number
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          body: string
          created_at?: string
          id?: string
          is_anonymous?: boolean
          is_hidden?: boolean
          parent_id?: string | null
          post_id: string
          section?: Database["public"]["Enums"]["comment_section"]
          upvote_count?: number
        }
        Update: {
          author_id?: string | null
          body?: string
          created_at?: string
          id?: string
          is_anonymous?: boolean
          is_hidden?: boolean
          parent_id?: string | null
          post_id?: string
          section?: Database["public"]["Enums"]["comment_section"]
          upvote_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comments_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts_public"
            referencedColumns: ["id"]
          },
        ]
      }
      communities: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          place_tag_id: string | null
          rules: string | null
          start_guide: string | null
          type: Database["public"]["Enums"]["community_type"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          place_tag_id?: string | null
          rules?: string | null
          start_guide?: string | null
          type: Database["public"]["Enums"]["community_type"]
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          place_tag_id?: string | null
          rules?: string | null
          start_guide?: string | null
          type?: Database["public"]["Enums"]["community_type"]
        }
        Relationships: [
          {
            foreignKeyName: "communities_place_tag_id_fkey"
            columns: ["place_tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      guide_edits: {
        Row: {
          author_id: string | null
          created_at: string
          guide_id: string
          id: string
          proposed_body: string
          status: Database["public"]["Enums"]["edit_status"]
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          created_at?: string
          guide_id: string
          id?: string
          proposed_body: string
          status?: Database["public"]["Enums"]["edit_status"]
        }
        Update: {
          author_id?: string | null
          created_at?: string
          guide_id?: string
          id?: string
          proposed_body?: string
          status?: Database["public"]["Enums"]["edit_status"]
        }
        Relationships: [
          {
            foreignKeyName: "guide_edits_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guide_edits_guide_id_fkey"
            columns: ["guide_id"]
            isOneToOne: false
            referencedRelation: "guides"
            referencedColumns: ["id"]
          },
        ]
      }
      guide_tags: {
        Row: {
          guide_id: string
          tag_id: string
        }
        ComputedFields: never
        Insert: {
          guide_id: string
          tag_id: string
        }
        Update: {
          guide_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guide_tags_guide_id_fkey"
            columns: ["guide_id"]
            isOneToOne: false
            referencedRelation: "guides"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guide_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      guides: {
        Row: {
          author_id: string | null
          body: string
          created_at: string
          id: string
          source_post_id: string | null
          title: string
          updated_at: string
          upvote_count: number
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          body?: string
          created_at?: string
          id?: string
          source_post_id?: string | null
          title: string
          updated_at?: string
          upvote_count?: number
        }
        Update: {
          author_id?: string | null
          body?: string
          created_at?: string
          id?: string
          source_post_id?: string | null
          title?: string
          updated_at?: string
          upvote_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "guides_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guides_source_post_id_fkey"
            columns: ["source_post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guides_source_post_id_fkey"
            columns: ["source_post_id"]
            isOneToOne: false
            referencedRelation: "posts_public"
            referencedColumns: ["id"]
          },
        ]
      }
      memberships: {
        Row: {
          community_id: string
          joined_at: string
          last_seen_at: string
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          community_id: string
          joined_at?: string
          last_seen_at?: string
          profile_id: string
        }
        Update: {
          community_id?: string
          joined_at?: string
          last_seen_at?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "memberships_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memberships_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      post_images: {
        Row: {
          alt: string
          created_at: string
          id: string
          position: number
          post_id: string
          url: string
        }
        ComputedFields: never
        Insert: {
          alt: string
          created_at?: string
          id?: string
          position: number
          post_id: string
          url: string
        }
        Update: {
          alt?: string
          created_at?: string
          id?: string
          position?: number
          post_id?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_images_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_images_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts_public"
            referencedColumns: ["id"]
          },
        ]
      }
      post_tags: {
        Row: {
          post_id: string
          tag_id: string
        }
        ComputedFields: never
        Insert: {
          post_id: string
          tag_id: string
        }
        Update: {
          post_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_tags_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_tags_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          answer_id: string | null
          author_id: string | null
          body: string
          comment_count: number
          community_id: string | null
          created_at: string
          id: string
          is_anonymous: boolean
          is_hidden: boolean
          screenshot_alt: string | null
          screenshot_url: string | null
          status: Database["public"]["Enums"]["post_status"]
          title: string
          type: Database["public"]["Enums"]["post_type"]
          updated_at: string
          upvote_count: number
          view_count: number
        }
        ComputedFields: never
        Insert: {
          answer_id?: string | null
          author_id?: string | null
          body?: string
          comment_count?: number
          community_id?: string | null
          created_at?: string
          id?: string
          is_anonymous?: boolean
          is_hidden?: boolean
          screenshot_alt?: string | null
          screenshot_url?: string | null
          status?: Database["public"]["Enums"]["post_status"]
          title: string
          type?: Database["public"]["Enums"]["post_type"]
          updated_at?: string
          upvote_count?: number
          view_count?: number
        }
        Update: {
          answer_id?: string | null
          author_id?: string | null
          body?: string
          comment_count?: number
          community_id?: string | null
          created_at?: string
          id?: string
          is_anonymous?: boolean
          is_hidden?: boolean
          screenshot_alt?: string | null
          screenshot_url?: string | null
          status?: Database["public"]["Enums"]["post_status"]
          title?: string
          type?: Database["public"]["Enums"]["post_type"]
          updated_at?: string
          upvote_count?: number
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "posts_answer_fk"
            columns: ["answer_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_answer_fk"
            columns: ["answer_id"]
            isOneToOne: false
            referencedRelation: "comments_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_prefs: {
        Row: {
          contrast: Database["public"]["Enums"]["contrast_pref"]
          font: string
          line_spacing: string
          profile_id: string
          reduce_motion: boolean
          text_size: string
          theme: Database["public"]["Enums"]["theme_pref"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contrast?: Database["public"]["Enums"]["contrast_pref"]
          font?: string
          line_spacing?: string
          profile_id: string
          reduce_motion?: boolean
          text_size?: string
          theme?: Database["public"]["Enums"]["theme_pref"]
          updated_at?: string
        }
        Update: {
          contrast?: Database["public"]["Enums"]["contrast_pref"]
          font?: string
          line_spacing?: string
          profile_id?: string
          reduce_motion?: boolean
          text_size?: string
          theme?: Database["public"]["Enums"]["theme_pref"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_prefs_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_roles: {
        Row: {
          profile_id: string
          role: Database["public"]["Enums"]["member_role"]
        }
        ComputedFields: never
        Insert: {
          profile_id: string
          role: Database["public"]["Enums"]["member_role"]
        }
        Update: {
          profile_id?: string
          role?: Database["public"]["Enums"]["member_role"]
        }
        Relationships: [
          {
            foreignKeyName: "profile_roles_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          id: string
          is_admin: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          id: string
          is_admin?: boolean
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          is_admin?: boolean
        }
        Relationships: []
      }
      reports: {
        Row: {
          created_at: string
          id: string
          item_id: string
          item_type: Database["public"]["Enums"]["report_item"]
          reason: string | null
          reporter_id: string | null
          status: Database["public"]["Enums"]["report_status"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          item_type: Database["public"]["Enums"]["report_item"]
          reason?: string | null
          reporter_id?: string | null
          status?: Database["public"]["Enums"]["report_status"]
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          item_type?: Database["public"]["Enums"]["report_item"]
          reason?: string | null
          reporter_id?: string | null
          status?: Database["public"]["Enums"]["report_status"]
        }
        Relationships: [
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_folder_items: {
        Row: {
          folder_id: string
          saved_item_id: string
        }
        ComputedFields: never
        Insert: {
          folder_id: string
          saved_item_id: string
        }
        Update: {
          folder_id?: string
          saved_item_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_folder_items_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "saved_folders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_folder_items_saved_item_id_fkey"
            columns: ["saved_item_id"]
            isOneToOne: false
            referencedRelation: "saved_items"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_folders: {
        Row: {
          created_at: string
          id: string
          is_public: boolean
          name: string
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_public?: boolean
          name: string
          profile_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_public?: boolean
          name?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_folders_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_items: {
        Row: {
          id: string
          item_id: string
          item_type: Database["public"]["Enums"]["saved_kind"]
          profile_id: string
          saved_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          item_id: string
          item_type: Database["public"]["Enums"]["saved_kind"]
          profile_id: string
          saved_at?: string
        }
        Update: {
          id?: string
          item_id?: string
          item_type?: Database["public"]["Enums"]["saved_kind"]
          profile_id?: string
          saved_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_items_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tag_follows: {
        Row: {
          created_at: string
          profile_id: string
          tag_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          profile_id: string
          tag_id: string
        }
        Update: {
          created_at?: string
          profile_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tag_follows_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tag_follows_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      tags: {
        Row: {
          created_at: string
          id: string
          kind: Database["public"]["Enums"]["tag_kind"]
          name: string
          parent_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: Database["public"]["Enums"]["tag_kind"]
          name: string
          parent_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["tag_kind"]
          name?: string
          parent_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tags_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      upvotes: {
        Row: {
          created_at: string
          item_id: string
          item_type: Database["public"]["Enums"]["vote_item"]
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          item_id: string
          item_type: Database["public"]["Enums"]["vote_item"]
          profile_id: string
        }
        Update: {
          created_at?: string
          item_id?: string
          item_type?: Database["public"]["Enums"]["vote_item"]
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "upvotes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      comments_public: {
        Row: {
          author_id: string | null
          author_name: string | null
          body: string | null
          created_at: string | null
          id: string | null
          is_anonymous: boolean | null
          is_mine: boolean | null
          parent_id: string | null
          post_id: string | null
          section: Database["public"]["Enums"]["comment_section"] | null
          upvote_count: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comments_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts_public"
            referencedColumns: ["id"]
          },
        ]
      }
      posts_public: {
        Row: {
          answer_id: string | null
          author_id: string | null
          author_name: string | null
          body: string | null
          comment_count: number | null
          community_id: string | null
          created_at: string | null
          id: string | null
          images: Json | null
          is_anonymous: boolean | null
          is_mine: boolean | null
          screenshot_alt: string | null
          screenshot_url: string | null
          status: Database["public"]["Enums"]["post_status"] | null
          tag_ids: string[] | null
          title: string | null
          type: Database["public"]["Enums"]["post_type"] | null
          updated_at: string | null
          upvote_count: number | null
          view_count: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "posts_answer_fk"
            columns: ["answer_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_answer_fk"
            columns: ["answer_id"]
            isOneToOne: false
            referencedRelation: "comments_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      increment_post_view: { Args: { p_post_id: string }; Returns: undefined }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      resolve_reports: {
        Args: {
          p_item_id: string
          p_item_type: Database["public"]["Enums"]["report_item"]
          p_status: Database["public"]["Enums"]["report_status"]
        }
        Returns: undefined
      }
    }
    Enums: {
      comment_section: "talk" | "fix" | "resources"
      community_type: "topic" | "local"
      contrast_pref: "default" | "high"
      edit_status: "pending" | "accepted" | "rejected"
      member_role: "lived_experience" | "supporter" | "tech_helper"
      post_status: "open" | "solved"
      post_type: "question" | "discussion" | "feature_request"
      report_item: "post" | "comment"
      report_status: "pending" | "approved" | "removed"
      saved_kind: "post" | "guide"
      tag_kind: "need" | "device" | "place" | "topic" | "app"
      theme_pref: "light" | "dark" | "system"
      vote_item: "post" | "comment" | "guide"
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
      comment_section: ["talk", "fix", "resources"],
      community_type: ["topic", "local"],
      contrast_pref: ["default", "high"],
      edit_status: ["pending", "accepted", "rejected"],
      member_role: ["lived_experience", "supporter", "tech_helper"],
      post_status: ["open", "solved"],
      post_type: ["question", "discussion", "feature_request"],
      report_item: ["post", "comment"],
      report_status: ["pending", "approved", "removed"],
      saved_kind: ["post", "guide"],
      tag_kind: ["need", "device", "place", "topic", "app"],
      theme_pref: ["light", "dark", "system"],
      vote_item: ["post", "comment", "guide"],
    },
  },
} as const
