// ============================================================
// RABINJA PROJEX — Production Supabase Database Type Definitions
// ============================================================

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface CompetitionRound {
  name: string;
  dates: string;
  desc: string;
}

export interface Database {
  public: {
    Tables: {
      teams: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
          name: string;
          username: string;
          logo_url: string;
          bio: string | null;
          track: string | null;
          created_by: string;
          is_rabinjathon_prime_1: boolean;
          is_official_squad: boolean;
        };
        Insert: {
          id?: string;
          name: string;
          username: string;
          logo_url: string;
          bio?: string | null;
          track?: string | null;
          created_by: string;
          is_rabinjathon_prime_1?: boolean;
          is_official_squad?: boolean;
        };
        Update: {
          name?: string;
          username?: string;
          logo_url?: string;
          bio?: string | null;
          track?: string | null;
          is_rabinjathon_prime_1?: boolean;
        };
      };
      profiles: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
          display_name: string;
          username: string;
          avatar_url: string | null;
          team_id: string | null;
          role: 'member' | 'lead' | 'judge' | 'admin';
          bio: string | null;
          contact_email: string | null;
          contact_github: string | null;
          contact_linkedin: string | null;
          contact_discord: string | null;
          early_updates_opt_in: boolean;
          onboarding_completed: boolean;
        };
        Insert: {
          id: string;
          display_name: string;
          username: string;
          avatar_url?: string | null;
          team_id?: string | null;
          role?: 'member' | 'lead' | 'judge' | 'admin';
          bio?: string | null;
          contact_email?: string | null;
          contact_github?: string | null;
          contact_linkedin?: string | null;
          contact_discord?: string | null;
          early_updates_opt_in?: boolean;
          onboarding_completed?: boolean;
        };
        Update: {
          display_name?: string;
          username?: string;
          avatar_url?: string | null;
          team_id?: string | null;
          bio?: string | null;
          contact_email?: string | null;
          contact_github?: string | null;
          contact_linkedin?: string | null;
          contact_discord?: string | null;
          early_updates_opt_in?: boolean;
          onboarding_completed?: boolean;
        };
      };
      competitions: {
        Row: {
          id: string;
          slug: string;
          name: string;
          organizer: string;
          country: string;
          country_code: string;
          flag: string;
          logo_url: string | null;
          mode: 'Online' | 'In-Person' | 'Hybrid';
          status: 'Registration Open' | 'Upcoming' | 'Ongoing' | 'Closed';
          team_size: string;
          domain: string;
          registration_deadline: string;
          dates: string;
          prize: string;
          brief: string;
          description: string;
          external_url: string;
          is_rabinja_official: boolean;
          rounds: Json | null;
          eligibility: string[] | null;
          rules: string[] | null;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['competitions']['Row'], 'updated_at'>;
        Update: Partial<Database['public']['Tables']['competitions']['Insert']>;
      };
      round_winners: {
        Row: {
          id: string;
          announced_at: string;
          event_slug: string;
          event_name: string;
          round_number: number;
          round_title: string;
          rank: number;
          award_title: string;
          team_id: string | null;
          team_name: string;
          team_username: string | null;
          team_logo_url: string | null;
          summary: string | null;
        };
        Insert: Omit<Database['public']['Tables']['round_winners']['Row'], 'id' | 'announced_at'>;
        Update: Partial<Database['public']['Tables']['round_winners']['Insert']>;
      };
      saved_teams: {
        Row: {
          id: string;
          created_at: string;
          user_id: string;
          team_id: string;
        };
        Insert: {
          user_id: string;
          team_id: string;
        };
        Update: never;
      };
      saved_contacts: {
        Row: {
          id: string;
          created_at: string;
          user_id: string;
          contact_profile_id: string | null;
          display_name: string;
          username: string | null;
          team_name: string | null;
          contact_email: string | null;
          contact_github: string | null;
          contact_linkedin: string | null;
          contact_discord: string | null;
          notes: string | null;
        };
        Insert: {
          user_id: string;
          contact_profile_id?: string | null;
          display_name: string;
          username?: string | null;
          team_name?: string | null;
          contact_email?: string | null;
          contact_github?: string | null;
          contact_linkedin?: string | null;
          contact_discord?: string | null;
          notes?: string | null;
        };
        Update: {
          display_name?: string;
          username?: string | null;
          team_name?: string | null;
          contact_email?: string | null;
          contact_github?: string | null;
          contact_linkedin?: string | null;
          contact_discord?: string | null;
          notes?: string | null;
        };
      };
      rabinjathon_updates: {
        Row: {
          id: string;
          created_at: string;
          title: string;
          summary: string;
          tag: 'Early Update' | 'Offer' | 'Round Alert' | 'Announcement';
          action_label: string | null;
          action_url: string | null;
          is_active: boolean;
        };
        Insert: Omit<Database['public']['Tables']['rabinjathon_updates']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['rabinjathon_updates']['Insert']>;
      };
      media_items: {
        Row: {
          id: string;
          created_at: string;
          title: string;
          source_label: string;
          media_url: string;
          category: 'team_submission' | 'rabinja_original';
          team_id: string | null;
          is_active: boolean;
        };
        Insert: Omit<Database['public']['Tables']['media_items']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['media_items']['Insert']>;
      };
      // Legacy type aliases kept only so unrefactored routes continue compiling cleanly
      projects: {
        Row: {
          tech_stack: string[];
          tags: string[];
          team_members: string[];
          [key: string]: any;
        };
        Insert: Record<string, any>;
        Update: Record<string, any>;
      };
      events: {
        Row: Record<string, any>;
        Insert: Record<string, any>;
        Update: Record<string, any>;
      };
      votes: {
        Row: Record<string, any>;
        Insert: Record<string, any>;
        Update: never;
      };
      ratings: {
        Row: Record<string, any>;
        Insert: Record<string, any>;
        Update: Record<string, any>;
      };
      comments: {
        Row: Record<string, any>;
        Insert: Record<string, any>;
        Update: Record<string, any>;
      };
      discussions: {
        Row: Record<string, any>;
        Insert: Record<string, any>;
        Update: Record<string, any>;
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
  };
}
