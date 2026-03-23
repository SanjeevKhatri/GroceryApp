import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabaseClient';
import { GroceryItem } from '../types/database.types';
import { RealtimeChannel } from '@supabase/supabase-js';

interface ItemState {
  items: GroceryItem[];
  loading: boolean;
  error: string | null;
  channel: RealtimeChannel | null;

  fetchItems: (listId: string) => Promise<void>;
  addItem: (listId: string, name: string, quantity: string | null, category: string, addedBy: string) => Promise<void>;
  toggleItem: (itemId: string, currentStatus: 'pending' | 'bought') => Promise<void>;
  updateItem: (itemId: string, updates: Partial<GroceryItem>) => Promise<void>;
  deleteItem: (itemId: string) => Promise<void>;
  subscribeToItems: (listId: string) => void;
  unsubscribe: () => void;
  clearItems: () => void;
  clearError: () => void;
}

export const useItemStore = create<ItemState>()(
  persist(
    (set, get) => ({
      items: [],
      loading: false,
      error: null,
      channel: null,

      fetchItems: async (listId: string) => {
        set({ loading: true });
        const { data, error } = await supabase
          .from('items')
          .select('*')
          .eq('list_id', listId)
          .order('created_at', { ascending: true });

        if (error) {
          set({ loading: false, error: error.message });
        } else {
          set({ items: data || [], loading: false });
        }
      },

      addItem: async (listId, name, quantity, category, addedBy) => {
        set({ error: null });
        const { error } = await supabase.from('items').insert({
          list_id: listId,
          name,
          quantity,
          category,
          added_by: addedBy,
          status: 'pending',
        });
        if (error) set({ error: error.message });
      },

      toggleItem: async (itemId, currentStatus) => {
        const newStatus = currentStatus === 'pending' ? 'bought' : 'pending';
        // Optimistic update
        set((state) => ({
          items: state.items.map((i) =>
            i.id === itemId ? { ...i, status: newStatus } : i
          ),
        }));

        const { error } = await supabase
          .from('items')
          .update({ status: newStatus })
          .eq('id', itemId);

        if (error) {
          // Revert on error
          set((state) => ({
            items: state.items.map((i) =>
              i.id === itemId ? { ...i, status: currentStatus } : i
            ),
            error: error.message,
          }));
        }
      },

      updateItem: async (itemId, updates) => {
        const { error } = await supabase
          .from('items')
          .update(updates)
          .eq('id', itemId);

        if (!error) {
          set((state) => ({
            items: state.items.map((i) =>
              i.id === itemId ? { ...i, ...updates } : i
            ),
          }));
        }
      },

      deleteItem: async (itemId) => {
        // Optimistic delete
        const items = get().items;
        set((state) => ({
          items: state.items.filter((i) => i.id !== itemId),
        }));

        const { error } = await supabase.from('items').delete().eq('id', itemId);
        if (error) {
          set({ items, error: error.message });
        }
      },

      subscribeToItems: (listId: string) => {
        const existing = get().channel;
        if (existing) {
          supabase.removeChannel(existing);
        }

        const channel = supabase
          .channel(`items:${listId}`)
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'items',
              filter: `list_id=eq.${listId}`,
            },
            (payload) => {
              const state = get();
              if (payload.eventType === 'INSERT') {
                const newItem = payload.new as GroceryItem;
                if (!state.items.find((i) => i.id === newItem.id)) {
                  set({ items: [...state.items, newItem] });
                }
              } else if (payload.eventType === 'UPDATE') {
                const updated = payload.new as GroceryItem;
                set({
                  items: state.items.map((i) => (i.id === updated.id ? updated : i)),
                });
              } else if (payload.eventType === 'DELETE') {
                const old = payload.old as { id: string };
                set({
                  items: state.items.filter((i) => i.id !== old.id),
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

      clearItems: () => set({ items: [] }),
      clearError: () => set({ error: null }),
    }),
    {
      name: 'grocery-items',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ items: state.items }),
    }
  )
);
