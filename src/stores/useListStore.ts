import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabaseClient';
import { GroceryList } from '../types/database.types';
import { RealtimeChannel } from '@supabase/supabase-js';

interface ListState {
  lists: GroceryList[];
  loading: boolean;
  error: string | null;
  channel: RealtimeChannel | null;

  fetchLists: (householdId: string) => Promise<void>;
  createList: (householdId: string, name: string) => Promise<GroceryList | null>;
  completeList: (listId: string) => Promise<void>;
  deleteList: (listId: string) => Promise<void>;
  subscribeToLists: (householdId: string) => void;
  unsubscribe: () => void;
  clearError: () => void;
}

export const useListStore = create<ListState>()(
  persist(
    (set, get) => ({
      lists: [],
      loading: false,
      error: null,
      channel: null,

      fetchLists: async (householdId: string) => {
        set({ loading: true });
        const { data, error } = await supabase
          .from('lists')
          .select('*')
          .eq('household_id', householdId)
          .order('created_at', { ascending: false });

        if (error) {
          set({ loading: false, error: error.message });
        } else {
          set({ lists: data || [], loading: false });
        }
      },

      createList: async (householdId: string, name: string) => {
        set({ error: null });
        const { data, error } = await supabase
          .from('lists')
          .insert({ household_id: householdId, name })
          .select()
          .single();

        if (error) {
          set({ error: error.message });
          return null;
        }
        return data;
      },

      completeList: async (listId: string) => {
        const { error } = await supabase
          .from('lists')
          .update({ completed_at: new Date().toISOString() })
          .eq('id', listId);

        if (!error) {
          set((state) => ({
            lists: state.lists.map((l) =>
              l.id === listId ? { ...l, completed_at: new Date().toISOString() } : l
            ),
          }));
        }
      },

      deleteList: async (listId: string) => {
        const { error } = await supabase.from('lists').delete().eq('id', listId);
        if (!error) {
          set((state) => ({
            lists: state.lists.filter((l) => l.id !== listId),
          }));
        }
      },

      subscribeToLists: (householdId: string) => {
        const existing = get().channel;
        if (existing) {
          supabase.removeChannel(existing);
        }

        const channel = supabase
          .channel(`lists:${householdId}`)
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'lists',
              filter: `household_id=eq.${householdId}`,
            },
            (payload) => {
              const state = get();
              if (payload.eventType === 'INSERT') {
                const newList = payload.new as GroceryList;
                if (!state.lists.find((l) => l.id === newList.id)) {
                  set({ lists: [newList, ...state.lists] });
                }
              } else if (payload.eventType === 'UPDATE') {
                const updated = payload.new as GroceryList;
                set({
                  lists: state.lists.map((l) => (l.id === updated.id ? updated : l)),
                });
              } else if (payload.eventType === 'DELETE') {
                const old = payload.old as { id: string };
                set({
                  lists: state.lists.filter((l) => l.id !== old.id),
                });
              }
            }
          )
          .subscribe();

        set({ channel });
      },

      unsubscribe: () => {
        const channel = get().channel;
        if (channel) {
          supabase.removeChannel(channel);
          set({ channel: null });
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'grocery-lists',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ lists: state.lists }),
    }
  )
);
