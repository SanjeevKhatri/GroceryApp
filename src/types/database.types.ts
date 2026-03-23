export interface Profile {
  id: string; // matches auth.users.id
  household_id?: string | null;
  display_name?: string | null;
  email?: string | null;
  created_at: string;
}

export interface Household {
  id: string;
  name: string;
  created_at: string;
}

export interface HouseholdInvite {
  id: string;
  household_id: string;
  code: string;
  created_by: string;
  expires_at: string;
  created_at: string;
}

export interface GroceryList {
  id: string;
  household_id: string;
  name: string;
  created_at: string;
  completed_at?: string | null;
}

export interface Item {
  id: string;
  list_id: string;
  name: string;
  quantity?: string | null;
  category: string;
  status: 'pending' | 'bought';
  added_by?: string | null;
  created_at: string;
}

export interface Receipt {
  id: string;
  list_id: string;
  image_url: string;
  created_at: string;
}

export interface ReceiptItem {
  id: string;
  receipt_id: string;
  name: string;
  price?: number | null;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, 'created_at'>;
        Update: Partial<Omit<Profile, 'id' | 'created_at'>>;
      };
      households: {
        Row: Household;
        Insert: Omit<Household, 'id' | 'created_at'>;
        Update: Partial<Omit<Household, 'id' | 'created_at'>>;
      };
      household_invites: {
        Row: HouseholdInvite;
        Insert: Omit<HouseholdInvite, 'id' | 'created_at'>;
        Update: Partial<Omit<HouseholdInvite, 'id' | 'created_at'>>;
      };
      lists: {
        Row: GroceryList;
        Insert: Omit<GroceryList, 'id' | 'created_at'>;
        Update: Partial<Omit<GroceryList, 'id' | 'created_at'>>;
      };
      items: {
        Row: Item;
        Insert: Omit<Item, 'id' | 'created_at'>;
        Update: Partial<Omit<Item, 'id' | 'created_at'>>;
      };
      receipts: {
        Row: Receipt;
        Insert: Omit<Receipt, 'id' | 'created_at'>;
        Update: Partial<Omit<Receipt, 'id' | 'created_at'>>;
      };
      receipt_items: {
        Row: ReceiptItem;
        Insert: Omit<ReceiptItem, 'id' | 'created_at'>;
        Update: Partial<Omit<ReceiptItem, 'id' | 'created_at'>>;
      };
    };
  };
}
