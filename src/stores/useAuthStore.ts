import { create } from 'zustand';
import { supabase } from '../lib/supabaseClient';
import { Profile } from '../types/database.types';
import { Session, User } from '@supabase/supabase-js';

interface AuthState {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  error: string | null;

  initialize: () => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  fetchProfile: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  user: null,
  profile: null,
  loading: true,
  error: null,

  initialize: async () => {
    try {
      supabase.auth.onAuthStateChange(async (_event, session) => {
        set({ session, user: session?.user || null });
        if (session?.user) {
          await get().fetchProfile();
        } else {
          set({ profile: null });
        }
      });

      const { data: { session } } = await supabase.auth.getSession();
      set({ session, user: session?.user || null, loading: false });

      if (session?.user) {
        await get().fetchProfile();
      }
    } catch (error: any) {
      console.error('Auth initialize error:', error);
      set({ loading: false, error: null });
    }
  },

  signUp: async (email: string, password: string, displayName: string) => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: displayName },
        },
      });
      if (error) throw error;
      if (!data.user) throw new Error('Signup failed');

      if (data.session) {
        await get().fetchProfile();
      }
      set({ loading: false });
    } catch (error: any) {
      console.error('SignUp error:', error.message);
      set({ loading: false, error: error.message });
    }
  },

  signIn: async (email: string, password: string) => {
    set({ loading: true, error: null });
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      set({ loading: false });
    } catch (error: any) {
      set({ loading: false, error: error.message });
    }
  },

  signOut: async () => {
    set({ loading: true });
    const { error } = await supabase.auth.signOut();
    if (!error) {
      set({ session: null, user: null, profile: null, loading: false });
    } else {
      set({ loading: false, error: error.message });
    }
  },

  fetchProfile: async () => {
    const user = get().user;
    if (!user) return;

    const { data: profile_data, error: profile_err } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (!profile_err && profile_data) {
      set({ profile: profile_data });
    }
  },

  clearError: () => set({ error: null }),
}));
