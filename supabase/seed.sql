-- ============================================================================
-- SEED DATA: Pour tests locaux et validation pilote
-- ============================================================================

-- 1. Entreprise Pilote (Structure de distribution gabonaise)
INSERT INTO public.companies (
  id, name, logo_url, phone, email, address, city, nif, rccm, tax_regime, airtel_money, moov_money, bank_name, bank_iban
) VALUES (
  '11111111-1111-1111-1111-111111111111',
  'Gabon Distribution & Négoce SARL',
  NULL,
  '+241 77 12 34 56',
  'contact@gabon-distribution.ga',
  'Zone Industrielle Oloumi, B.P. 1420',
  'Libreville',
  '078912345678B',
  'RG/LIB/2021/B/5678',
  'Régime Réel Simplifié',
  '+241 74 00 11 22',
  '+241 66 33 44 55',
  'BGFIBank Gabon',
  'GA39 2000 1000 0012 3456 7890 123'
) ON CONFLICT (id) DO NOTHING;

-- 2. Clients de test
INSERT INTO public.clients (
  id, company_id, name, phone, email, address, nif_rccm, notes
) VALUES 
(
  '22222222-2222-2222-2222-222222222221',
  '11111111-1111-1111-1111-111111111111',
  'Établissements Mba & Fils',
  '+241 77 88 99 00',
  'mba.fils@gmail.com',
  'Quartier Louis, Libreville',
  'NIF: 998877A',
  'Client régulier, commande souvent à crédit à 15 jours'
),
(
  '22222222-2222-2222-2222-222222222222',
  '11111111-1111-1111-1111-111111111111',
  'Quincaillerie du Centre',
  '+241 66 55 44 33',
  'quincaillerie.centre@yahoo.fr',
  'Marché Mont-Bouët',
  'RCCM: RG/LIB/2020/A/1234',
  'Toujours relancer par WhatsApp avant l échéance'
),
(
  '22222222-2222-2222-2222-222222222223',
  '11111111-1111-1111-1111-111111111111',
  'Jean-Pierre Obame',
  '+241 74 11 22 33',
  NULL,
  'Nzeng-Ayong',
  NULL,
  'Particulier, paiement espèces ou Airtel Money'
) ON CONFLICT (id) DO NOTHING;

-- 3. Catalogue Produits Simplifié
INSERT INTO public.products (
  id, company_id, name, description, unit, unit_price, is_active
) VALUES 
(
  '33333333-3333-3333-3333-333333333331',
  '11111111-1111-1111-1111-111111111111',
  'Carton de Rames Papier A4 80g (5 rames)',
  'Papier haute blancheur pour bureau',
  'carton',
  18500,
  true
),
(
  '33333333-3333-3333-3333-333333333332',
  '11111111-1111-1111-1111-111111111111',
  'Pack Toners Laser Compatible HP',
  'Noir et couleurs haute capacité',
  'pack',
  85000,
  true
),
(
  '33333333-3333-3333-3333-333333333333',
  '11111111-1111-1111-1111-111111111111',
  'Prestation Maintenance Informatique Standard',
  'Intervention sur site à Libreville (demi-journée)',
  'prestation',
  50000,
  true
) ON CONFLICT (id) DO NOTHING;
