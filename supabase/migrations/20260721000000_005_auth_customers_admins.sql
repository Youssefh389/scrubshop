-- =========================================================
-- Phase 1: Customer accounts (name + phone + password) and
-- a separate Admin login (name + password, real email under
-- the hood) built on top of Supabase's built-in secure auth.
-- =========================================================

-- Customers are real Supabase Auth users under the hood.
-- We never show them an "email" field in the UI — the app
-- builds a hidden internal address from their phone number
-- (e.g. 01012345678 -> "01012345678@scrubshop.customer") and
-- uses Supabase Auth's own signUp/signInWithPassword with it.
-- This means their password is hashed & verified by Supabase's
-- battle-tested auth system, not by custom code we'd have to
-- maintain ourselves.

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  phone text UNIQUE NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- =========================================================
-- Admins: a short allow-list of real accounts (3-4 people)
-- that get full control of the store. Each admin still signs
-- in with a real email (so account-recovery works) but the
-- "الإدارة" button/page never mentions email to a normal
-- customer — it's a separate page entirely.
-- =========================================================

CREATE TABLE IF NOT EXISTS admins (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

-- Only an admin can see the admin list (to show "logged in as ...")
CREATE POLICY "admins_select_self" ON admins
  FOR SELECT USING (auth.uid() = id);

-- Helper function used everywhere else to check "is this user an admin?"
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (SELECT 1 FROM admins WHERE id = auth.uid());
$$;

-- =========================================================
-- Give admins full read/write control over store data.
-- These are ADDITIVE policies — they don't remove any of the
-- existing public/guest policies, they just add an extra way
-- to gain access when is_admin() is true.
-- =========================================================

-- Products: admins can insert/update/delete (already public SELECT)
CREATE POLICY "products_admin_write" ON products
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "product_colors_admin_write" ON product_colors
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "product_sizes_admin_write" ON product_sizes
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- Orders: admins can view & update status of every order
CREATE POLICY "orders_admin_all" ON orders
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "order_items_admin_all" ON order_items
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- Support chat: admins can see & reply to every conversation
CREATE POLICY "support_conversations_admin_all" ON support_conversations
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "support_messages_admin_all" ON support_messages
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- Banners / categories / fabrics / faqs: admins can manage content
CREATE POLICY "banners_admin_write" ON banners
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "categories_admin_write" ON categories
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "fabrics_admin_write" ON fabrics
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "faqs_admin_write" ON faqs
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- =========================================================
-- IMPORTANT — how to actually create your 3-4 admin accounts:
-- =========================================================
-- 1. In the Supabase dashboard: Authentication -> Users -> "Add user"
--    Create each admin with their real email + their chosen
--    password (e.g. name + 4 digits, like Shorouq4792).
-- 2. Copy each new user's UID (shown in the Users table).
-- 3. Run this for each admin (replace the values):
--
--    INSERT INTO admins (id, name, email)
--    VALUES ('PASTE-USER-UID-HERE', 'شروق', 'shorouq@yourdomain.com');
--
-- Repeat step 1-3 for every admin account you want.
