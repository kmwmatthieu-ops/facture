# PARAMÈTRES DU PROJET — Invoice Manager

Ce document fixe les paramètres fondamentaux du produit et de son architecture technique.

---

## 1. Informations Générales

| Paramètre | Valeur |
|---|---|
| **Nom du produit** | **Invoice Manager** *(nom de travail / Facture Gabon)* |
| **Langue principale** | Français (`fr-GA` / `fr-FR`) |
| **Devise** | Franc CFA BEAC (`FCFA` / code `XAF`) |
| **Format des montants** | Nombres entiers sans centimes (ex. `150 000 FCFA`) |
| **Cible prioritaire** | Petites structures de vente et de distribution au Gabon (1 à 10 personnes) vendant au comptant et à crédit (revendeurs, commerces, grossistes de proximité, prestataires) |
| **Positionnement réglementaire** | **Option A** : Outil de gestion commerciale, suivi des paiements et recouvrement. Non certifié DGI. Mention obligatoire « Document de gestion » sur chaque pièce. |

---

## 2. Stack Technique Retenue

La stack technique est alignée sur le projet de référence du client (*Bon Waz à Dealer*), garantissant une vélocité maximale, des coûts d'infrastructure nuls au démarrage, et une robustesse prouvée pour un développeur seul.

| Couche | Technologie | Justification |
|---|---|---|
| **Frontend & SSR** | **Next.js 15 (App Router) + TypeScript** | Framework React standard, rendu hybride ultra-rapide, typage strict de bout en bout, Server Actions pour les mutations sécurisées. |
| **Styling & UI** | **Tailwind CSS + shadcn/ui + Lucide Icons** | Design mobile-first épuré, composants légers et accessibles, chargement instantané sans surcharge de bundles. |
| **Base de données & Auth** | **Supabase (PostgreSQL 15+)** | Isolation stricte multi-entreprises via **Row Level Security (RLS)** native en base. Authentification gérée (email + mot de passe ou magic link). Fonctions transactionnelles ACID pour la numérotation sans trou et le calcul des soldes. |
| **Stockage Fichiers** | **Supabase Storage** | Hébergement sécurisé des logos d'entreprises et pièces jointes avec politiques d'accès isolées par tenant. |
| **Génération PDF** | **@react-pdf/renderer** ou endpoint Puppeteer Serverless | Rendu fidèle du document de gestion en PDF téléchargeable et imprimable, conforme à la vue écran. |
| **Hébergement & CI/CD** | **Vercel** | Déploiement continu automatisé, performance CDN mondiale, exécution Serverless sans maintenance de serveur. Coût zéro en phase de prototypage/pilote. |

---

## 3. Principes d'Architecture & Règles Techniques

1. **Isolation stricte par entreprise (Multi-tenant)** : Chaque table métier possède une colonne `company_id`. Les politiques RLS PostgreSQL interdisent formellement l'accès à une donnée d'un autre tenant, même en cas de faille dans le code d'interface.
2. **Calcul des soldes côté serveur** : Le solde d'un client et d'un document est toujours recalculé par agrégation en base (`total_ttc - SUM(payments)`). Aucun solde n'est jamais stocké de façon modifiable manuellement.
3. **Numérotation séquentielle inviolable et sans trou** : Attribuée uniquement à l'émission définitive du document (pas au brouillon) via une fonction PostgreSQL atomique (`SELECT FOR UPDATE` sur la table des compteurs annuels par entreprise).
4. **Mobile-First strict (< 1 minute par vente)** : Formulaire de vente optimisé pour écran de smartphone (360px+), avec un minimum de clics, auto-complétion rapide et tolérance aux déconnexions passagères (sauvegarde locale des brouillons).
5. **Recherche globale instantanée (< 5 secondes)** : Indexation full-text PostgreSQL / trigram (`pg_trgm`) pour trouver un client, un numéro de document ou un montant avec tolérance aux fautes de frappe.
