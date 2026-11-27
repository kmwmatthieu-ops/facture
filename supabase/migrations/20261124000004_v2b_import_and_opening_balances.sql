-- ============================================================================
-- MIGRATION 4: V2-B - Import Batches & Opening Balances (Reprises de solde)
-- Invoice Manager
-- ============================================================================

-- 1. Table des lots d'importation
CREATE TABLE IF NOT EXISTS public.import_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  created_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  file_name text NOT NULL,
  clients_created_count integer NOT NULL DEFAULT 0,
  balances_imported_count integer NOT NULL DEFAULT 0,
  total_amount bigint NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  status text NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'reverted')),
  reverted_at timestamptz,
  reverted_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_import_batches_company ON public.import_batches(company_id);
CREATE INDEX IF NOT EXISTS idx_import_batches_status ON public.import_batches(company_id, status);

-- 2. Liens vers le lot d'import sur clients et documents
ALTER TABLE public.clients 
ADD COLUMN IF NOT EXISTS import_batch_id uuid REFERENCES public.import_batches(id) ON DELETE SET NULL;

ALTER TABLE public.documents 
ADD COLUMN IF NOT EXISTS import_batch_id uuid REFERENCES public.import_batches(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_clients_import_batch ON public.clients(import_batch_id);
CREATE INDEX IF NOT EXISTS idx_documents_import_batch ON public.documents(import_batch_id);

-- 3. Sécurité RLS pour import_batches
ALTER TABLE public.import_batches ENABLE ROW LEVEL SECURITY;

-- Lecture et gestion réservées au Propriétaire et au Comptable de l'entreprise
CREATE POLICY "owner_accountant_manage_import_batches"
  ON public.import_batches
  FOR ALL
  TO authenticated
  USING (
    company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid())
    AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('owner', 'accountant')
  )
  WITH CHECK (
    company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid())
    AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('owner', 'accountant')
  );

-- 4. Procédure atomique pour créer un solde d'ouverture (Reprise de solde)
CREATE OR REPLACE FUNCTION public.create_opening_balance(
  p_company_id uuid,
  p_client_id uuid,
  p_amount bigint,
  p_due_date date,
  p_notes text,
  p_import_batch_id uuid,
  p_created_by uuid
)
RETURNS text AS $$
DECLARE
  v_year integer := EXTRACT(YEAR FROM CURRENT_DATE)::integer;
  v_next_num integer;
  v_doc_num text;
  v_doc_id uuid;
BEGIN
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'Le montant du solde d''ouverture doit être strictement positif.';
  END IF;

  -- Incrémentation atomique du compteur dédié 'SOLDE' (séparé des factures 'FAC')
  INSERT INTO public.document_counters (company_id, doc_type, year, last_number)
  VALUES (p_company_id, 'SOLDE', v_year, 1)
  ON CONFLICT (company_id, doc_type, year)
  DO UPDATE SET last_number = document_counters.last_number + 1
  RETURNING last_number INTO v_next_num;

  v_doc_num := 'SOLDE-' || v_year::text || '-' || LPAD(v_next_num::text, 4, '0');

  -- Création du document de reprise de solde (total_ht = total_ttc = p_amount, pas de TVA)
  INSERT INTO public.documents (
    company_id,
    client_id,
    document_number,
    doc_type,
    status,
    sale_type,
    issue_date,
    due_date,
    total_ht,
    tax_rate,
    tax_amount,
    total_ttc,
    notes,
    import_batch_id,
    created_by,
    issued_at
  ) VALUES (
    p_company_id,
    p_client_id,
    v_doc_num,
    'opening_balance',
    'issued',
    'credit',
    CURRENT_DATE,
    COALESCE(p_due_date, CURRENT_DATE + INTERVAL '30 days'),
    p_amount,
    0.00,
    0,
    p_amount,
    COALESCE(p_notes, 'Reprise de solde initial'),
    p_import_batch_id,
    p_created_by,
    now()
  ) RETURNING id INTO v_doc_id;

  -- Création de la ligne descriptive correspondante
  INSERT INTO public.document_items (
    company_id,
    document_id,
    description,
    quantity,
    unit,
    unit_price,
    total_price,
    sort_order
  ) VALUES (
    p_company_id,
    v_doc_id,
    'Reprise de solde antérieur client',
    1.00,
    'forfait',
    p_amount,
    p_amount,
    1
  );

  RETURN v_doc_num;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Procédure atomique pour annuler un lot d'import en 1 clic
CREATE OR REPLACE FUNCTION public.revert_import_batch(p_batch_id uuid)
RETURNS jsonb AS $$
DECLARE
  v_company_id uuid;
  v_status text;
  v_payments_count integer;
  v_deleted_docs integer := 0;
  v_deleted_clients integer := 0;
  v_caller_role text;
BEGIN
  -- Vérification du rôle appelant
  SELECT company_id, role INTO v_company_id, v_caller_role
  FROM public.profiles
  WHERE id = auth.uid();

  IF v_caller_role NOT IN ('owner', 'accountant') THEN
    RAISE EXCEPTION 'Action réservée au propriétaire et au comptable.';
  END IF;

  -- Verrouillage du lot
  SELECT status INTO v_status
  FROM public.import_batches
  WHERE id = p_batch_id AND company_id = v_company_id
  FOR UPDATE;

  IF v_status IS NULL THEN
    RAISE EXCEPTION 'Lot d''importation introuvable.';
  END IF;

  IF v_status = 'reverted' THEN
    RAISE EXCEPTION 'Ce lot a déjà été annulé.';
  END IF;

  -- Règle clé : vérifier qu'aucun paiement n'a été enregistré sur ces soldes
  SELECT count(*) INTO v_payments_count
  FROM public.payments p
  JOIN public.documents d ON p.document_id = d.id
  WHERE d.import_batch_id = p_batch_id AND p.is_cancelled = false;

  IF v_payments_count > 0 THEN
    RAISE EXCEPTION 'Impossible d''annuler cet import : des règlements ont déjà été enregistrés sur ces soldes d''ouverture.';
  END IF;

  -- Suppression des documents de reprise de solde de ce lot
  WITH deleted AS (
    DELETE FROM public.documents
    WHERE import_batch_id = p_batch_id AND company_id = v_company_id
    RETURNING id
  )
  SELECT count(*) INTO v_deleted_docs FROM deleted;

  -- Nettoyage des clients créés exclusivement dans ce lot et sans aucune autre pièce
  WITH deleted_c AS (
    DELETE FROM public.clients
    WHERE import_batch_id = p_batch_id 
      AND company_id = v_company_id
      AND id NOT IN (SELECT client_id FROM public.documents)
    RETURNING id
  )
  SELECT count(*) INTO v_deleted_clients FROM deleted_c;

  -- Marquage du lot comme annulé
  UPDATE public.import_batches
  SET status = 'reverted',
      reverted_at = now(),
      reverted_by = auth.uid()
  WHERE id = p_batch_id;

  -- Traçabilité dans le journal d'activité
  INSERT INTO public.activity_logs (
    company_id, user_id, action, entity_type, entity_id, details
  ) VALUES (
    v_company_id, auth.uid(), 'revert_import_batch', 'import_batch', p_batch_id,
    jsonb_build_object(
      'deleted_documents', v_deleted_docs,
      'deleted_clients', v_deleted_clients
    )
  );

  RETURN jsonb_build_object(
    'success', true,
    'deleted_documents', v_deleted_docs,
    'deleted_clients', v_deleted_clients
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
