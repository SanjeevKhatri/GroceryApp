import { create } from 'zustand';
import { supabase } from '../lib/supabaseClient';
import { Household, Profile } from '../types/database.types';

interface HouseholdState {
  household: Household | null;
  members: Profile[];
  inviteCode: string | null;
  loading: boolean;
  error: string | null;

  fetchHousehold: (householdId: string) => Promise<void>;
  fetchMembers: (householdId: string) => Promise<void>;
  generateInviteCode: (householdId: string, userId: string) => Promise<string | null>;
  joinHousehold: (code: string, userId: string) => Promise<void>;
  updateHouseholdName: (householdId: string, newName: string) => Promise<void>;
  clearError: () => void;
}

export const useHouseholdStore = create<HouseholdState>((set, get) => ({
  household: null,
  members: [],
  inviteCode: null,
  loading: false,
  error: null,

  fetchHousehold: async (householdId: string) => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('households')
        .select('*')
        .eq('id', householdId)
        .single();
      if (error) throw error;
      set({ household: data, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  fetchMembers: async (householdId: string) => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('household_id', householdId);

      if (error) throw error;
      set({ members: data || [], loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  generateInviteCode: async (householdId: string, userId: string) => {
    set({ loading: true, error: null });
    try {
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      
      const { error } = await supabase.from('household_invites').insert({
        household_id: householdId,
        code,
        created_by: userId,
      });

      if (error) throw error;
      set({ inviteCode: code, loading: false });
      return code;
    } catch (error: any) {
      set({ error: error.message, loading: false });
      return null;
    }
  },

  joinHousehold: async (code: string, userId: string) => {
    set({ loading: true, error: null });
    try {
      const { data, error: inviteError } = await supabase
        .from('household_invites')
        .select('household_id')
        .eq('code', code)
        .single();

      if (inviteError || !data) throw new Error('Invalid or expired invite code');

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ household_id: data.household_id })
        .eq('id', userId);

      if (updateError) throw updateError;
      
      set({ loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  updateHouseholdName: async (householdId: string, newName: string) => {
    set({ loading: true, error: null });
    try {
      const { error } = await supabase
        .from('households')
        .update({ name: newName })
        .eq('id', householdId);

      if (error) throw error;
      set(state => ({
        household: state.household ? { ...state.household, name: newName } : null,
        loading: false
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
