-- ============================================================================
-- MIGRATION 2: Row Level Security (RLS) Policies
-- Strict isolation per company_id & role-based access
-- ============================================================================

-- Helper functions
CREATE OR REPLACE FUNCTION public.auth_company_id() 
RETURNS uuid AS $$
  SELECT company_id FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.auth_user_role() 
RETURNS text AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Enable RLS on all tables
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 1. COMPANIES POLICIES
-- ----------------------------------------------------------------------------
CREATE POLICY "company_members_can_read_own_company"
  ON public.companies FOR SELECT
  USING (id = public.auth_company_id());

CREATE POLICY "owner_can_update_own_company"
  ON public.companies FOR UPDATE
  USING (id = public.auth_company_id() AND public.auth_user_role() = 'owner');

-- ----------------------------------------------------------------------------
-- 2. PROFILES POLICIES
-- ----------------------------------------------------------------------------
CREATE POLICY "profiles_same_company_read"
  ON public.profiles FOR SELECT
  USING (company_id = public.auth_company_id());

CREATE POLICY "owner_can_manage_profiles"
  ON public.profiles FOR ALL
  USING (company_id = public.auth_company_id() AND public.auth_user_role() = 'owner');

CREATE POLICY "user_can_update_own_profile"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid());

-- ----------------------------------------------------------------------------
-- 3. CLIENTS POLICIES
-- ----------------------------------------------------------------------------
CREATE POLICY "clients_same_company_read"
  ON public.clients FOR SELECT
  USING (company_id = public.auth_company_id());

CREATE POLICY "clients_same_company_insert"
  ON public.clients FOR INSERT
  WITH CHECK (company_id = public.auth_company_id());

CREATE POLICY "clients_same_company_update"
  ON public.clients FOR UPDATE
  USING (company_id = public.auth_company_id());

CREATE POLICY "owner_and_accountant_can_delete_clients"
  ON public.clients FOR DELETE
  USING (company_id = public.auth_company_id() AND public.auth_user_role() IN ('owner', 'accountant'));

-- ----------------------------------------------------------------------------
-- 4. PRODUCTS POLICIES
-- ----------------------------------------------------------------------------
CREATE POLICY "products_same_company_read"
  ON public.products FOR SELECT
  USING (company_id = public.auth_company_id());

CREATE POLICY "owner_and_accountant_manage_products"
  ON public.products FOR ALL
  USING (company_id = public.auth_company_id() AND public.auth_user_role() IN ('owner', 'accountant'));

-- ----------------------------------------------------------------------------
-- 5. DOCUMENTS POLICIES
-- ----------------------------------------------------------------------------
-- Public read via secure token
CREATE POLICY "public_read_by_share_token"
  ON public.documents FOR SELECT
  USING (public_share_token = public_share_token);

CREATE POLICY "documents_same_company_read"
  ON public.documents FOR SELECT
  USING (company_id = public.auth_company_id());

CREATE POLICY "documents_same_company_insert"
  ON public.documents FOR INSERT
  WITH CHECK (company_id = public.auth_company_id());

CREATE POLICY "documents_update_draft"
  ON public.documents FOR UPDATE
  USING (company_id = public.auth_company_id() AND (status = 'draft' OR public.auth_user_role() IN ('owner', 'accountant')));

CREATE POLICY "documents_delete_draft_only"
  ON public.documents FOR DELETE
  USING (company_id = public.auth_company_id() AND status = 'draft' AND public.auth_user_role() IN ('owner', 'accountant'));

-- ----------------------------------------------------------------------------
-- 6. DOCUMENT_ITEMS POLICIES
-- ----------------------------------------------------------------------------
CREATE POLICY "doc_items_same_company_read"
  ON public.document_items FOR SELECT
  USING (company_id = public.auth_company_id());

CREATE POLICY "doc_items_same_company_write"
  ON public.document_items FOR ALL
  USING (company_id = public.auth_company_id());

-- ----------------------------------------------------------------------------
-- 7. PAYMENTS POLICIES
-- ----------------------------------------------------------------------------
CREATE POLICY "payments_same_company_read"
  ON public.payments FOR SELECT
  USING (company_id = public.auth_company_id());

CREATE POLICY "payments_same_company_insert"
  ON public.payments FOR INSERT
  WITH CHECK (company_id = public.auth_company_id());

CREATE POLICY "payments_cancel_by_owner_accountant"
  ON public.payments FOR UPDATE
  USING (company_id = public.auth_company_id() AND public.auth_user_role() IN ('owner', 'accountant'));

-- ----------------------------------------------------------------------------
-- 8. ACTIVITY LOGS POLICIES
-- ----------------------------------------------------------------------------
CREATE POLICY "activity_logs_read"
  ON public.activity_logs FOR SELECT
  USING (company_id = public.auth_company_id() AND public.auth_user_role() IN ('owner', 'accountant'));

CREATE POLICY "activity_logs_insert"
  ON public.activity_logs FOR INSERT
  WITH CHECK (company_id = public.auth_company_id());
