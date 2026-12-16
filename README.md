# Les Sabots Lumineux : plateforme de gestion pour une médiatrice équine

Projet de portfolio business data analyst. Entreprise, clients et données sont fictifs.

**Statut :** v0.1, cadrage terminé, démo mobile fonctionnelle (paiement et e-mails simulés).

## Le problème

Une médiatrice équine qui accompagne des enfants gère seule son activité : rendez-vous fixés par message, factures faites à la main, paiements par virement ou par chèque, fiches de suivi sur papier.

L'analyse de l'existant fait ressortir cinq irritants :

| Irritant | Impact |
| --- | --- |
| Deux offres (pack prépayé, parcours payé à la séance) gérées à la main | Décompte des séances refait à chaque facture |
| Numérotation des factures irrégulière | Risque de non-conformité |
| Factures émises plusieurs semaines après la séance | Charge administrative, trésorerie retardée |
| Pas de paiement en ligne | Relances et suivi des encaissements manuels |
| Rappels envoyés un par un | Risque d'absences non prévenues (no-show) |

## Gains estimés

**455 à 520 € de chiffre d'affaires en plus par mois**, soit environ 5 500 à 6 200 € par an. C'est une simulation à partir d'hypothèses fictives (temps passé, nombre de séances, annulations, tarifs), pas une mesure.

Temps administratif actuel, par mois :

| Poste | Calcul | Temps |
| --- | --- | --- |
| Gestion manuelle | 2 h par semaine × 4,33 semaines | ≈ 8,7 h |
| Suivi des séances | ≈ 13 séances × 20 à 30 min | ≈ 4,3 à 6,5 h |
| **Total** | | **≈ 13 à 15 h** |

Gain de chiffre d'affaires potentiel, par mois :

| Levier | Calcul | Gain |
| --- | --- | --- |
| Séances perdues récupérées grâce aux rappels | 3 × 65 € | 195 € |
| Séances en plus grâce au temps libéré | 4 à 5 × 65 € | 260 à 325 € |
| **Total** | | **455 à 520 €** |

Le chiffre d'affaires actuel est estimé à 845 € par mois (≈ 13 séances × 65 €) : le gain représente donc +54 à +62 %.

**Limites :**

- Le tarif de 65 € est celui de la démo ; une séance vendue en pack rapporte 59 €.
- Les rappels n'éviteront sans doute pas les 3 annulations chaque mois : 195 € est un maximum.
- Les 4 à 5 séances en plus demandent 6 à 7 h (environ 1 h 25 par séance, suivi compris). Elles supposent assez de demandes et qu'environ la moitié du temps administratif soit réellement libérée.
- Ces hypothèses seront confirmées pendant l'entretien de cadrage, puis mesurées avec les KPI.

## La solution proposée

Une application web mobile (PWA) qui automatise le parcours réservation → paiement → facture → confirmation et rappel → fiche de suivi. Une fois ses créneaux ouverts, la médiatrice n'intervient plus qu'au moment de la séance.

- **Côté parent :** réservation d'un créneau, choix de l'offre (séance, parcours ou pack), lien de paiement, confirmation en un clic.
- **Côté médiatrice :** agenda, factures PDF conformes générées automatiquement, rappels avec des délais qu'elle règle elle-même, fiche de suivi remplie sur mobile et envoyée au parent, tableau de bord.

### Processus cible

![Processus cible : parent, plateforme, médiatrice](docs/processus-to-be.png)

## Ma démarche de business analyst

| Étape | Livrable |
| --- | --- |
| Analyse de l'existant (as-is) | Étude de devis et factures réels (anonymisés), irritants identifiés |
| Cadrage | [Note de cadrage](docs/note-de-cadrage.md) : périmètre, gains estimés, hypothèses, risques |
| Processus cible (to-be) | Schéma en couloirs : parent, plateforme, médiatrice |
| Expression du besoin | 14 user stories priorisées selon la méthode MoSCoW |
| Règles de gestion | Offres, facturation, rappels, annulations, tout paramétrable |
| Modèle de données | 9 tables et un journal des notifications |
| Pilotage | 9 KPI : remplissage, no-show, délai de facturation, délai d'encaissement… |
| Conformité | Mentions de facture obligatoires, changement de mention TVA au 1er janvier 2027, facture électronique, RGPD |
| Recueil du besoin | Questionnaire d'entretien avec la cliente |

## KPI suivis

- Chiffre d'affaires encaissé
- Taux de remplissage des créneaux
- Taux de no-show
- Taux de confirmation
- Répartition des offres
- Délai de facturation
- Délai d'encaissement
- Part de fiches de suivi envoyées
- Séances restantes dans les packs

## Stack technique

Next.js, TypeScript et Tailwind pour l'application, Stripe en mode test pour le paiement, génération de PDF côté serveur. La base de données SQL alimente aussi les vues des KPI. Données de démonstration fictives sur 6 mois (environ 15 familles).

## Lancer la démo

Il faut [Node.js](https://nodejs.org) (version LTS). Dans le dossier du projet :

```
npm install
npm run dev
```

Puis ouvrir http://localhost:3000, de préférence en vue mobile. La démo garde ses données en mémoire, sans base de données : elles repartent de zéro à chaque redémarrage.

## Avancement

- [x] Analyse de l'existant
- [x] Note de cadrage v0.1
- [x] Démo mobile (paiement et e-mails simulés)
- [ ] Entretien de cadrage avec la cliente
- [ ] Note de cadrage v0.2, mise à jour avec ses réponses
- [ ] MVP : paiement en mode test, rappels automatiques, tableau de bord

## Structure du dépôt

```
docs/
├── note-de-cadrage.md
└── processus-to-be.png
app/          ← écrans de la démo
components/   ← éléments d'interface
lib/          ← données fictives, règles de gestion, facture PDF
```

## Confidentialité

Le projet est inspiré d'une activité réelle, avec l'accord de la personne concernée. Les noms, montants et données présents dans ce dépôt sont fictifs.

## Licence

Projet sous licence [MIT](LICENSE).
