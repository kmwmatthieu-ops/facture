# CAHIER DES CHARGES — Invoice Manager (version 2, 24 novembre 2026)

Plateforme de facturation, de suivi des paiements et de recouvrement pour petites
entreprises au Gabon (FCFA). Ce document tient compte d'un retour terrain (note vocale
d'un comptable, cadre bancaire) et d'une vérification du cadre fiscal gabonais.

---

## 1. Vision et règle d'or

Invoice Manager est un SaaS multi-entreprises, en français, pensé d'abord pour le mobile,
destiné aux petites structures qui vendent au comptant et à crédit. Il remplace trois
outils bricolés :
- le modèle Word pour établir les factures ;
- le Google Sheet pour savoir qui doit combien ;
- les échanges de messages pour retrouver et renvoyer un document.

**Règle d'or :** un commercial enregistre une vente en moins d'une minute, et tout
collaborateur autorisé retrouve un document ou le solde d'un client en moins de cinq
secondes, en tapant un nom ou un numéro.

**Ordre de priorité :**
1. Recherche et envoi d'un document.
2. Suivi des ventes à crédit et des soldes.
3. Travail à plusieurs avec des rôles.
4. Documents professionnels avec logo.
5. Exports prêts pour la comptabilité.
6. Relances.

**Interdits :** ne rien construire de ce qui figure en section 10. Ne jamais présenter un
document généré comme une facture électronique normalisée tant qu'aucun connecteur
homologué n'est actif (section 9).

Ce produit est indépendant : il ne dépend d'aucun autre produit (Bon Waz à Dealer ou autre).

---

## 2. Ce que le retour terrain change

Le retour vient d'un cadre bancaire qui tient la comptabilité de sa propre petite entreprise
et travaille comme employé dans une grande société de logistique. Il connaît les deux mondes
et ouvre un premier canal d'acquisition. Les propos viennent d'une transcription automatique
d'une note vocale : ces points sont à confirmer avec lui.

| Constat | Décision |
|---|---|
| Grande structure : le travail est réparti entre plusieurs métiers. Petite structure : une seule personne fait tout. | Cibler d'abord les petites structures, ne pas copier la complexité des grandes. |
| Les clients à crédit, avec ou sans avance, sont les plus difficiles à suivre. | Vente comptant, crédit, acompte et échéancier natifs, avec une vue « qui doit combien ». |
| Un outil maison permet de retrouver une facture en tapant son numéro. | Recherche globale instantanée et portail client. |
| Le commercial dépend du comptable pour les factures et les soldes. | Base partagée, rôles, solde client visible par les profils autorisés. |
| Google Sheets sert à suivre les dettes. | Remplacer par l'application, avec import des suivis existants. |
| Le comptable rédige les factures sous Word à partir des infos du commercial. | Le commercial crée le document lui-même ; le comptable consulte, contrôle, exporte. |
| La ressaisie de factures papier fait perdre beaucoup de temps. | Données structurées dès la création, exports propres. |
| Le comptable extrait les ventes pour calculer les marges. | Prix d'achat facultatif, marge visible pour les rôles autorisés. |
| Certains petits commerçants remettent des pseudo-factures sur papier libre. | Modèles soignés avec logo et numérotation automatique. |
| La facture électronique normalisée devient obligatoire au Gabon. | Section 9 : architecture prête, positionnement prudent. |

---

## 3. Cible et positionnement

- **Cible prioritaire :** petites structures de vente et de distribution (1 à 10 personnes)
  qui vendent à crédit : revendeurs, commerces, grossistes de proximité. Le gérant est
  souvent aussi le comptable, avec un ou deux commerciaux.
- **Cibles secondaires :** prestataires, agences, indépendants, artisans.
- **Plus tard :** comptables indépendants multi-clients, moyennes entreprises.
- **Concurrent réel :** Word + Google Sheets + messagerie. Le produit doit être plus rapide
  que ce trio, sinon personne ne change.
- **Promesse :** sache qui te doit quoi, retrouve n'importe quel document en quelques
  secondes, relance en un clic.

---

## 4. Utilisateurs et rôles

| Rôle | Droits |
|---|---|
| **Propriétaire / gérant** | Accès complet : utilisateurs, abonnement, paramètres, marges, rapports. |
| **Comptable** | Clients, documents, paiements, validation, rapports, exports, marges. Pas d'accès à l'abonnement. |
| **Commercial** | Crée clients, devis et documents, les envoie, consulte le solde de n'importe quel client. Ne voit ni prix d'achat, ni marges, ni rapports globaux, ni paramètres. Voit par défaut ses propres documents (réglable). |
| **Lecteur** (facultatif) | Consultation seule. |
| **Client** | Accès par lien sécurisé à ses documents, échéances et solde, sans compte. |
| **Administrateur plateforme** | Comptes, abonnements, offres, statistiques générales. Aucun accès au contenu des documents des entreprises, sauf demande de support expressément autorisée. |
| **Comptable externe** (phase 2) | Accès à plusieurs entreprises depuis un seul compte. |

Chaque action est contrôlée **côté serveur** selon le rôle. Masquer un bouton ne suffit pas.

---

## 5. Fonctionnalités du MVP

### 5.1 Profil de l'entreprise et modèles de documents
- Nom commercial, logo, coordonnées, adresse, identifiants professionnels (NIF, RCCM,
  régime fiscal, taxe applicable ou non), conditions de paiement par défaut, coordonnées
  de règlement (compte bancaire, numéros Mobile Money).
- Deux ou trois modèles de mise en page personnalisables (logo, couleurs, pied de page),
  aperçu en direct, PDF identique à l'écran.
- Préfixes et séquences de numérotation par type de document. Mentions légales
  configurables (liste à valider, section 9).

### 5.2 Clients
- Création en dix secondes : nom et téléphone suffisent. Particulier ou entreprise,
  WhatsApp, e-mail, adresse, identifiant fiscal facultatifs.
- Fiche client : solde dû en grand, documents ouverts, historique des paiements, notes,
  relevé de compte en PDF ou à partager.
- Délai de paiement par défaut, plafond de crédit facultatif avec alerte (sans blocage),
  indicateur de fiabilité calculé à partir des retards.
- Détection de doublons par téléphone et par nom.

### 5.3 Catalogue produits et services
- Désignation, référence, unité, prix de vente, taxe par défaut, champ libre (ex. numéro
  de série), prix d'achat facultatif visible uniquement du propriétaire et du comptable.
- Lignes libres possibles sans passer par le catalogue, pour aller vite.

### 5.4 Devis
- Numérotation, dates de création et de validité, lignes, quantités, prix, réductions,
  taxes configurables, totaux, PDF.
- Statuts : brouillon, envoyé, accepté, refusé, expiré (automatique à l'échéance).
- Transformation d'un devis accepté en document de facturation en un clic, référence conservée.

### 5.5 Documents de facturation
- Création rapide : client choisi par recherche (ou créé à la volée), lignes du catalogue
  ou libres, réductions, taxes, totaux automatiques, auteur enregistré.
- Mode de règlement choisi à la création : comptant (paiement enregistré immédiatement),
  crédit avec échéance (date ou délai), acompte puis solde, échéancier en plusieurs parts.
- Statuts : brouillon, en attente, partiellement réglé, réglé, en retard (calculé
  automatiquement), annulé. Statut « à valider » si l'entreprise active la validation par
  le comptable ; sinon le commercial émet directement.
- Verrouillage après émission : seuls les paiements, les notes et l'annulation tracée
  restent possibles.
- Duplication d'un document. Champ facultatif pour la référence de la facture électronique
  normalisée, avec pièce jointe du document officiel (section 9).
- Export PDF, lien de partage sécurisé, envoi par e-mail, message WhatsApp prérempli avec lien.

### 5.6 Paiements
- Paiement partiel ou intégral : date, montant, mode (espèces, virement, chèque, Mobile
  Money, carte), référence, solde restant, historique, reçu PDF.
- Un paiement peut régler plusieurs documents d'un même client (affectation du plus
  ancien au plus récent, modifiable).
- Annulation d'un paiement uniquement de façon tracée. Paiement supérieur au solde refusé.
- Alerte configurable quand un paiement en espèces dépasse un seuil (la loi de finances
  2026 évoquerait 500 000 FCFA pour imposer virement ou Mobile Money : à vérifier).

### 5.7 Recherche et envoi rapide
- Barre de recherche globale toujours visible : nom, téléphone, numéro de document,
  montant. Tolérante aux fautes de frappe.
- Depuis un résultat : ouvrir, télécharger ou envoyer en deux actions maximum, avec le
  solde du client visible immédiatement.
- Filtres : statut, période, auteur, client.

### 5.8 Relances
- Règles de rappel : avant l'échéance, le jour même, après retard, avec fréquence et plafond.
- Messages personnalisables par variables (client, montant, numéro, échéance). Canaux :
  e-mail et message WhatsApp partagé (l'automatisation WhatsApp avancée exige une
  intégration officielle).
- Relance en un clic depuis la liste des impayés. Promesse de paiement (date promise et
  note) qui suspend les relances jusqu'à cette date. Marqueur « litige » qui les arrête.
- Historique des relances et notification au professionnel.

### 5.9 Portail client
- Lien sécurisé, signé et limité dans le temps. Le client retrouve ses documents par
  numéro de document, ou par son téléphone avec un code de vérification, consulte solde et
  échéances, télécharge les documents qui lui sont destinés. Aucun compte à créer.

### 5.10 Tableau de bord
- **Propriétaire et comptable :** total facturé, total encaissé, reste à percevoir,
  documents en attente et en retard, balance âgée (0-30, 31-60, 61-90, plus de 90 jours),
  principaux débiteurs, échéances à venir, évolution des encaissements, marge si les prix
  d'achat sont renseignés.
- **Commercial :** ses ventes, ses clients, les impayés de ses clients.

### 5.11 Rapports et exports pour la comptabilité
- Journal des ventes par jour, période, utilisateur ou client ; état des encaissements ;
  balance âgée ; liste des débiteurs ; relevé client ; marges par produit, client ou
  période ; rapports mensuels et annuels.
- Exports CSV, Excel et PDF aux colonnes stables : date, numéro, client, montant hors taxe,
  taxe, total, encaissé, solde, statut, auteur, mode de règlement, référence de facture
  normalisée.
- Vue « fin de journée » : le comptable voit tous les documents émis ce jour et les exporte
  en un clic, sans ressaisie.
- Ce sont des exports de préparation, pas de la comptabilité générale.

### 5.12 Import
- Import de clients et de créances en cours depuis CSV, Excel ou export Google Sheets,
  avec aperçu, détection des erreurs et solde d'ouverture par client.

### 5.13 Journal d'activité
- Trace non modifiable de qui a créé, modifié, validé, annulé ou exporté quoi et quand,
  consultable par le propriétaire et le comptable. Historique des modifications sur
  chaque document.

---

## 6. Règles de gestion

- Le solde d'un document = son total moins les paiements affectés. Il n'est **jamais saisi
  à la main**, toujours recalculé, et couvert par des tests automatisés (paiements
  partiels, multiples, annulés).
- Montants entiers en FCFA. Une seule règle d'arrondi, documentée et testée.
- Numérotation séquentielle **sans trou**, par entreprise, type de document et année,
  attribuée à l'émission et non au brouillon.
- Un document est en retard quand son échéance est dépassée et que son solde est positif ;
  recalcul quotidien.
- Un document émis ne se modifie plus ; la correction passe par une annulation tracée
  (les avoirs viennent en phase 2).
- Toute requête est filtrée par entreprise ; aucune donnée ne traverse les entreprises.
- Un commercial ne voit jamais prix d'achat, marges ni rapports globaux.

---

## 7. Pages et parcours clés

**Pages :** Accueil, Tarifs, Inscription, Connexion, Tableau de bord, Recherche, Clients,
Catalogue, Devis, Documents de facturation, Paiements, Échéances, Relances, Rapports et
exports, Import, Utilisateurs et rôles, Journal d'activité, Paramètres, Abonnement,
Portail client, Administration.

**Parcours à rendre parfaitement fluides :**
1. **Vente au comptoir payée comptant :** nouveau document, client rapide, lignes,
   comptant, envoi. Moins d'une minute.
2. **Vente à crédit avec avance :** acompte enregistré, échéance fixée, solde suivi,
   relance programmée.
3. **« Combien nous doit ce client ? » :** recherche par nom, solde et documents ouverts,
   envoi du relevé, relance en un clic.
4. **Fin de journée du comptable :** documents du jour, contrôle, export.

---

## 8. Modèle économique

| Forfait | Prix | Contenu |
|---|---|---|
| Gratuit | 0 | 1 utilisateur, clients et documents limités. |
| Starter | 3 000 FCFA/mois | 2 utilisateurs, catalogue, paiements, PDF, partage WhatsApp. |
| Professionnel | 6 000 FCFA/mois | 5 utilisateurs, rôles complets, relances par e-mail, portail client, exports, import. |
| Business | 12 000 FCFA/mois | 15 utilisateurs, validation par le comptable, marges, journal d'activité complet, support prioritaire. |

Le nombre d'utilisateurs est le levier de prix, car le besoin central est de partager
l'information entre commercial et comptable. Seuils à tester avec les pilotes. Paiement
de l'abonnement par Mobile Money et virement à prévoir. Les prix et limites doivent être
des paramètres modifiables, pas du texte écrit en dur.

---

## 9. Exigences techniques

- Architecture multi-entreprises, isolation stricte, permissions contrôlées côté serveur.
- Mobile-first, application web installable, pages légères, tolérance aux connexions
  lentes. Brouillons conservés si la connexion coupe.
- Génération PDF fidèle, calcul fiable des soldes, gestion des paiements partiels.
- File de notifications programmées avec reprise en cas d'échec.
- Journal d'audit, historique des modifications, sauvegardes régulières avec test de
  restauration.
- Sécurité : HTTPS, mots de passe hachés, limitation des tentatives, liens du portail
  signés et expirants.
- Conception modulaire pour brancher plus tard un connecteur vers la DGI sans refonte.
- Protection des données personnelles : exigences à vérifier pour le Gabon.

---

## 10. Cadre réglementaire (priorité haute)

**Constat, à confirmer auprès de la DGI.** D'après les sources consultées, la loi de
finances 2026 (loi n°041/2025) rend obligatoire la facture électronique normalisée, émise
par un dispositif homologué par la Direction générale des Impôts, pour les contribuables
soumis à l'impôt sur les sociétés, à l'impôt sur les bénéfices professionnels, à la TVA ou
à l'impôt synthétique libératoire. Les clients qui n'exigent pas cette facture risquent de
perdre la déduction de la TVA et des charges. Un crédit d'impôt est prévu pour l'achat d'un
dispositif homologué, des sanctions importantes sont annoncées, et la loi de finances
rectificative de 2026 parle de généralisation progressive. Les dates et les phases varient
selon les sources.

**Conséquences pour le produit (obligatoires) :**
- Un PDF généré par Invoice Manager n'est **pas** une facture électronique normalisée.
- Par défaut, chaque document porte la nature **« document de gestion »** et la mention
  **« ne constitue pas une facture électronique normalisée DGI »** tant qu'aucun
  connecteur homologué n'est actif.
- L'interface dit « document de facturation », **jamais** « facture conforme » ni
  « certifiée ».
- Le champ de référence de facture normalisée et la pièce jointe permettent de suivre
  paiements et relances à partir de la facture officielle.
- Le module de connexion à la DGI est isolé derrière une interface, avec numérotation
  inviolable, horodatage, journal d'audit et identifiants fiscaux déjà prévus.
- Certaines sources évoquent des amendes pour les éditeurs de logiciels non homologués :
  à vérifier dans le texte final avant toute commercialisation.

**Décision à prendre au jalon 0 :**
- **(A)** Rester un outil de gestion, de suivi des paiements et de recouvrement,
  complémentaire du dispositif officiel.
- **(B)** Viser l'homologation et la connexion DGI, ce qui change le budget, le calendrier
  et le positionnement.

Aucune promesse commerciale de conformité avant cette décision et un avis écrit d'un
expert (DGI, expert-comptable ou juriste). **Hypothèse de travail actuelle : option A.**

---

## 11. Hors périmètre du MVP

Comptabilité générale, paie, déclarations fiscales, banque intégrée, automatisation
avancée des paiements, transmission des factures à la DGI, gestion de stock, factures et
dépenses fournisseurs, contrôle de gestion avancé, circuits de validation à plusieurs
niveaux, avoirs, factures récurrentes, API WhatsApp officielle, fonctionnalités fiscales
non validées.

---

## 12. Feuille de route

- **Jalon 0 (avant tout développement lourd) :** cadrage DGI, huit à dix entretiens avec de
  petites structures, choix du pilote.
- **Phase 1 :** MVP (sections 5 à 7).
- **Phase 2 :** avoirs, factures récurrentes, API WhatsApp officielle, dépenses et factures
  fournisseurs, comptable externe multi-entreprises, connecteur DGI si l'option B est
  retenue, notifications push, plusieurs points de vente.
- **Phase 3 :** contrôle de gestion (écarts, anomalies), circuits de validation à plusieurs
  niveaux, API publique, intégrations Mobile Money, banques et outils comptables,
  structures plus grandes.

---

## 13. Validation du MVP

Le MVP est validé quand un pilote réel, pendant 30 jours, confirme :
- création d'un client et d'une vente comptant en moins d'une minute sur téléphone ;
- document ou solde retrouvé en moins de cinq secondes ;
- un commercial établit seul ses documents, le comptable les voit, les contrôle et les
  exporte en fin de journée sans ressaisie ;
- soldes exacts à 100 % face au suivi de référence sur un échantillon, paiements partiels
  compris ;
- suivi des créances importé depuis le Google Sheet existant ;
- relance envoyée depuis la liste des impayés ;
- tests d'isolation entre entreprises et de permissions réussis ;
- nature des documents toujours affichée correctement (section 10).

Le pilote n°1 est la petite structure du comptable qui a donné le retour terrain. Son
entourage professionnel sert de premier canal d'acquisition.

---

## 14. Autres besoins à valider

Ce qu'un seul professionnel demande n'est pas encore ce que veut le marché. Hypothèses à
tester en entretien :
- **Commerces et revendeurs** (téléphonie, matériaux, alimentation de gros) : vente à
  crédit, soldes, relances. Besoin le plus probable.
- **Distributeurs et grossistes** avec plusieurs commerciaux : rôles, plafond de crédit,
  portail client.
- **Prestataires, agences, indépendants** : devis, acomptes, échéances.
- **Artisans, bâtiment, traiteurs** : devis, paiements échelonnés, reçus.
- **Comptables et experts-comptables indépendants** : multi-entreprises, exports (phase 2).
- **Moyennes entreprises** : factures fournisseurs, contrôle de gestion, validation (phase 3).

**Questions à poser :**
- Comment facturez-vous aujourd'hui, et avec quel outil ?
- Qui fait quoi entre la vente et la comptabilité ?
- Quelle part des ventes se fait à crédit ?
- Comment suivez-vous qui vous doit quoi ?
- Comment gérez-vous la facture électronique normalisée ?
- Combien paieriez-vous par mois ?