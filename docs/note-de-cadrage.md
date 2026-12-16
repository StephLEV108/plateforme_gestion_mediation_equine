# Note de cadrage – MVP plateforme de gestion pour une médiatrice équine

15 décembre 2026, Stéphanie Le Levier

## Contexte et objectif

Le MVP automatise le parcours administratif d'une médiatrice équine, de la réservation à la facture, sur mobile. C'est un projet fictif de portfolio de business data analyst, inspiré d'une activité réelle, sans client payant ni données réelles.

- **Entreprise fictive :** « Les Sabots Lumineux », médiation équine pour enfants, micro-entreprise en franchise de TVA.
- **Utilisatrice principale :** la médiatrice, seule à gérer agenda, paiements, factures et suivi.
- **Objectif métier :** moins de temps passé sur l'administratif, moins de rendez-vous manqués, factures émises le jour même.
- **Objectif portfolio :** montrer la démarche complète (as-is, to-be, user stories, modèle de données, KPI) et une application fonctionnelle.
- **Support :** smartphone d'abord, tablette dans une version ultérieure.

## Analyse de l'existant (as-is)

Aujourd'hui tout est manuel : rendez-vous fixés par message, factures faites à la main, paiement par virement, chèque ou espèces. L'analyse de deux devis et factures réels (anonymisés ici) fait ressortir cinq irritants. Les montants indiqués sont fictifs.

| Irritant | Constat | Impact |
| --- | --- | --- |
| Deux offres gérées à la main | Pack de 10 séances payé d'avance (590 €) et parcours de 10 séances payées à l'unité (65 €, soit 650 €) | Décompte « séance n/10 » recalculé à chaque facture |
| Numérotation irrégulière | Le format du numéro change d'une facture à l'autre | Risque de non-conformité (numérotation continue obligatoire) |
| Facturation tardive | Une séance facturée environ un mois après | Charge administrative, trésorerie retardée |
| Pas de paiement en ligne | Virement, chèque ou espèces | Relances manuelles, suivi des encaissements difficile |
| Pas de rappel automatique | Confirmations et rappels par message individuel | Risque d'absence non prévenue (no-show) |

La fiche de suivi de séance existe sur papier ; c'est un outil d'évaluation de l'enfant, sans donnée de santé.

## Gains estimés

Le gain potentiel est estimé entre 455 et 520 € de chiffre d'affaires par mois, soit environ 5 500 à 6 200 € par an. C'est une simulation à partir d'hypothèses fictives (temps passé, nombre de séances, annulations, tarifs), pas une mesure.

**Temps administratif actuel, par mois**

| Poste | Calcul | Temps |
| --- | --- | --- |
| Gestion manuelle | 2 h par semaine × 4,33 semaines | ≈ 8,7 h |
| Suivi des séances | ≈ 13 séances × 20 à 30 min | ≈ 4,3 à 6,5 h |
| **Total** |  | **≈ 13 à 15 h** |

**Gain de chiffre d'affaires potentiel, par mois**

| Levier | Calcul | Gain |
| --- | --- | --- |
| Séances perdues récupérées grâce aux rappels | 3 × 65 € | 195 € |
| Séances en plus grâce au temps libéré | 4 à 5 × 65 € | 260 à 325 € |
| **Total** |  | **455 à 520 €** |

Le chiffre d'affaires actuel est estimé à 845 € par mois (≈ 13 séances × 65 €) : le gain représente donc +54 à +62 %. Les 4 à 5 séances supplémentaires demandent 6 à 7 h, à environ 1 h 25 par séance, suivi compris.

**Limites de l'estimation**

- Le tarif de 65 € est celui de la démo ; une séance vendue en pack rapporte 59 €.
- Les rappels n'éviteront sans doute pas les 3 annulations chaque mois : 195 € est un maximum.
- Les séances en plus supposent assez de demandes de familles et qu'environ la moitié du temps administratif soit réellement libérée.
- Le temps passé, le nombre de séances et les annulations restent à confirmer pendant l'entretien de cadrage, puis à mesurer avec les KPI.

## Périmètre du MVP

Le MVP couvre le workflow administratif de bout en bout ; tout ce qui touche aux données personnelles détaillées ou à la tablette vient plus tard.

| Inclus dans le MVP | Exclu (versions suivantes) |
| --- | --- |
| Prestations et créneaux définis par la médiatrice | Version tablette optimisée |
| Réservation en ligne par les parents (mobile) | Dossier détaillé de l'enfant (espace privé médiatrice) |
| Choix séance unitaire, parcours ou pack | Synchronisation réelle avec Google Agenda (simulée en v1) |
| Lien de paiement (mode test, aucun encaissement réel) | Paiement réel et facture électronique au format Factur-X |
| Facture PDF automatique, numérotation continue | Multi-praticiens, multi-lieux |
| Rappels et demandes de confirmation à délais réglables | SMS (e-mail seulement en v1) |
| Fiche de suivi numérique remplie sur mobile, envoyée au parent | Application native iOS / Android |
| Tableau de bord KPI | Comptabilité, déclarations URSSAF |

Toutes les données du MVP sont fictives : clients, enfants et montants générés pour la démonstration.

## Acteurs et personas

Trois acteurs utilisent ou alimentent la plateforme ; seuls les deux premiers ont un écran.

| Acteur | Persona fictif | Besoin principal | Support |
| --- | --- | --- | --- |
| Médiatrice (administratrice) | Camille, 34 ans, seule dans sa micro-entreprise, travaille au centre équestre | Gérer agenda, paiements, factures et fiches sans y passer ses soirées | Smartphone, sur le terrain |
| Parent (client) | Julie, mère de deux enfants, réserve le soir après le travail | Réserver, payer et recevoir les documents sans échanger dix messages | Smartphone |
| Enfant (bénéficiaire) | Prénom seul dans le MVP | Être suivi d'une séance à l'autre | Aucun accès |

Un quatrième acteur est technique : le **planificateur automatique**, qui envoie rappels et demandes de confirmation sans intervention humaine.

## Processus cible (to-be)

Une fois les créneaux ouverts, la médiatrice n'intervient plus qu'au moment de la séance : paiement, facture, confirmation, rappel et envoi de la fiche sont automatiques.

![Processus cible en 10 étapes, réparties entre le parent, la plateforme et la médiatrice](processus-to-be.png)

Si le paiement n'arrive pas sous 24 h, le créneau redevient libre ; sans confirmation à J-2, une relance part automatiquement.

## User stories priorisées (MoSCoW)

Les stories « Must » forment le MVP ; les « Should » entrent si le temps le permet. M = Must, S = Should, C = Could.

| ID | En tant que… | Je veux… | Afin de… | Priorité |
| --- | --- | --- | --- | --- |
| US01 | médiatrice | définir mes prestations (durée, tarif, pack) | proposer mes offres sans ressaisie | M |
| US02 | médiatrice | ouvrir des créneaux récurrents par lieu | que les parents ne voient que mes disponibilités | M |
| US03 | parent | réserver un créneau et choisir l'offre sur mobile | ne pas passer par des échanges de messages | M |
| US04 | parent | payer via un lien reçu après réservation | régler en deux minutes | M |
| US05 | médiatrice | qu'une facture conforme soit générée et envoyée au paiement | ne plus facturer à la main | M |
| US06 | médiatrice | voir le décompte des séances de chaque parcours ou pack | savoir où en est chaque famille | M |
| US07 | médiatrice | régler les délais de demande de confirmation et de rappel | adapter l'outil à mon organisation | M |
| US08 | parent | confirmer ou annuler en un clic depuis l'e-mail | prévenir facilement | M |
| US09 | médiatrice | remplir la fiche de suivi sur mobile pendant ou après la séance | supprimer le papier | M |
| US10 | parent | recevoir la fiche de suivi par e-mail | suivre la progression de mon enfant | M |
| US11 | médiatrice | voir mes KPI du mois | piloter mon activité | S |
| US12 | médiatrice | marquer un paiement reçu par virement, chèque ou espèces | garder les familles qui ne paient pas en ligne | S |
| US13 | parent | retrouver mes factures et fiches dans un espace client | ne rien perdre | C |
| US14 | médiatrice | générer un devis pour un pack | répondre aux demandes des familles | C |

## Règles de gestion

Chaque valeur chiffrée ci-dessous est un paramètre modifiable par la médiatrice ; les valeurs indiquées sont celles par défaut du MVP.

**Offres**

- RG01 — Séance unitaire : durée et prix fixés par la médiatrice (démo : 1 h, 65 €), payée à la réservation.
- RG02 — Parcours : nombre de séances fixé par la médiatrice, au prix unitaire, chacune payée et facturée à la séance ; la facture indique « séance n/10 ».
- RG03 — Pack : nombre de séances et prix fixés par la médiatrice (démo : 10 séances, 590 €), payé d'avance, une seule facture ; chaque séance réalisée décrémente le solde du pack.
- RG04 — Un pack ou un parcours appartient à un enfant ; il expire 12 mois après l'achat (à confirmer).

**Rendez-vous et rappels**

- RG05 — Une réservation est « en attente de paiement » jusqu'au paiement, puis « confirmée ». Non payée après 24 h, le créneau est libéré.
- RG06 — Demande de confirmation envoyée à J-3 ; sans réponse, relance à J-2.
- RG07 — Rappel envoyé la veille à 18 h.
- RG08 — Annulation gratuite jusqu'à 48 h avant ; au-delà, la séance est due (décomptée du pack ou facturée).

**Facturation**

- RG09 — Numérotation continue, chronologique et sans trou, au format AAAA-NNN, réinitialisée chaque année.
- RG10 — Une facture émise n'est jamais supprimée ni modifiée ; une erreur se corrige par un avoir.
- RG11 — La facture est générée au paiement (pack, séance unitaire) ou à la séance réalisée (parcours).
- RG12 — La mention de TVA est un paramètre daté (voir Conformité).

**Fiche de suivi**

- RG13 — Une fiche par séance réalisée, liée à l'enfant ; envoyée au parent à la validation par la médiatrice.
- RG14 — Une fiche validée est verrouillée ; une correction crée une nouvelle version.

## Modèle de données

Neuf tables suffisent au MVP ; le cœur est la chaîne Parent → Enfant → Formule → Rendez-vous → Facture / Fiche.

| Table | Champs principaux | Relations |
| --- | --- | --- |
| Parametres | nom commercial, SIRET, adresse, mention TVA et date d'effet, délais de confirmation, relance et rappel, délai d'annulation | une seule ligne |
| Prestation | libellé, type (unitaire, parcours, pack), durée, prix unitaire, prix pack, nombre de séances, actif | — |
| Creneau | début, fin, lieu, statut (libre, réservé, bloqué) | 0 ou 1 rendez-vous |
| Parent | nom, prénom, e-mail, téléphone, adresse de facturation | 1 → n enfants, 1 → n factures |
| Enfant | prénom, année de naissance (optionnelle) | n → 1 parent, 1 → n formules |
| Formule | prestation, date d'achat, séances prévues, séances consommées, date d'expiration, statut | n → 1 enfant, 1 → n rendez-vous |
| RendezVous | créneau, formule, statut (en attente de paiement, confirmé, à confirmer, annulé, réalisé, absent), dates d'envoi des rappels | n → 1 formule, 0 ou 1 fiche |
| Facture | numéro, date, lignes, montant, mention TVA, statut de paiement, moyen de paiement, lien de paiement, PDF | n → 1 parent, liée à 1 formule ou 1 rendez-vous |
| FicheSuivi | rendez-vous, critères d'évaluation (notes de 1 à 5), observations, objectifs suivants, version, date d'envoi | 1 → 1 rendez-vous |

Un journal des notifications (type, destinataire, date prévue, date d'envoi, statut) trace chaque e-mail : c'est aussi la source des KPI de rappel.

## KPI et tableau de bord

Le tableau de bord répond à une question par indicateur ; les cibles sont des hypothèses de départ à ajuster après quelques mois de données fictives.

| KPI | Question métier | Calcul | Cible de départ |
| --- | --- | --- | --- |
| Chiffre d'affaires encaissé | Combien ai-je gagné ce mois ? | somme des factures payées sur la période | suivi, sans cible |
| Taux de remplissage | Mes créneaux sont-ils bien utilisés ? | créneaux réservés / créneaux ouverts | ≥ 75 % |
| Taux de no-show | Combien de séances manquées sans prévenir ? | rendez-vous « absent » / rendez-vous prévus | < 5 % |
| Taux de confirmation | Les rappels fonctionnent-ils ? | confirmés avant J-1 / demandes envoyées | ≥ 90 % |
| Répartition des offres | Quelle offre les familles choisissent-elles ? | CA et nombre de ventes par type d'offre | suivi, sans cible |
| Délai de facturation | Facture-t-on à temps ? | date de facture − date de séance ou de paiement | 0 jour |
| Délai d'encaissement | Les familles paient-elles vite ? | date de paiement − date de facture | ≤ 2 jours |
| Fiches envoyées | Le suivi est-il régulier ? | fiches envoyées / séances réalisées | 100 % |
| Packs en cours | Combien de séances restent à réaliser ? | somme des séances restantes des formules actives | suivi, sans cible |

Pour le portfolio, le tableau de bord se présente avec un jeu de données fictif de 6 mois, généré par un script reproductible.

## Choix techniques

Une application web mobile (PWA) en un seul projet, qui tourne en local d'abord puis se déploie gratuitement pour la démo.

| Brique | Choix MVP | Pourquoi |
| --- | --- | --- |
| Application | Next.js + TypeScript, interface mobile-first, installable (PWA) | un seul projet pour le front et le back, très documenté |
| Base de données | SQLite + Prisma en local, PostgreSQL hébergé en Europe pour la démo | SQL standard, réutilisable pour les KPI |
| Paiement | Stripe en mode test (liens de paiement, webhooks) | aucun encaissement réel, parcours réaliste |
| Factures | PDF généré côté serveur depuis un modèle | contrôle total des mentions obligatoires |
| E-mails | serveur de test local (Mailpit) en développement | voir les e-mails sans rien envoyer pour de vrai |
| Planificateur | tâche planifiée toutes les 15 min qui lit les règles de rappel | délais réglables sans code |
| Agenda | créneaux gérés dans l'app ; export .ics en v1, synchro Google Agenda en v2 | évite l'authentification Google au départ |
| KPI | vues SQL + page tableau de bord ; export CSV pour Power BI ou Python | montre les compétences data du portfolio |
| Code | dépôt GitHub public avec README, captures et données fictives | vitrine du portfolio |

## Conformité

Deux évolutions réglementaires touchent les factures de la médiatrice en 2027 ; le MVP les traite par paramètres datés plutôt qu'en dur dans le code.

**Mentions obligatoires générées sur chaque facture**

- Numéro unique et continu, date d'émission, date de la séance.
- Vendeur : nom, prénom, mention « EI », SIRET, adresse.
- Client : nom et adresse du parent ; bénéficiaire : prénom de l'enfant.
- Désignation, quantité, prix unitaire, total, moyen et statut de paiement.
- Mention de franchise de TVA, selon la date de la facture (ci-dessous).

**Mention de TVA à partir du 1er janvier 2027**

Les règles de TVA passent du CGI au CIBS le 1er janvier 2027. La mention « TVA non applicable, art. 293 B du CGI » doit alors devenir « TVA non applicable, art. L. 223-3 du CIBS », l'ancienne restant tolérée pendant une période transitoire. Les sources divergent sur le numéro d'article (L. 223-3 ou L. 233-3) et sur la fin de la tolérance (fin 2027 ou mi-2028) : à confirmer sur impots.gouv.fr. Le MVP stocke donc la mention et sa date d'effet dans les paramètres. ([Legifiscal](https://www.legifiscal.fr/actualites-fiscales/4613-mention-facture-changement-article-exoneration-tva-autoentrepreneurs.html), [Bpifrance Création](https://bpifrance-creation.fr/entrepreneur/actualites/entrepreneurs-petite-mise-a-jour-a-prevoir-vos-factures))

**Facture électronique**

Les micro-entreprises doivent pouvoir recevoir des factures électroniques depuis le 1er septembre 2026 et devront en émettre à partir du 1er septembre 2027 ([Abby](https://abby.fr/guide/facturation-electronique/facturation-electronique-date)). La réforme vise d'abord les échanges entre entreprises ; les clients étant des particuliers, l'impact (e-reporting des ventes aux particuliers) est à vérifier avec un comptable. Le MVP produit des PDF ; un export Factur-X est prévu en version suivante.

**Données personnelles (RGPD)**

- Minimisation : prénom de l'enfant seulement, pas de donnée de santé ; la fiche est une évaluation pédagogique.
- Information des parents et accord pour l'envoi de la fiche, recueillis à la première réservation.
- Accès à la fiche limité à la médiatrice et au parent concerné ; hébergement en Europe.
- Durées de conservation : factures 10 ans (obligation comptable), fiches et contacts à définir.
- MVP de portfolio : données 100 % fictives, aucune donnée réelle dans le dépôt.

## Jalons, risques et hypothèses

Le MVP se construit en cinq itérations courtes ; chacune se termine par une démo sur téléphone.

1. **Socle** : projet, base de données, données fictives, paramètres et prestations (US01).
2. **Réservation** : créneaux, réservation parent, choix de l'offre (US02, US03).
3. **Paiement et facture** : Stripe test, webhook, facture PDF, décompte des formules (US04 à US06).
4. **Rappels et fiche** : planificateur, confirmation en un clic, fiche de suivi mobile (US07 à US10).
5. **Pilotage et vitrine** : tableau de bord KPI, README, captures, vidéo de démo (US11, US12).

| Risque | Effet | Parade |
| --- | --- | --- |
| Périmètre qui gonfle | MVP jamais terminé | s'en tenir aux stories « Must », le reste en backlog |
| Webhooks Stripe mal compris | factures non générées | tester avec l'outil en ligne de commande Stripe dès l'itération 3 |
| Règles fiscales qui évoluent | factures non conformes | mentions paramétrées et datées, revue avant tout usage réel |
| Fuite de données réelles dans le dépôt | problème RGPD | données fictives uniquement, vérification avant chaque publication |

**Hypothèses à confirmer**

- Les délais par défaut (J-3, J-2, veille 18 h, annulation 48 h) conviennent à une médiatrice réelle.
- Les critères de la fiche de suivi : une grille de 4 à 6 critères notés de 1 à 5, plus des observations libres.
- Les parents acceptent le paiement en ligne ; le paiement hors ligne reste possible (US12).

## Questionnaire de cadrage avec la médiatrice

Ces questions se posent lors d'un entretien d'environ 45 minutes, après la démo ; chaque réponse remplace une valeur par défaut du MVP. Coche chaque point une fois abordé.

**Offres et tarifs**

- [ ] Quelles prestations proposes-tu (individuelle, collective, découverte, autre) ?
- [ ] Pour chacune : durée, prix, lieu ?
- [ ] Quels packs ou parcours (nombre de séances, prix, paiement d'avance ou à la séance) ?
- [ ] Un pack a-t-il une date limite d'utilisation ?
- [ ] Des tarifs différents selon la famille (fratrie, situation) ?

**Agenda et créneaux**

- [ ] Quels jours et horaires travailles-tu, et sur quels lieux ?
- [ ] Combien de temps faut-il entre deux séances (soins du poney, trajet) ?
- [ ] Combien de temps à l'avance un parent peut-il réserver, au plus tôt et au plus tard ?
- [ ] Veux-tu valider chaque réservation, ou qu'elle soit acceptée automatiquement ?

**Paiement et facturation**

- [ ] Paiement en ligne obligatoire, ou virement, chèque et espèces toujours acceptés ?
- [ ] Quand facturer : au paiement, après la séance, ou en fin de mois ?
- [ ] Quel format de numéro de facture utilises-tu aujourd'hui, et quel est le dernier numéro émis ?
- [ ] Fais-tu des devis ? Dans quels cas ?

**Confirmations, rappels, annulations**

- [ ] Combien de jours avant demander une confirmation ? Faut-il une relance ?
- [ ] À quel moment envoyer le rappel (veille, matin même) ?
- [ ] Jusqu'à quand une annulation est-elle gratuite ?
- [ ] Une séance annulée trop tard : décomptée du pack, facturée, ou au cas par cas ?
- [ ] Que se passe-t-il quand c'est toi qui annules (météo, poney malade) ?
- [ ] E-mail suffit-il, ou faut-il des SMS ?

**Fiche de suivi**

- [ ] Quels critères évalues-tu à chaque séance, et avec quelle échelle ?
- [ ] Qu'est-ce qui est partagé avec le parent, et qu'est-ce qui reste pour toi ?
- [ ] Remplis-tu la fiche pendant la séance ou juste après ? Y a-t-il du réseau sur place ?

**Pilotage**

- [ ] Quels chiffres voudrais-tu voir chaque mois ?
- [ ] Combien de temps passes-tu aujourd'hui sur l'administratif par semaine ? (sert de mesure « avant »)
