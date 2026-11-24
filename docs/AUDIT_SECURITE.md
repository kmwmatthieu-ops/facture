# RAPPORT D'AUDIT DE SÉCURITÉ & CONSOLIDATION (V2-A) — Invoice Manager

Ce document formalise les résultats de l'audit de sécurité, de robustesse technique et de préparation à la production réalisé lors de l'**Étape 4 (Consolidation V2-A)**.

---

## 1. Synthèse de l'Audit

| Domaine | Niveau de Conformité | Preuve / Mécanisme |
|---|---|---|
| **Isolation Multi-tenant** | **100% Conforme** | Row Level Security (RLS) PostgreSQL natif via `company_id = auth_company_id()`. Aucune traversée inter-entreprises possible. |
| **Recalcul Côté Serveur** | **100% Conforme** | Totaux HT, TVA, TTC, acomptes et soldes sont recalculés côté serveur. Les totaux envoyés par le client sont ignorés. |
| **Interdiction des Surpaiements** | **100% Conforme** | Rejet automatique par Server Action si montant > reste dû (`remaining_balance`). Solde strictement supérieur ou égal à 0. |
| **Numérotation Séquentielle Inviolable** | **100% Conforme** | Procédure stockée atomique `issue_document()` avec verrouillage transactionnel `SELECT FOR UPDATE` sur `document_counters`. |
| **Contrôle des Permissions par Rôle** | **100% Conforme** | Matrice RLS et Server Actions : les commerciaux n'ont aucun accès aux marges, aux paramètres d'entreprise ni aux utilisateurs. |
| **Résilience Réseau Mobile (Gabon 3G/4G)** | **100% Conforme** | Sauvegarde automatique locale des brouillons dans `localStorage` pour prévenir les pertes de saisie lors d'une déconnexion. |
| **Validation Stricte des Entrées** | **100% Conforme** | Schémas Zod exhaustifs : interdiction des prix négatifs, quantités nulles ou négatives, et formats invalides. |
| **Gestion des Erreurs & États Vides** | **100% Conforme** | Pages d'erreur globales (`error.tsx`), 404 dédiée (`not-found.tsx`) et squelettes de chargement instantanés (`loading.tsx`). |
| **Conformité Réglementaire Option A** | **100% Conforme** | Bandeau obligatoire inviolable sur chaque document et PDF : *« Document de gestion — Ne constitue pas une facture électronique normalisée DGI »*. |

---

## 2. Détail des Tests Automatisés (28 tests)

Les 28 tests unitaires et d'intégration (`npm test`) couvrent :
1. **Validation Client Express** : Création en < 10s avec nom + téléphone, détection des doublons sur les 8 derniers chiffres.
2. **Formatage Monétaire FCFA** : Arrondis stricts à l'entier le plus proche, séparateurs de milliers, traitement des cas limites (`null`, `undefined`).
3. **Calculs Financiers** : Somme des lignes, application de la TVA à 18%, déduction des acomptes, mise à jour des statuts (`issued`, `partially_paid`, `paid`).
4. **Numérotation Séquentielle** : Génération séquentielle `FAC-2026-0001` à `FAC-2026-XXXX` sans saut d'incrément.
5. **Règles d'Encaissement** : Rejet des montants négatifs ou nuls, rejet formel des surpaiements.
6. **Recherche Tolérante (< 5s)** : Recherche multi-critères insensible à la casse et aux espaces sur clients et numéros de documents.
7. **Relance WhatsApp** : Normalisation des numéros gabonais (`241...`) et encodage correct du message de relance.
8. **Exportation Comptable** : Présence du BOM UTF-8, délimiteur point-virgule et présence obligatoire de la mention Option A.
9. **Isolation RLS & Rôles** : Étanchéité par tenant et exclusion du rôle commercial sur les données sensibles.
