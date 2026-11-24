# PLAN TECHNIQUE — Invoice Manager (MVP)

Ce document décrit l'architecture complète, l'arborescence des fichiers, le schéma de base de données PostgreSQL avec ses règles de sécurité Row Level Security (RLS), et le découpage du MVP en 4 blocs opérationnels.

---

## 1. Arborescence du Projet (Next.js 15 App Router)

L'architecture est optimisée pour une exécution fluide, mobile-first, modulaire et hautement sécurisée.

```
facture/
├── docs/                               # Documentation de méthode et spécifications
│   ├── CAHIER_DES_CHARGES.md
│   ├── CLAUDE.md
│   ├── PARAMETRES.md
│   ├── MVP.md
│   ├── ROADMAP.md
│   ├── DECISIONS.md
│   └── PLAN_TECHNIQUE.md
├── src/
│   ├── app/
│   │   ├── (auth)/                     # Parcours d'authentification
│   │   │   ├── login/page.tsx          # Connexion utilisateur
│   │   │   ├── register/page.tsx       # Inscription nouvelle entreprise
│   │   │   ├── layout.tsx              # Layout centré et épuré
│   │   │   └── actions.ts              # Server Actions d'authentification
│   │   ├── (dashboard)/                # Console applicative sécurisée
│   │   │   ├── layout.tsx              # Shell dashboard (Sidebar mobile, Header avec recherche globale)
│   │   │   ├── page.tsx                # Tableau de bord principal / Fin de journée comptable
│   │   │   ├── documents/
│   │   │   │   ├── page.tsx            # Liste filtrable des documents de vente
│   │   │   │   ├── new/page.tsx        # Vente express optimisée smartphone (< 1 min)
│   │   │   │   └── [id]/page.tsx       # Détail document, enregistrement paiement, vue PDF
│   │   │   ├── clients/
│   │   │   │   ├── page.tsx            # Répertoire clients express & détection doublons
│   │   │   │   └── [id]/page.tsx       # Fiche client détaillée (solde dû, historique)
│   │   │   ├── creances/
│   │   │   │   └── page.tsx            # Vue « Qui doit combien ? » & relance WhatsApp 1-clic
│   │   │   ├── catalogue/
│   │   │   │   └── page.tsx            # Gestion des produits et prestations de base
│   │   │   ├── equipe/
│   │   │   │   └── page.tsx            # Gestion des collaborateurs et rôles (Gérant)
│   │   │   └── parametres/
│   │   │       └── page.tsx            # Coordonnées, NIF, RCCM, Mobile Money, logo
│   │   ├── d/                          # Accès public sécurisé sans authentification
│   │   │   └── [token]/page.tsx        # Vue publique du document de gestion (pour le client)
│   │   ├── api/
│   │   │   ├── documents/[id]/pdf/route.ts # Route de streaming/génération du PDF
│   │   │   └── exports/sales/route.ts      # Export CSV / Excel fin de journée
│   │   ├── layout.tsx                  # Root layout (fonts, suppressHydrationWarning, toaster)
│   │   └── globals.css                 # Configuration Tailwind et variables de thèmes
│   ├── components/
│   │   ├── ui/                         # Composants atomiques réutilisables (Button, Input, Dialog, etc.)
│   │   ├── layout/
│   │   │   ├── header.tsx              # Barre supérieure avec recherche universelle (< 5s)
│   │   │   ├── sidebar.tsx             # Navigation latérale responsive
│   │   │   └── mobile-nav.tsx          # Barre de navigation basse pour mobile
│   │   ├── search/
│   │   │   └── global-search-modal.tsx # Modal de recherche instantanée (raccourci clavier / bouton)
│   │   ├── documents/
│   │   │   ├── quick-sale-form.tsx     # Formulaire vente express (< 1 min)
│   │   │   ├── document-preview.tsx    # Rendu visuel du document avec mention Option A
│   │   │   ├── payment-modal.tsx       # Modal d'enregistrement d'encaissement
│   │   │   └── whatsapp-button.tsx     # Déclencheur WhatsApp avec message prérempli
│   │   └── clients/
│   │       ├── quick-client-dialog.tsx # Création client express (< 10s)
│   │       └── duplicate-alert.tsx     # Détection visuelle de doublon (téléphone/nom)
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts               # Client Supabase pour composants client
│   │   │   ├── server.ts               # Client Supabase pour Server Components & Actions
│   │   │   └── middleware.ts           # Protection des sessions et routes
│   │   ├── utils/
│   │   │   ├── currency.ts             # Formatage FCFA entier (`150 000 FCFA`)
│   │   │   ├── date.ts                 # Formatage dates en français
│   │   │   └── whatsapp.ts             # Générateur de liens et messages préremplis
│   │   └── validations/
│   │       ├── document.ts             # Schémas Zod pour validation des ventes
│   │       ├── payment.ts              # Schémas Zod pour règlements
│   │       └── client.ts               # Schémas Zod pour clients
│   ├── types/
│   │   ├── database.types.ts           # Types générés Supabase
│   │   └── index.ts                    # Enums (Roles, DocumentStatus, PaymentMethod)
│   └── middleware.ts                   # Middleware Next.js pour redirection d'auth
├── supabase/
│   ├── migrations/
│   │   ├── 20261124000001_initial_schema.sql # Tables, contraintes et index
│   │   ├── 20261124000002_rls_policies.sql   # Politiques RLS étanches par rôle
│   │   └── 20261124000003_functions.sql      # Procédures stockées (numérotation atomique, soldes)
│   └── seed.sql                        # Données de test pour le pilote
└── package.json
```

---

## 2. Schéma de Base de Données (PostgreSQL 15+ Supabase)

### 2.1. Tables Principales

#### `companies` (Tenants / Entreprises)
Identité de la structure émettrice.
- `id` : `uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `name` : `text NOT NULL`
- `logo_url` : `text`
- `phone` : `text NOT NULL`
- `email` : `text`
- `address` : `text`
- `city` : `text DEFAULT 'Libreville'`
- `nif` : `text` (Numéro d'Identification Fiscale)
- `rccm` : `text` (Registre du Commerce et du Crédit Mobilier)
- `tax_regime` : `text` (ex. Réel Normal, Simplifié, ISL)
- `airtel_money` : `text` (Numéro de compte marchand ou téléphone)
- `moov_money` : `text` (Numéro Moov Money)
- `bank_name` : `text` (ex. BGFI, BGFIBank, BICIG, UBA)
- `bank_iban` : `text`
- `created_at` : `timestamptz DEFAULT now()`
- `updated_at` : `timestamptz DEFAULT now()`

#### `profiles` (Utilisateurs et Rôles)
Lié à `auth.users` de Supabase.
- `id` : `uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
- `company_id` : `uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE`
- `full_name` : `text NOT NULL`
- `phone` : `text`
- `role` : `text NOT NULL CHECK (role IN ('owner', 'accountant', 'salesperson'))`
- `is_active` : `boolean DEFAULT true`
- `created_at` : `timestamptz DEFAULT now()`

#### `clients` (Fichier Clients)
- `id` : `uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `company_id` : `uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE`
- `name` : `text NOT NULL`
- `phone` : `text NOT NULL`
- `email` : `text`
- `address` : `text`
- `nif_rccm` : `text`
- `notes` : `text`
- `created_by` : `uuid REFERENCES profiles(id)`
- `created_at` : `timestamptz DEFAULT now()`
- `updated_at` : `timestamptz DEFAULT now()`
- *Index :* Index trigramme (`pg_trgm`) sur `name` et `phone` pour la recherche rapide.

#### `products` (Catalogue simplifié)
- `id` : `uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `company_id` : `uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE`
- `name` : `text NOT NULL`
- `description` : `text`
- `unit` : `text DEFAULT 'unité'` (pièce, kg, carton, heure, forfait)
- `unit_price` : `bigint NOT NULL CHECK (unit_price >= 0)` (FCFA entier)
- `is_active` : `boolean DEFAULT true`
- `created_at` : `timestamptz DEFAULT now()`

#### `document_counters` (Compteurs pour numérotation sans trou)
- `company_id` : `uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE`
- `doc_type` : `text NOT NULL DEFAULT 'FAC'`
- `year` : `integer NOT NULL`
- `last_number` : `integer NOT NULL DEFAULT 0`
- `PRIMARY KEY (company_id, doc_type, year)`

#### `documents` (Documents de Vente / Facturation)
- `id` : `uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `company_id` : `uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE`
- `document_number` : `text` (attribué à l'émission, ex. `FAC-2026-0001`)
- `doc_type` : `text NOT NULL DEFAULT 'sale_document'`
- `status` : `text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'issued', 'partially_paid', 'paid', 'overdue', 'cancelled'))`
- `client_id` : `uuid NOT NULL REFERENCES clients(id)`
- `sale_type` : `text NOT NULL CHECK (sale_type IN ('cash', 'credit'))`
- `issue_date` : `date NOT NULL DEFAULT CURRENT_DATE`
- `due_date` : `date NOT NULL` (égale à issue_date si comptant)
- `total_ht` : `bigint NOT NULL DEFAULT 0`
- `tax_rate` : `numeric(5,2) DEFAULT 0.00` (ex. 18.00 pour TVA gabonaise, 0 si exonéré/TSS)
- `tax_amount` : `bigint NOT NULL DEFAULT 0`
- `total_ttc` : `bigint NOT NULL DEFAULT 0` (FCFA entier)
- `notes` : `text`
- `official_dgi_ref` : `text` (Référence facultative de la facture machine DGI)
- `official_dgi_attachment_url` : `text` (Photo/scan de la facture DGI)
- `public_share_token` : `uuid DEFAULT gen_random_uuid() UNIQUE` (Lien de consultation sécurisé)
- `created_by` : `uuid NOT NULL REFERENCES profiles(id)`
- `issued_at` : `timestamptz`
- `cancelled_at` : `timestamptz`
- `cancel_reason` : `text`
- `created_at` : `timestamptz DEFAULT now()`
- `updated_at` : `timestamptz DEFAULT now()`

#### `document_items` (Lignes de documents)
- `id` : `uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `company_id` : `uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE`
- `document_id` : `uuid NOT NULL REFERENCES documents(id) ON DELETE CASCADE`
- `product_id` : `uuid REFERENCES products(id)`
- `description` : `text NOT NULL`
- `quantity` : `numeric(10,2) NOT NULL CHECK (quantity > 0)`
- `unit` : `text NOT NULL DEFAULT 'unité'`
- `unit_price` : `bigint NOT NULL CHECK (unit_price >= 0)`
- `total_price` : `bigint NOT NULL CHECK (total_price >= 0)`
- `sort_order` : `integer DEFAULT 0`

#### `payments` (Règlements & Encaissements)
- `id` : `uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `company_id` : `uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE`
- `document_id` : `uuid NOT NULL REFERENCES documents(id) ON DELETE RESTRICT`
- `client_id` : `uuid NOT NULL REFERENCES clients(id) ON DELETE RESTRICT`
- `amount` : `bigint NOT NULL CHECK (amount > 0)` (FCFA)
- `payment_method` : `text NOT NULL CHECK (payment_method IN ('cash', 'airtel_money', 'moov_money', 'bank_transfer', 'check'))`
- `payment_date` : `date NOT NULL DEFAULT CURRENT_DATE`
- `reference` : `text` (ex. ID transaction Airtel Money, N° chèque)
- `notes` : `text`
- `created_by` : `uuid NOT NULL REFERENCES profiles(id)`
- `is_cancelled` : `boolean DEFAULT false`
- `cancelled_at` : `timestamptz`
- `cancel_reason` : `text`
- `created_at` : `timestamptz DEFAULT now()`

#### `activity_logs` (Journal d'audit immuable)
- `id` : `uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `company_id` : `uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE`
- `user_id` : `uuid REFERENCES profiles(id)`
- `action` : `text NOT NULL` (ex. `create_sale`, `issue_document`, `add_payment`, `cancel_document`)
- `entity_type` : `text NOT NULL` (`document`, `payment`, `client`)
- `entity_id` : `uuid NOT NULL`
- `details` : `jsonb DEFAULT '{}'::jsonb`
- `created_at` : `timestamptz DEFAULT now()`

---

## 3. Règles de Sécurité et Politiques RLS (Row Level Security)

L'isolation multi-entreprises est absolue et implémentée directement dans le moteur PostgreSQL de Supabase.

### 3.1. Fonctions d'Aide RLS
```sql
-- Récupération du company_id de l'utilisateur connecté
CREATE OR REPLACE FUNCTION auth_company_id() 
RETURNS uuid AS $$
  SELECT company_id FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Récupération du rôle de l'utilisateur connecté
CREATE OR REPLACE FUNCTION auth_user_role() 
RETURNS text AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;
```

### 3.2. Politiques RLS par Table

| Table | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|
| `companies` | Membres du tenant (`company_id = auth_company_id()`) | Inscription initiale | `owner` uniquement | Interdit |
| `profiles` | Membres du même tenant | `owner` uniquement | `owner` ou profil personnel | `owner` uniquement |
| `clients` | Membres du même tenant | Tous les membres (`owner`, `accountant`, `salesperson`) | Tous les membres | `owner` & `accountant` |
| `products` | Membres du même tenant | `owner` & `accountant` | `owner` & `accountant` | `owner` & `accountant` |
| `documents` | Membres du tenant (*salesperson voit ses ventes ou les ventes autorisées*) | Tous les membres du tenant | `owner` & `accountant` (si `status = 'draft'`), Verrouillé après émission | `draft` uniquement |
| `document_items`| Membres du tenant | Idem parent `documents` | Idem parent `documents` | Idem parent |
| `payments` | Membres du tenant | Tous les membres du tenant | `is_cancelled` uniquement via fonction tracée | Interdit (inaltérable) |
| `activity_logs`| `owner` & `accountant` | Automatique (Trigger/procédure) | Interdit | Interdit |

---

## 4. Procédures Stockées & Garanties d'Intégrité

### 4.1. Numérotation Séquentielle Inviolable Sans Trou
```sql
CREATE OR REPLACE FUNCTION issue_document(p_document_id uuid)
RETURNS text AS $$
DECLARE
  v_company_id uuid;
  v_year integer;
  v_next_num integer;
  v_doc_num text;
  v_status text;
  v_sale_type text;
  v_total_ttc bigint;
BEGIN
  -- 1. Récupération et verrouillage du document
  SELECT company_id, EXTRACT(YEAR FROM issue_date)::integer, status, sale_type, total_ttc
  INTO v_company_id, v_year, v_status, v_sale_type, v_total_ttc
  FROM public.documents
  WHERE id = p_document_id
  FOR UPDATE;

  IF v_status <> 'draft' THEN
    RAISE EXCEPTION 'Le document est déjà émis ou annulé.';
  END IF;

  -- 2. Verrouillage atomique du compteur de l'entreprise pour l'année
  INSERT INTO public.document_counters (company_id, doc_type, year, last_number)
  VALUES (v_company_id, 'FAC', v_year, 1)
  ON CONFLICT (company_id, doc_type, year)
  DO UPDATE SET last_number = document_counters.last_number + 1
  RETURNING last_number INTO v_next_num;

  -- 3. Formatage séquentiel du numéro (ex. FAC-2026-0001)
  v_doc_num := 'FAC-' || v_year::text || '-' || LPAD(v_next_num::text, 4, '0');

  -- 4. Mise à jour du document avec verrouillage
  UPDATE public.documents
  SET document_number = v_doc_num,
      status = CASE WHEN v_sale_type = 'cash' THEN 'paid' ELSE 'issued' END,
      issued_at = now()
  WHERE id = p_document_id;

  -- Si vente au comptant, création automatique du règlement intégral
  IF v_sale_type = 'cash' THEN
    INSERT INTO public.payments (
      company_id, document_id, client_id, amount, payment_method,
      payment_date, reference, notes, created_by
    )
    SELECT company_id, id, client_id, total_ttc, 'cash',
           issue_date, 'Règlement au comptoir', 'Vente comptant automatique', created_by
    FROM public.documents WHERE id = p_document_id;
  END IF;

  RETURN v_doc_num;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 4.2. Vue Sécurisée de Calcul des Soldes en Temps Réel
```sql
CREATE OR REPLACE VIEW document_balances AS
SELECT 
  d.id AS document_id,
  d.company_id,
  d.client_id,
  d.total_ttc,
  COALESCE(SUM(p.amount) FILTER (WHERE p.is_cancelled = false), 0) AS total_paid,
  (d.total_ttc - COALESCE(SUM(p.amount) FILTER (WHERE p.is_cancelled = false), 0)) AS remaining_balance,
  CASE 
    WHEN d.status = 'cancelled' THEN 'cancelled'
    WHEN (d.total_ttc - COALESCE(SUM(p.amount) FILTER (WHERE p.is_cancelled = false), 0)) <= 0 THEN 'paid'
    WHEN COALESCE(SUM(p.amount) FILTER (WHERE p.is_cancelled = false), 0) > 0 THEN 'partially_paid'
    WHEN d.due_date < CURRENT_DATE THEN 'overdue'
    ELSE 'issued'
  END AS computed_status
FROM public.documents d
LEFT JOIN public.payments p ON p.document_id = d.id
GROUP BY d.id;
```

---

## 5. Découpage du MVP en 4 Blocs Indépendants

```
┌────────────────────────────────────────────────────────────────────────┐
│ BLOC 1 : Socle, Multi-tenant, Profil Entreprise & Clients Express      │
│ Inscription, Auth Supabase, RLS stricte, Profil NIF/Mobile Money,     │
│ Création client express (< 10s) et détection des doublons.             │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼────────────────────────────────────┐
│ BLOC 2 : Vente Express (< 1 min), Numérotation & Document de Gestion   │
│ Formulaire mobile-first (comptant/crédit/acompte), procédure SQL       │
│ numérotation sans trou, mention Option A, modèle PDF & vue écran.     │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼────────────────────────────────────┐
│ BLOC 3 : Encaissements, Soldes en Temps Réel & Recherche (< 5s)        │
│ Saisie paiements (Espèces/Mobile Money), recalcul strict des soldes,  │
│ reçu PDF, barre de recherche globale universelle instantanée.         │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼────────────────────────────────────┐
│ BLOC 4 : Recouvrement WhatsApp 1-Clic, Fin de Journée & Export Compta  │
│ Vue « Qui doit combien ? », bouton WhatsApp avec message prérempli,    │
│ tableau de fin de journée pour le comptable, export CSV / Excel normé. │
└────────────────────────────────────────────────────────────────────────┘
```

### Bloc 1 : Socle, Multi-tenant, Profil Entreprise & Clients Express
- **Objectif** : Mettre en place la base technique, l'authentification étanche par entreprise et la gestion des clients sur smartphone en moins de 10 secondes.
- **Tâches clés** :
  1. Initialisation Next.js 15, Tailwind, Supabase client/server/middleware.
  2. Scripts SQL pour tables `companies`, `profiles`, `clients` avec RLS strictes.
  3. Écran d'inscription d'entreprise et d'invitation des collaborateurs (Gérant, Comptable, Commercial).
  4. Formulaire client express (Nom + Téléphone obligatoires, détection doublons immédiate).
  5. Fiche client avec affichage proéminent du solde dû.
- **Critère de recette** : Création d'un compte entreprise, ajout d'un commercial et d'un comptable, création d'un client en moins de 10 secondes sur mobile, et vérification que deux entreprises différentes ne voient aucune donnée commune.

### Bloc 2 : Vente Express (< 1 min), Numérotation & Document de Gestion
- **Objectif** : Permettre au commercial d'enregistrer une vente au comptant ou à crédit en moins d'une minute sur téléphone, avec génération d'un numéro officiel et d'un document professionnel conforme à l'Option A.
- **Tâches clés** :
  1. Catalogue produits de base + support des lignes libres à la volée.
  2. Formulaire de vente express mobile (< 1 min) avec choix comptant / crédit (échéance + acompte).
  3. Procédure stockée `issue_document()` garantissant la numérotation sans trou (`FAC-2026-XXXX`).
  4. Composant de prévisualisation du document avec en-tête complet, coordonnées Mobile Money et mention obligatoire `Document de gestion — Ne constitue pas une facture électronique normalisée DGI`.
  5. Génération et téléchargement du document en PDF.
- **Critère de recette** : Chronomètre d'une vente complète de bout en bout < 60 secondes sur smartphone, numérotation séquentielle inviolable vérifiée, présence systématique de la mention légale Option A.

### Bloc 3 : Encaissements, Soldes en Temps Réel & Recherche Instantanée (< 5s)
- **Objectif** : Gérer les paiements partiels/totaux, garantir l'exactitude absolue des soldes et permettre de retrouver n'importe quel document ou client en moins de 5 secondes.
- **Tâches clés** :
  1. Modal d'enregistrement d'encaissement (Espèces, Airtel Money, Moov Money, Virement, Chèque).
  2. Recalcul automatique du solde côté serveur (interdiction stricte des surpaiements).
  3. Génération du reçu d'encaissement en PDF.
  4. Composant de recherche globale (`GlobalSearchModal`) accessible en permanence (raccourci `Cmd+K` / bouton permanent) avec indexation trigramme sur clients, téléphones, numéros de document.
- **Critère de recette** : Retrouver un document ou le solde d'un client en moins de 5 secondes sur frappe partielle, vérification que le solde après paiement partiel est exact à 100%.

### Bloc 4 : Recouvrement WhatsApp 1-Clic, Fin de Journée & Export Comptable
- **Objectif** : Fournir au commercial l'outil de relance le plus rapide possible et au comptable son tableau de contrôle et d'export en fin de journée.
- **Tâches clés** :
  1. Page « Qui doit combien ? » listant les créances par ordre d'ancienneté.
  2. Bouton WhatsApp générant dynamiquement l'URL `https://wa.me/...` avec le texte personnalisé (nom, référence, montant dû, lien de consultation).
  3. Page « Fin de journée » synthétisant les ventes et encaissements du jour pour le comptable.
  4. Endpoint et bouton d'exportation vers CSV / Excel prêt pour la comptabilité.
- **Critère de recette** : Clic sur relance WhatsApp ouvrant l'application avec le texte et le lien préremplis, génération d'un fichier CSV propre des ventes du jour sans aucune saisie manuelle.
