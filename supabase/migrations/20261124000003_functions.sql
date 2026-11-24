-- ============================================================================
-- MIGRATION 3: Database Functions, Triggers & Views
-- Sequential Gapless Numbering & Realtime Balances
-- ============================================================================

-- 1. Procédure atomique pour émettre un document et lui donner un numéro sans trou
CREATE OR REPLACE FUNCTION public.issue_document(p_document_id uuid)
RETURNS text AS $$
DECLARE
  v_company_id uuid;
  v_year integer;
  v_next_num integer;
  v_doc_num text;
  v_status text;
  v_sale_type text;
  v_total_ttc bigint;
  v_client_id uuid;
  v_created_by uuid;
  v_issue_date date;
BEGIN
  -- 1. Récupération et verrouillage de la ligne du document
  SELECT company_id, EXTRACT(YEAR FROM issue_date)::integer, status, sale_type, total_ttc, client_id, created_by, issue_date
  INTO v_company_id, v_year, v_status, v_sale_type, v_total_ttc, v_client_id, v_created_by, v_issue_date
  FROM public.documents
  WHERE id = p_document_id
  FOR UPDATE;

  IF v_status IS NULL THEN
    RAISE EXCEPTION 'Document introuvable.';
  END IF;

  IF v_status <> 'draft' THEN
    RAISE EXCEPTION 'Ce document a déjà été émis ou annulé.';
  END IF;

  -- 2. Verrouillage atomique et incrémentation du compteur de l'entreprise
  INSERT INTO public.document_counters (company_id, doc_type, year, last_number)
  VALUES (v_company_id, 'FAC', v_year, 1)
  ON CONFLICT (company_id, doc_type, year)
  DO UPDATE SET last_number = document_counters.last_number + 1
  RETURNING last_number INTO v_next_num;

  -- 3. Numéro séquentiel (ex. FAC-2026-0001)
  v_doc_num := 'FAC-' || v_year::text || '-' || LPAD(v_next_num::text, 4, '0');

  -- 4. Mise à jour de l'état du document
  UPDATE public.documents
  SET document_number = v_doc_num,
      status = CASE WHEN v_sale_type = 'cash' THEN 'paid' ELSE 'issued' END,
      issued_at = now()
  WHERE id = p_document_id;

  -- 5. Si vente au comptant, enregistrement automatique du paiement intégral
  IF v_sale_type = 'cash' AND v_total_ttc > 0 THEN
    INSERT INTO public.payments (
      company_id, document_id, client_id, amount, payment_method,
      payment_date, reference, notes, created_by
    ) VALUES (
      v_company_id, p_document_id, v_client_id, v_total_ttc, 'cash',
      v_issue_date, 'Règlement au comptoir', 'Vente comptant automatique', v_created_by
    );
  END IF;

  -- 6. Log d'audit
  INSERT INTO public.activity_logs (
    company_id, user_id, action, entity_type, entity_id, details
  ) VALUES (
    v_company_id, v_created_by, 'issue_document', 'document', p_document_id,
    jsonb_build_object('document_number', v_doc_num, 'total_ttc', v_total_ttc, 'sale_type', v_sale_type)
  );

  RETURN v_doc_num;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Vue calculée des soldes par document en temps réel
CREATE OR REPLACE VIEW public.document_balances AS
SELECT 
  d.id AS document_id,
  d.company_id,
  d.client_id,
  d.document_number,
  d.sale_type,
  d.issue_date,
  d.due_date,
  d.total_ttc,
  COALESCE(SUM(p.amount) FILTER (WHERE p.is_cancelled = false), 0)::bigint AS total_paid,
  (d.total_ttc - COALESCE(SUM(p.amount) FILTER (WHERE p.is_cancelled = false), 0))::bigint AS remaining_balance,
  CASE 
    WHEN d.status = 'cancelled' THEN 'cancelled'
    WHEN d.status = 'draft' THEN 'draft'
    WHEN (d.total_ttc - COALESCE(SUM(p.amount) FILTER (WHERE p.is_cancelled = false), 0)) <= 0 THEN 'paid'
    WHEN COALESCE(SUM(p.amount) FILTER (WHERE p.is_cancelled = false), 0) > 0 THEN 'partially_paid'
    WHEN d.due_date < CURRENT_DATE THEN 'overdue'
    ELSE 'issued'
  END AS computed_status
FROM public.documents d
LEFT JOIN public.payments p ON p.document_id = d.id
GROUP BY d.id;

-- 3. Vue synthétique des soldes clients en temps réel
CREATE OR REPLACE VIEW public.client_balances AS
SELECT 
  c.id AS client_id,
  c.company_id,
  c.name AS client_name,
  c.phone AS client_phone,
  COALESCE(SUM(db.total_ttc) FILTER (WHERE db.computed_status <> 'cancelled' AND db.computed_status <> 'draft'), 0)::bigint AS total_invoiced,
  COALESCE(SUM(db.total_paid) FILTER (WHERE db.computed_status <> 'cancelled' AND db.computed_status <> 'draft'), 0)::bigint AS total_paid,
  COALESCE(SUM(db.remaining_balance) FILTER (WHERE db.computed_status <> 'cancelled' AND db.computed_status <> 'draft'), 0)::bigint AS total_due,
  COUNT(db.document_id) FILTER (WHERE db.remaining_balance > 0 AND db.computed_status <> 'cancelled' AND db.computed_status <> 'draft')::integer AS open_documents_count,
  COUNT(db.document_id) FILTER (WHERE db.computed_status = 'overdue')::integer AS overdue_documents_count
FROM public.clients c
LEFT JOIN public.document_balances db ON db.client_id = c.id
GROUP BY c.id;
