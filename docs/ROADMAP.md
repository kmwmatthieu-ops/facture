# ROADMAP — Invoice Manager

Ce document définit la trajectoire de développement du produit, découpée en versions incrémentales conformément à la méthode.

---

## Vue d'Ensemble des Phases

| Phase | Intitulé | Objectif Principal | Statut |
|---|---|---|---|
| **Étape 1** | **Analyse & Cadrage** | Cahier des charges, cadrage Option A, paramètres, MVP réduit, roadmap | **TERMINÉE** *(validée)* |
| **Étape 2** | **Plan Technique** | Architecture, schéma de données PostgreSQL (tables + RLS), découpage en 4 blocs | **PROPOSÉE** *(attente validation)* |
| **Étape 3** | **Construction du Premier MVP** | Implémentation bloc par bloc, tests fonctionnels et validation règle d'or | **TERMINÉE** *(4 blocs validés)* |
| **Étape 4** | **Consolidation (V2-A)** | Audit sécurité RLS, tests calculs financiers, perfs mobile 3G/4G, robustesse | **TERMINÉE** *(validée)* |
| **Étape 5** | **Version 2-B (V2-B)** | Import CSV/Sheets (reprise de solde, détection doublons, rollback 1-clic) & Page Mon Compte | **TERMINÉE** *(validée)* |
| **Étape 6** | **Version 2-C (V2-C)** | Lancement public : pages légales, suppression différée (30j), surveillance sans PII, SEO, backups | **TERMINÉE** *(validée)* |
| **Étape 7** | **Version 2-D / V3** | Devis, avoirs, échéanciers multi-parts, API WhatsApp, portail client SMS | *Prochaine étape* |

---

## Détail des Versions

### Étape 1 : Analyse & Cadrage *(Validée)*
- [x] Lecture approfondie du cahier des charges et de `CLAUDE.md`.
- [x] Formalisation de `docs/PARAMETRES.md` (stack Next.js/Supabase, devises, cible).
- [x] Réduction du MVP dans `docs/MVP.md` autour des deux règles d'or (< 1 min, < 5s).
- [x] Création de `docs/ROADMAP.md` et `docs/DECISIONS.md`.
- [x] Validation client de l'Étape 1 et des 3 questions de cadrage (Décision D-005).

---

### Étape 2 : Plan Technique *(En attente de validation)*
- [x] Arborescence complète du projet (Next.js 15 App Router).
- [x] Schéma de données PostgreSQL complet :
  - Tables : `companies`, `profiles` (rôles), `clients`, `products`, `document_counters`, `documents`, `document_items`, `payments`, `activity_logs`.
  - Politiques Row Level Security (RLS) étanches par rôle et isolation par `company_id`.
  - Fonctions stockées atomiques : `issue_document()` (numérotation sans trou), vue `document_balances`.
- [x] Découpage du MVP en 4 blocs indépendants avec critères de recette.
- [ ] Validation client du plan technique.

---

### Étape 3 : Construction du Premier MVP (Bloc par Bloc)

#### Bloc 1 : Socle, Multi-tenant, Profil & Clients (TERMINÉ)
- [x] Configuration Supabase (Auth, DB, RLS).
- [x] Modèle d'entreprise (coordonnées, NIF, RCCM, logo, coordonnées Mobile Money).
- [x] Gestion des utilisateurs et rôles (Gérant, Comptable, Commercial).
- [x] Gestion des clients express (< 10s, détection doublons, fiche solde).
- [x] Tests automatisés passés (9/9) et compilation Next.js 15 vérifiée.
- *Livrable testable : Création de compte, invitations d'équipe, saisie de clients sur mobile.*

#### Bloc 2 : Ventes Rapides, Numérotation & Documents de Gestion (TERMINÉ)
- [x] Catalogue produits/services simplifié + saisie de lignes libres.
- [x] Formulaire de vente optimisé smartphone (< 1 min) : comptant ou crédit avec échéance et acompte.
- [x] Procédure de numérotation séquentielle sans trou (`FAC-2026-XXXX`).
- [x] Modèle de document de gestion avec mentions obligatoires Option A.
- [x] Rendu d'impression/PDF direct et lien public de partage `/d/[token]`.
- [x] Tests automatisés passés (14/14) et compilation Next.js réussie (13 routes).
- *Livrable testable : Émission d'une vente en moins d'une minute avec PDF conforme Option A.*

#### Bloc 3 : Encaissements, Soldes en Temps Réel & Recherche Instantanée (TERMINÉ)
- [x] Modal d'enregistrement de règlement rapide (Airtel Money, Moov Money, Espèces, Virement, Chèque).
- [x] Recalcul automatique strict et infalsifiable des soldes restants côté serveur.
- [x] Interdiction stricte des surpaiements (> solde restant dû).
- [x] Moteur de recherche globale instantanée (< 5s, raccourci `Ctrl+K`) tolérant aux fautes.
- [x] Tests automatisés passés (19/19) et compilation Next.js réussie.
- *Livrable testable : Recherche instantanée et mise à jour dynamique des soldes.*

#### Bloc 4 : Recouvrement WhatsApp 1-Clic, Fin de Journée & Export Compta (TERMINÉ)
- [x] Vue synthétique « Qui doit combien ? » (`/creances`) avec tri par ancienneté du retard.
- [x] Bouton de relance WhatsApp 1-clic générant un message poli personnalisé avec lien de document.
- [x] Vue « Fin de journée » pour le contrôle comptable immédiat des ventes et encaissements.
- [x] Endpoint d'exportation comptable Excel / CSV normé (`/api/exports/sales`).
- [x] Tests automatisés passés (23/23) et compilation Next.js réussie (15 routes).
- *Livrable testable : Parcours complet du commercial et du comptable en conditions réelles.*

---

### Étape 4 : Consolidation (V2-A — TERMINÉE)
- [x] **Audit de sécurité RLS** : Vérification étanche que le commercial ne voit aucune donnée sensible et qu'aucune fuite multi-entreprises n'est possible (documenté dans `docs/AUDIT_SECURITE.md`).
- [x] **Tests automatisés des calculs d'argent** : Tests unitaires et d'intégration sur les arrondis FCFA, les paiements partiels, multiples et annulations (28/28 tests passés).
- [x] **Audit de performance mobile** : Squelettes de chargement instantanés (`loading.tsx`), mise en cache des brouillons (`localStorage`) en cas de coupure réseau 3G/4G.
- [x] **Durcissement des formulaires & Erreurs** : Validation serveur (Zod), gestion des erreurs globales (`error.tsx`) et page 404 dédiée (`not-found.tsx`).
- *Statut : Produit prêt pour le déploiement pilote de 30 jours.*

---

### Étape 5 : Version 2 (Post-MVP)
- **Module Devis** complet avec conversion en document de facturation en 1 clic.
- **Échéanciers multi-parts** (échelonnement en plusieurs échéances calendaires).
- **Portail Client sécurisé** sans compte par lien signé temporaire.
- **Moteur de relances automatisé** par e-mail avec calendrier paramétrable.
- **Gestion des marges** : Saisie du prix d'achat (réservée au gérant et comptable).
- **Avoirs et annulations tracées** avec contre-passation comptable.
- **Import assisté** depuis Google Sheets / Excel des clients et historiques.
- **Circuits de validation comptable** optionnels avant émission.

---

### Étape 6 : Version 3 (Évolutions Long Terme)
- Intégration officielle de l'API WhatsApp Cloud (envois automatiques en tâche de fond).
- Passerelle de paiement en ligne Mobile Money (Airtel Money, Moov Money) pour règlement direct par le client.
- Espace comptable externe multi-entreprises (un comptable accède à plusieurs clients).
- Module d'interfaçage avec la DGI si bascule vers l'Option B (homologation facture normalisée).
- Gestion multi-caisses et multi-boutiques.
