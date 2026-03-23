import { create } from 'zustand';
import { supabase } from '../lib/supabaseClient';
import { Receipt, ReceiptItem } from '../types/database.types';
import * as ImagePicker from 'expo-image-picker';

interface ReceiptState {
  receipts: Receipt[];
  receiptItems: ReceiptItem[];
  processing: boolean;
  loading: boolean;
  error: string | null;

  pickImage: () => Promise<string | null>;
  uploadReceipt: (listId: string, imageUri: string) => Promise<Receipt | null>;
  processOCR: (imageUri: string, receiptId: string) => Promise<void>;
  fetchReceipts: (listId: string) => Promise<void>;
  fetchReceiptItems: (receiptId: string) => Promise<void>;
  updateReceiptItem: (itemId: string, updates: Partial<ReceiptItem>) => Promise<void>;
  deleteReceiptItem: (itemId: string) => Promise<void>;
  addReceiptItem: (receiptId: string, name: string, price: number | null) => Promise<void>;
  clearError: () => void;
}

export const useReceiptStore = create<ReceiptState>((set, get) => ({
  receipts: [],
  receiptItems: [],
  processing: false,
  loading: false,
  error: null,

  pickImage: async () => {
    const permResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permResult.granted) {
      set({ error: 'Permission to access gallery was denied' });
      return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (result.canceled || !result.assets[0]) return null;
    return result.assets[0].uri;
  },

  uploadReceipt: async (listId: string, imageUri: string) => {
    set({ loading: true, error: null });
    try {
      const fileName = `receipt_${Date.now()}.jpg`;
      const response = await fetch(imageUri);
      const blob = await response.blob();

      const { error: uploadError } = await supabase.storage
        .from('receipts')
        .upload(fileName, blob, { contentType: 'image/jpeg' });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('receipts')
        .getPublicUrl(fileName);

      const { data: receipt, error: insertError } = await supabase
        .from('receipts')
        .insert({
          list_id: listId,
          image_url: urlData.publicUrl,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      set((state) => ({
        receipts: [...state.receipts, receipt],
        loading: false,
      }));
      return receipt;
    } catch (error: any) {
      set({ loading: false, error: error.message });
      return null;
    }
  },

  processOCR: async (imageUri: string, receiptId: string) => {
    set({ processing: true, error: null });
    try {
      // Simple regex-based parsing for receipt-like text
      // In production, you'd use a proper OCR service
      // For now, we'll provide a manual entry interface primarily
      // and attempt basic OCR extraction where possible

      // Placeholder: OCR on mobile is complex; users can manually add items
      // The receipt image is already saved for reference
      set({ processing: false });
    } catch (error: any) {
      set({ processing: false, error: error.message });
    }
  },

  fetchReceipts: async (listId: string) => {
    set({ loading: true });
    const { data, error } = await supabase
      .from('receipts')
      .select('*')
      .eq('list_id', listId)
      .order('created_at', { ascending: false });

    if (error) {
      set({ loading: false, error: error.message });
    } else {
      set({ receipts: data || [], loading: false });
    }
  },

  fetchReceiptItems: async (receiptId: string) => {
    const { data, error } = await supabase
      .from('receipt_items')
      .select('*')
      .eq('receipt_id', receiptId)
      .order('created_at', { ascending: true });

    if (!error) {
      set({ receiptItems: data || [] });
    }
  },

  updateReceiptItem: async (itemId: string, updates: Partial<ReceiptItem>) => {
    const { error } = await supabase
      .from('receipt_items')
      .update(updates)
      .eq('id', itemId);

    if (!error) {
      set((state) => ({
        receiptItems: state.receiptItems.map((i) =>
          i.id === itemId ? { ...i, ...updates } : i
        ),
      }));
    }
  },

  deleteReceiptItem: async (itemId: string) => {
    const { error } = await supabase.from('receipt_items').delete().eq('id', itemId);
    if (!error) {
      set((state) => ({
        receiptItems: state.receiptItems.filter((i) => i.id !== itemId),
      }));
    }
  },

  addReceiptItem: async (receiptId: string, name: string, price: number | null) => {
    const { data, error } = await supabase
      .from('receipt_items')
      .insert({ receipt_id: receiptId, name, price })
      .select()
      .single();

    if (!error && data) {
      set((state) => ({
        receiptItems: [...state.receiptItems, data],
      }));
    }
  },

  clearError: () => set({ error: null }),
}));
