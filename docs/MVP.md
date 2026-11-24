# MVP — Invoice Manager

Ce document définit le périmètre strict du **premier MVP**, dimensionné pour respecter la règle d'or tout en restant réalisable et testable rapidement avec le premier pilote réel.

---

## 1. La Règle d'Or et Objectifs Clés

> **Règle d'Or (Section 1 du Cahier des Charges) :**  
> Un commercial enregistre une vente en **moins d'une minute** sur smartphone, et tout collaborateur autorisé retrouve un document ou le solde d'un client en **moins de cinq secondes**.

### Ordre de priorité opérationnel :
1. **Recherche et envoi rapide** d'un document (< 5s).
2. **Suivi des ventes à crédit et des soldes** en temps réel.
3. **Collaboration multi-utilisateurs avec rôles** (Gérant, Comptable, Commercial).
4. **Documents professionnels avec logo** et mentions légales claires.
5. **Exports comptables fin de journée** (journal des ventes prêt pour Excel).
6. **Relance en un clic via WhatsApp**.

---

## 2. Décision Réglementaire Obligatoire (Option A)

Conformément à la décision stratégique retenue (Option A) et à l'état de la réglementation gabonaise (loi de finances 2026 sur la facture normalisée) :
- **Nature du document** : Chaque document produit porte explicitement l'en-tête et la mention légale :  
  `Document de gestion — Ne constitue pas une facture électronique normalisée DGI`.
- **Vocabulaire d'interface** : L'application utilise strictement les termes *« Document de facturation »*, *« Document de vente »*, *« Note de débit »*, *« Reçu d'encaissement »*.
- **Interdictions formelles** : Ne jamais afficher les mentions *« Facture certifiée »*, *« Facture conforme DGI »* ou *« Facture normalisée »*.
- **Champ de référence externe** : Un champ facultatif permet de renseigner le numéro de la facture normalisée papier/officielle émise sur la machine DGI, avec possibilité d'y joindre une photo/scan.

---

## 3. Périmètre Fonctionnel du Premier MVP (Inclus)

### 3.1. Entreprise & Modèle de Document
- Profil entreprise : Raison sociale, logo, adresse, téléphone, email, NIF, RCCM, régime d'imposition, coordonnées bancaires et numéros Mobile Money (Airtel Money, Moov Money).
- Modèle unique de document de gestion : Mise en page moderne, claire et professionnelle, optimisée pour affichage mobile, partage numérique et impression PDF A4.
- Séquence de numérotation par type et par année (ex. `DOC-2026-0001`), sans trou.

### 3.2. Gestion des Clients Express
- Création express en 10 secondes : Nom + Téléphone (obligatoires), adresse, email, NIF/RCCM (facultatifs).
- Détection des doublons sur le numéro de téléphone et le nom.
- Fiche client : Solde global dû affiché en grand, liste des documents ouverts, historique des règlements.

### 3.3. Catalogue Produits / Services Simplifié & Saisie Libre
- Catalogue de base : Désignation, unité (pièce, kg, prestation, etc.), prix de vente en FCFA.
- Saisie de lignes libres directes sur le document de vente sans devoir créer l'article au catalogue.

### 3.4. Ventes & Documents de Facturation
- Formulaire de création rapide optimisé mobile (< 1 minute) :
  - Sélection ou création client en 1 clic.
  - Ajout de lignes (catalogue ou libre), quantité, prix unitaire, remise éventuelle.
  - Choix du type de vente :
    1. **Vente au comptant** : Paiement intégral immédiat (document soldé instantanément).
    2. **Vente à crédit** : Date d'échéance obligatoire, avec ou sans acompte immédiat.
- Statuts automatiques : `Brouillon`, `Émis (En attente)`, `Partiellement réglé`, `Réglé`, `En retard`.
- Verrouillage strict à l'émission : Le document émis devient inaltérable (seuls l'enregistrement de paiements et l'annulation tracée sont autorisés).
- Génération PDF immédiate et lien direct de visualisation.

### 3.5. Enregistrement des Paiements & Soldes
- Saisie d'un règlement sur un document : Date, montant en FCFA, mode (Espèces, Airtel Money, Moov Money, Virement, Chèque), référence de transaction.
- Recalcul automatique et instantané du solde du document et du client côté serveur.
- Reçu de paiement imprimable / partageable en PDF.
- Interdiction stricte de saisir un paiement supérieur au solde restant.

### 3.6. Recherche Globale Instantanée (< 5 secondes)
- Barre de recherche accessible en permanence en haut de l'interface.
- Recherche universelle tolérante aux fautes : par nom de client, numéro de téléphone, numéro de document ou montant.
- Résultats avec actions immédiates : voir le solde, ouvrir le document, télécharger le PDF, envoyer le lien.

### 3.7. Suivi des Créances & Relance WhatsApp 1-Clic
- Vue « Qui doit combien ? » : Tableau synthétique des clients débiteurs classés par montant et ancienneté du retard.
- Bouton « Relancer sur WhatsApp » : Ouvre directement WhatsApp avec un message poli prérempli contenant le nom du client, le numéro du document, le montant restant dû, la date d'échéance et le lien du document.

### 3.8. Utilisateurs & Permissions (RLS Supabase)
- **Gérant / Propriétaire** : Accès complet (clients, ventes, paiements, utilisateurs, paramètres).
- **Comptable** : Accès aux clients, documents, paiements, journal des ventes et exports.
- **Commercial** : Peut créer clients et documents de vente, enregistrer un acompte, consulter le solde de ses clients. Accès interdit aux paramètres d'entreprise et aux utilisateurs.

### 3.9. Vue Fin de Journée & Export Comptable
- Tableau récapitulatif des ventes du jour pour le comptable.
- Export en 1 clic vers Excel / CSV avec colonnes normées (Date, Numéro, Client, Montant Total, Encaissé, Reste dû, Mode de règlement, Auteur).

---

## 4. Fonctionnalités Simplifiées ou Reportées en V2 (Hors Premier MVP)

Pour garantir la livraison rapide et la tenue de la règle d'or, les éléments suivants sont délibérément décalés en Phase 2 :
- **Module Devis** : Reporté en V2 (les commerces pilotes vendent directement au comptant ou à crédit).
- **Échéanciers multi-tranches complexes** : Remplacés en MVP par Acompte + Échéance du solde à date fixe.
- **Portail client externe sans compte** : Remplacé en MVP par l'envoi du PDF et lien direct signé.
- **Moteur de relance automatique par e-mail / SMS** : Remplacé en MVP par le bouton de relance WhatsApp 1-clic prérempli.
- **Calcul des marges et saisie des prix d'achat** : Reporté en V2.
- **Balance âgée multi-colonnes complexe** : Remplacée par la vue simplifiée « Qui doit combien » et tri par date de retard.
- **Circuits de validation comptable préalables (« à valider »)** : Reportés en V2 (le commercial émet directement, le comptable contrôle via la vue fin de journée).
- **Paiements multi-documents groupés** : Remplacés par un règlement affecté à un document spécifique.
- **Module d'import Google Sheets dynamique** : Un script / gabarit CSV simple sera fourni pour initialiser le premier pilote.

---

## 5. Critères de Validation Mesurables du MVP (Test Pilote 30 Jours)

Le MVP sera validé avec le premier client pilote (la structure du comptable) selon les métriques suivantes :
1. **Chronomètre Vente Comptoir** : Temps médian pour créer un client et émettre une vente < 60 secondes sur smartphone.
2. **Chronomètre Recherche & Solde** : Temps pour trouver un document ou le solde d'un client < 5 secondes.
3. **Exactitude Comptable** : 100 % d'exactitude des soldes calculés face au registre papier/Excel de contrôle sur 50 transactions réelles (comptant, acomptes, soldes soldés).
4. **Adoption Commercial / Comptable** : Le commercial émet ses documents en autonomie ; le comptable exporte la fin de journée sans aucune ressaisie Word/Excel.
5. **Conformité des Mentions** : 100 % des documents édités comportent la mention obligatoire « Document de gestion » et aucune mention de certification DGI.
