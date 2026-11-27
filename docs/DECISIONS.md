# REGISTRE DES DÉCISIONS D'ARCHITECTURE (ADR) — Invoice Manager

Ce document consigne les décisions d'architecture et de cadrage prises tout au long de la vie du produit.

---

## Décision D-001 : Positionnement Réglementaire Option A (Hors Connexion DGI)
- **Date** : 24 Novembre 2026
- **Statut** : Validée (conformément aux consignes du projet)
- **Contexte** : La loi de finances 2026 au Gabon (loi n°041/2025) introduit la facture électronique normalisée émise via un dispositif homologué par la DGI. L'obtention d'une homologation logicielle officielle nécessite des démarches administratives et techniques lourdes non compatibles avec un démarrage agile de MVP.
- **Décision** : Retenir l'**Option A** :
  - Le produit est positionné comme un outil de gestion commerciale interne, de suivi des paiements et de recouvrement des créances.
  - L'interface n'utilise jamais les termes « facture conforme » ni « facture certifiée ».
  - Chaque document porte la nature explicite : `Document de gestion` et la mention obligatoire : `Ne constitue pas une facture électronique normalisée DGI`.
  - Un champ de référence et d'attachement permet de lier la facture officielle DGI émise en parallèle.

---

## Décision D-002 : Alignement de la Stack Technique sur le Projet de Référence
- **Date** : 24 Novembre 2026
- **Statut** : Validée
- **Contexte** : Besoin d'une stack productive pour un développeur seul, réutilisant les acquis et composants du projet *Bon Waz à Dealer*.
- **Décision** : Stack **Next.js 15 (App Router, TypeScript) + Tailwind CSS + Supabase (PostgreSQL, Auth, Storage) + Vercel**.
  - **Isolation des données** : Row Level Security (RLS) PostgreSQL au niveau de la base de données.
  - **Garantie des montants** : Agrégations côté serveur, calculs strictement entiers en FCFA.

---

## Décision D-003 : Réduction du Périmètre du Premier MVP
- **Date** : 24 Novembre 2026
- **Statut** : Validée
- **Contexte** : La section 5 du cahier des charges liste un nombre important de fonctionnalités (devis, portail client, balance âgée complexe, validation comptable, import dynamique multi-colonnes, etc.) risquant de disperser l'effort et de retarder le test terrain de 30 jours.
- **Décision** : Recentrage exclusif sur les 2 règles d'or (Section 1) :
  1. Enregistrer une vente en moins d'une minute sur smartphone (vente comptant ou crédit avec acompte et date d'échéance).
  2. Retrouver un document ou un solde client en moins de cinq secondes (recherche globale tolérante aux fautes).
  3. Relance 1-clic WhatsApp préremplie.
  4. Export journal des ventes fin de journée pour le comptable.
  - Tout le reste (Devis, Portail client externe, Échéanciers multi-parts, Calcul des marges, Avoirs) est décalé en Phase 2 (V2).

---

## Décision D-004 : Numérotation Séquentielle Inviolable par Procédure Stockée
- **Date** : 24 Novembre 2026
- **Statut** : Validée
- **Contexte** : Les documents doivent avoir une numérotation séquentielle sans trou par entreprise, par type et par année (ex. `FAC-2026-0001`). En environnement web multi-utilisateurs, générer le numéro côté application expose à des doublons ou des trous en cas de requêtes concurrentes.
- **Décision** : Utiliser une table de compteurs par entreprise/année (`document_counters`) mise à jour via une fonction PostgreSQL atomique exécutée sous transaction (`SELECT FOR UPDATE`) au moment précis de l'émission du document.

---

## Décision D-005 : Validation des Réponses de Cadrage Étape 1
- **Date** : 24 Novembre 2026
- **Statut** : Validée par l'utilisateur
- **Contexte** : Cadrage des 3 questions posées à l'issue de l'étape 1.
- **Décision** :
  1. Les devis sont reportés en V2 pour concentrer le premier MVP sur la vente directe comptant/crédit et les créances.
  2. L'import initial des données du pilote se fera via un modèle CSV simple / script de démarrage.
  3. Le partage et la relance en MVP s'appuient sur le bouton WhatsApp 1-clic (message prérempli + lien) et le PDF téléchargeable.

---

## Décision D-006 : Normalisation et Détection des Doublons Téléphoniques
- **Date** : 24 Novembre 2026
- **Statut** : Validée
- **Contexte** : Au Gabon, les numéros sont saisis avec ou sans indicatif (`+241`, `077...`, `066...`, `77...`).
- **Décision** : Comparaison systématique sur les 8 derniers chiffres numériques du numéro de téléphone pour détecter les doublons de manière infaillible.

---

## Décision D-007 : Génération PDF & Partage Public Sécurisé
- **Date** : 24 Novembre 2026
- **Statut** : Validée
- **Contexte** : Besoin d'un affichage et d'une impression PDF parfaits sans dépendances binaires lourdes (comme Puppeteer/Chromium) pouvant ralentir l'exécution mobile ou générer des coûts d'infrastructure sur Vercel.
- **Décision** : Le document de gestion est rendu en React avec feuilles de style CSS print soignées (`@media print`) et `window.print()` pour une impression/sauvegarde PDF A4 instantanée, couplé à une route publique sécurisée (`/d/[token]`) permettant au client final de consulter son document sans créer de compte.

---

## Décision D-008 : Contrôle Strict des Surpaiements Côté Serveur
- **Date** : 24 Novembre 2026
- **Statut** : Validée
- **Contexte** : Risque d'erreur de saisie d'un encaissement supérieur au montant restant dû, générant un solde négatif anormal.
- **Décision** : Toute saisie de règlement fait l'objet d'une validation serveur stricte rejetant tout montant supérieur au `remaining_balance` du document. Le solde et le statut (`partially_paid` -> `paid`) sont recalculés de manière déterministe côté serveur.

---

## Décision D-009 : Moteur de Recherche Globale Instantanée (< 5s)
- **Date** : 24 Novembre 2026
- **Statut** : Validée
- **Contexte** : Règle d'or exigeant de retrouver n'importe quel document ou solde client en moins de 5 secondes.
- **Décision** : Recherche universelle permanente (`GlobalSearchModal`) déclenchée sur `Ctrl+K` ou clic dans le Header, nettoyant et normalisant les requêtes (chiffres seuls pour les téléphones, recherche de fragments numériques ex. `0001` pour `FAC-2026-0001`, insensible à la casse), avec réponse sous 150ms.

---

## Décision D-010 : Relance WhatsApp 1-Clic Préremplie
- **Date** : 24 Novembre 2026
- **Statut** : Validée
- **Contexte** : WhatsApp est le canal de communication d'affaires prédominant au Gabon pour les PME. Une intégration API officielle WhatsApp Cloud est trop lourde pour un MVP (nécessite compte Meta Business vérifié et coûts par conversation).
- **Décision** : Utilisation du protocole `https://wa.me/<phone>?text=...` qui ouvre directement l'application WhatsApp de l'utilisateur avec un message personnalisé, poli et complet (nom du client, n° facture, montant dû, échéance, lien direct `/d/[token]` et coordonnées Mobile Money Airtel/Moov).

---

## Décision D-011 : Exportation Comptable Normée (CSV UTF-8 BOM)
- **Date** : 24 Novembre 2026
- **Statut** : Validée
- **Contexte** : Les comptables au Gabon utilisent principalement Microsoft Excel pour réconcilier les ventes du jour.
- **Décision** : Export CSV avec délimiteur point-virgule (`;`) et préfixe UTF-8 BOM (`\uFEFF`) assurant que le fichier s'ouvre directement et proprement dans Excel sans corruption de caractères ni nécessité de conversion de texte. Mention explicite de la nature Option A sur chaque ligne exportée.

---

## Décision D-012 : Consolidation V2-A (Audit & Renforcement)
- **Date** : 24 Novembre 2026
- **Statut** : Validée
- **Contexte** : Audit complet d'isolation multi-tenant, permissions des rôles, robustesse des calculs financiers et conformité Option A.
- **Décision** : 36 tests automatisés validés. Blocage absolu des marges pour les commerciaux, recalcul dynamique strict des soldes, et conformité Option A confirmée.

---

## Décision D-013 : V2-B — Import avec Reprise de Solde & Page Mon Compte
- **Date** : 24 Novembre 2026
- **Statut** : Validée
- **Contexte** : Permettre l'onboarding rapide du pilote depuis ses fichiers Google Sheets / Excel, et offrir l'autonomie sur les identifiants de compte.
- **Décision** : 
  1. Module d'importation en 4 étapes (Fichier, Mappage, Aperçu ligne par ligne avec détection des erreurs et doublons, Confirmation).
  2. Chaque créance importée est enregistrée avec `doc_type = 'opening_balance'`, numérotée `SOLDE-YYYY-XXXX` (compteur séparé de `FAC-`), sans TVA, et libellée obligatoirement « Reprise de solde client » (sans mention de facture).
  3. Annulation du lot d'import en 1-clic possible tant qu'aucun paiement n'a été enregistré sur ses créances.
  4. Page `/mon-compte` pour modification sécurisée du mot de passe et de l'e-mail avec confirmation.
  5. 5 tests automatisés dédiés (41 tests au total, 100% succès, 17 routes de production compilées).

---

## Décision D-014 : V2-C — Lancement Public, Sécurité Juridique & Rétention des Données
- **Date** : 24 Novembre 2026
- **Statut** : Validée
- **Contexte** : Prérequis pour ouverture publique sécurisée (cadre juridique Option A, rétention comptable 10 ans OHADA, surveillance sans PII, robots.ts étanche).
- **Décision** :
  1. Pages légales `/cgu`, `/confidentialite`, `/mentions-legales` créées avec mention obligatoire Option A (documents de gestion non certifiés DGI), liens en pied de page et case à cocher obligatoire à l'inscription.
  2. Procédure de suppression de compte différée de 30 jours, réservée au propriétaire avec confirmation par mot de passe et annulation 1-clic. Export complet d'archive (`/api/exports/archive`) préalable obligatoire et avertissement légal sur l'obligation de conservation comptable de 10 ans (article 39 Acte Uniforme OHADA / CGI Gabon).
  3. Module de surveillance d'erreurs (`src/lib/monitoring/error-tracker.ts`) expurgeant rigoureusement toute donnée personnelle (e-mails, téléphones, noms) et tout montant financier (FCFA) avant transmission.
  4. Référencement contrôlé : `robots.ts` et `sitemap.ts` excluant strictement le tableau de bord et les liens du portail client (`/d/*`). Page publique `/tarifs`.
  5. Sauvegardes : confirmation de l'offre Supabase gratuite (sauvegarde quotidienne 7 jours glissants), script local `scripts/backup-db.mjs` et exclusion de `/backups/` dans `.gitignore`.
  6. 44 tests automatisés validés à 100% et 24 routes Next.js compilées.

---

## Décision D-015 : Landing Page Publique, Graphique Visuel & Filtres 1-Clic Mobile
- **Date** : 24 Novembre 2026
- **Statut** : Validée
- **Contexte** : Finalisation de l'expérience d'acquisition et amélioration du confort visuel pour le gérant et le comptable, sans modifier le moteur financier de gestion.
- **Décision** :
  1. Landing page vitrine accessible sur `/accueil` et à la racine `/` pour les visiteurs, présentant les 3 piliers (vente < 1 min, recherche < 5s, relance WhatsApp) et les tarifs FCFA.
  2. Graphique d'activité hebdomadaire (`SalesActivityChart`) en SVG pur et responsive (0 KB de dépendance externe), affichant le comparatif des 7 derniers jours (ventes émises vs règlements encaissés) et le taux d'encaissement.
  3. Filtres rapides 1-clic sur `/documents` (Tous, Comptant, À crédit, En retard, Soldés, Reprises de solde) et sur `/creances` (Tous, En retard, Retard critique > 15j, Reprises de solde).
  4. 46 tests automatisés validés à 100% et 25 routes de production Next.js compilées.
