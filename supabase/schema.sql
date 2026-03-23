-- ============================================
-- GroceryApp — Supabase Schema (Single Household)
-- ============================================

-- 1) Households
CREATE TABLE IF NOT EXISTS public.households (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL DEFAULT 'My Household',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2) Profiles (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  household_id UUID REFERENCES public.households(id) ON DELETE SET NULL,
  display_name TEXT,
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3) Household Invites
CREATE TABLE IF NOT EXISTS public.household_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID NOT NULL REFERENCES public.households(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '7 days'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4) Lists (grocery trips)
CREATE TABLE IF NOT EXISTS public.lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID NOT NULL REFERENCES public.households(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);

-- 5) Items
CREATE TABLE IF NOT EXISTS public.items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id UUID NOT NULL REFERENCES public.lists(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  quantity TEXT,
  category TEXT DEFAULT 'Other',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'bought')),
  added_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6) Receipts
CREATE TABLE IF NOT EXISTS public.receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id UUID NOT NULL REFERENCES public.lists(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7) Receipt Items
CREATE TABLE IF NOT EXISTS public.receipt_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_id UUID NOT NULL REFERENCES public.receipts(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price NUMERIC(10,2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX IF NOT EXISTS idx_profiles_household ON public.profiles(household_id);
CREATE INDEX IF NOT EXISTS idx_lists_household ON public.lists(household_id);
CREATE INDEX IF NOT EXISTS idx_items_list ON public.items(list_id);
CREATE INDEX IF NOT EXISTS idx_items_status ON public.items(status);
CREATE INDEX IF NOT EXISTS idx_receipts_list ON public.receipts(list_id);
CREATE INDEX IF NOT EXISTS idx_receipt_items_receipt ON public.receipt_items(receipt_id);
CREATE INDEX IF NOT EXISTS idx_household_invites_code ON public.household_invites(code);

-- ============================================
-- HELPER FUNCTION
-- ============================================
CREATE OR REPLACE FUNCTION public.get_my_household_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT household_id FROM public.profiles WHERE id = auth.uid();
$$;

-- ============================================
-- AUTO-CREATE household + profile on signup
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_household_id UUID;
BEGIN
  INSERT INTO public.households (name)
  VALUES (COALESCE(NEW.raw_user_meta_data->>'display_name', 'My') || '''s Home')
  RETURNING id INTO new_household_id;

  INSERT INTO public.profiles (id, household_id, display_name, email)
  VALUES (
    NEW.id,
    new_household_id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', ''),
    NEW.email
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- ROW-LEVEL SECURITY
-- ============================================

ALTER TABLE public.households ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.household_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.receipt_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can view household members"
  ON public.profiles FOR SELECT
  USING (household_id = public.get_my_household_id());

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Members can view household"
  ON public.households FOR SELECT
  USING (id = public.get_my_household_id());

CREATE POLICY "Members can update household"
  ON public.households FOR UPDATE
  USING (id = public.get_my_household_id());

CREATE POLICY "Authenticated users can create households"
  ON public.households FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Members can create invites"
  ON public.household_invites FOR INSERT
  WITH CHECK (household_id = public.get_my_household_id());

CREATE POLICY "Members can view invites"
  ON public.household_invites FOR SELECT
  USING (household_id = public.get_my_household_id());

CREATE POLICY "Anyone can read invite by code"
  ON public.household_invites FOR SELECT
  USING (true);

CREATE POLICY "Members can view lists"
  ON public.lists FOR SELECT
  USING (household_id = public.get_my_household_id());

CREATE POLICY "Members can create lists"
  ON public.lists FOR INSERT
  WITH CHECK (household_id = public.get_my_household_id());

CREATE POLICY "Members can update lists"
  ON public.lists FOR UPDATE
  USING (household_id = public.get_my_household_id());

CREATE POLICY "Members can delete lists"
  ON public.lists FOR DELETE
  USING (household_id = public.get_my_household_id());

CREATE POLICY "Members can view items"
  ON public.items FOR SELECT
  USING (list_id IN (SELECT id FROM public.lists WHERE household_id = public.get_my_household_id()));

CREATE POLICY "Members can create items"
  ON public.items FOR INSERT
  WITH CHECK (list_id IN (SELECT id FROM public.lists WHERE household_id = public.get_my_household_id()));

CREATE POLICY "Members can update items"
  ON public.items FOR UPDATE
  USING (list_id IN (SELECT id FROM public.lists WHERE household_id = public.get_my_household_id()));

CREATE POLICY "Members can delete items"
  ON public.items FOR DELETE
  USING (list_id IN (SELECT id FROM public.lists WHERE household_id = public.get_my_household_id()));

CREATE POLICY "Members can view receipts"
  ON public.receipts FOR SELECT
  USING (list_id IN (SELECT id FROM public.lists WHERE household_id = public.get_my_household_id()));

CREATE POLICY "Members can create receipts"
  ON public.receipts FOR INSERT
  WITH CHECK (list_id IN (SELECT id FROM public.lists WHERE household_id = public.get_my_household_id()));

CREATE POLICY "Members can view receipt items"
  ON public.receipt_items FOR SELECT
  USING (receipt_id IN (SELECT id FROM public.receipts WHERE list_id IN (SELECT id FROM public.lists WHERE household_id = public.get_my_household_id())));

CREATE POLICY "Members can create receipt items"
  ON public.receipt_items FOR INSERT
  WITH CHECK (receipt_id IN (SELECT id FROM public.receipts WHERE list_id IN (SELECT id FROM public.lists WHERE household_id = public.get_my_household_id())));

CREATE POLICY "Members can update receipt items"
  ON public.receipt_items FOR UPDATE
  USING (receipt_id IN (SELECT id FROM public.receipts WHERE list_id IN (SELECT id FROM public.lists WHERE household_id = public.get_my_household_id())));

CREATE POLICY "Members can delete receipt items"
  ON public.receipt_items FOR DELETE
  USING (receipt_id IN (SELECT id FROM public.receipts WHERE list_id IN (SELECT id FROM public.lists WHERE household_id = public.get_my_household_id())));

-- ============================================
-- REALTIME
-- ============================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.lists;
ALTER PUBLICATION supabase_realtime ADD TABLE public.items;
ALTER PUBLICATION supabase_realtime ADD TABLE public.receipts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.receipt_items;
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.households;

-- ============================================
-- STORAGE
-- ============================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('receipts', 'receipts', true)
ON CONFLICT DO NOTHING;

CREATE POLICY "Authenticated users can upload receipts"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'receipts' AND auth.uid() IS NOT NULL);

CREATE POLICY "Anyone can view receipts"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'receipts');
