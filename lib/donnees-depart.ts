// Génère 6 mois d'activité 100 % fictive, autour de la date du jour.
// Le tirage est « pseudo-aléatoire » avec une graine fixe : le même jour
// donne toujours les mêmes données, ce qui rend la démo reproductible.

import { ajouterJours, aujourdhui, jourSemaine, maintenant } from "./dates";
import { CRITERES } from "./types";
import type {
  Base,
  Creneau,
  Facture,
  Famille,
  Fiche,
  Formule,
  Parametres,
  Prestation,
  RendezVous,
  TypeOffre,
} from "./types";

const PARAMETRES: Parametres = {
  nomCommercial: "Les Sabots Lumineux",
  nomLegal: "Camille Exemple EI",
  siret: "000 000 000 00000 (fictif)",
  adresse: "1 chemin des Prés, 00000 Villefictive",
  joursConfirmation: 3,
  joursRelance: 2,
  heureRappel: "18:00",
  heuresAnnulation: 48,
  heuresPaiement: 24,
  mentionTva: "TVA non applicable, art. 293 B du CGI",
  mentionTvaSuivante: "TVA non applicable, art. L. 223-3 du CIBS",
  dateMentionSuivante: "2027-01-01",
};

const PRESTATIONS: Prestation[] = [
  { id: "unitaire", nom: "Séance individuelle", type: "unitaire", dureeMin: 60, prix: 65, nbSeances: 1 },
  { id: "parcours", nom: "Parcours 10 séances", type: "parcours", dureeMin: 60, prix: 65, nbSeances: 10 },
  { id: "pack", nom: "Pack 10 séances", type: "pack", dureeMin: 60, prix: 590, nbSeances: 10 },
];

// parent, enfant, offre préférée, semaine d'arrivée (0 = il y a 6 mois)
const FAMILLES: [string, string, TypeOffre, number][] = [
  ["Julie Morel", "Léa", "pack", 0],
  ["Thomas Garnier", "Noé", "parcours", 0],
  ["Sofia Benali", "Inès", "unitaire", 0],
  ["Claire Dubreuil", "Hugo", "parcours", 1],
  ["Marc Lenoir", "Jade", "pack", 2],
  ["Aïcha Diallo", "Sami", "unitaire", 3],
  ["Élodie Perrin", "Zoé", "parcours", 5],
  ["Paul Marchetti", "Milo", "unitaire", 7],
  ["Nadia Costa", "Lina", "pack", 8],
  ["Vincent Roche", "Tom", "unitaire", 11],
  ["Hélène Vasseur", "Alice", "parcours", 13],
  ["Karim Haddad", "Yanis", "unitaire", 15],
  ["Laure Fontaine", "Rose", "pack", 18],
  ["Antoine Leduc", "Eliott", "unitaire", 20],
  ["Marie Cordier", "Nina", "pack", 22],
];

const LIEU = "Manège des Tilleuls";
const SEMAINES_PASSEES = 26;

function generateur(graine: number) {
  let a = graine;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function mentionTvaPour(p: Parametres, jour: string): string {
  return jour >= p.dateMentionSuivante ? p.mentionTvaSuivante : p.mentionTva;
}

const sansAccent = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function creerDonneesDepart(): Base {
  const hasard = generateur(42);
  const ceJour = aujourdhui();
  const debut = ajouterJours(ceJour, -7 * SEMAINES_PASSEES);

  const familles: Famille[] = FAMILLES.map(([parent, enfant], i) => ({
    id: `fam${i + 1}`,
    parent,
    enfant,
    email: `${sansAccent(parent).replace(/\s+/g, ".")}@exemple.fr`,
    adresse: `${3 + i * 2} rue des Haies, 00000 Villefictive`,
  }));

  const creneaux: Creneau[] = [];
  const ajouterCreneau = (jour: string, heure: string) =>
    creneaux.push({ id: `cr${creneaux.length + 1}`, jour, heure, lieu: LIEU });

  // Créneaux ouverts le mercredi après-midi et le samedi matin
  for (let j = debut; j <= ajouterJours(ceJour, 21); j = ajouterJours(j, 1)) {
    const js = jourSemaine(j);
    if (js === 3) ["14:00", "15:15"].forEach((h) => ajouterCreneau(j, h));
    else if (js === 6) ["10:00", "11:15"].forEach((h) => ajouterCreneau(j, h));
    // Pour que la démo ait toujours un rendez-vous « aujourd'hui »
    else if (j === ceJour) ajouterCreneau(j, "17:00");
  }

  const formules: Formule[] = [];
  const rendezVous: RendezVous[] = [];
  const fiches: Fiche[] = [];
  const ventes: Omit<Facture, "numero" | "mentionTva">[] = [];
  const derniereVisite = new Map<string, string>();

  const places = (f: Formule) =>
    f.seancesPrevues -
    rendezVous.filter((r) => r.formuleId === f.id && !(r.statut === "annule" && !r.annulationDue)).length;

  const moyen = () => {
    const x = hasard();
    return x < 0.5 ? "Carte (simulation)" : x < 0.8 ? "Virement" : "Chèque";
  };

  let reservationsFutures = 0;

  for (const c of creneaux) {
    const passe = c.jour < ceJour;
    const estAujourdhui = c.jour === ceJour;
    const semaine = Math.floor(
      (Date.parse(`${c.jour}T00:00:00Z`) - Date.parse(`${debut}T00:00:00Z`)) / (7 * 86_400_000),
    );

    // Environ 3 séances par semaine ; on laisse des créneaux libres à venir
    if (passe && hasard() > 0.78) continue;
    if (!passe && !estAujourdhui) {
      if (reservationsFutures >= 5 || hasard() > 0.6) continue;
      reservationsFutures++;
    }

    const disponibles = familles
      .map((f, i) => ({ f, offre: FAMILLES[i][2], arrivee: FAMILLES[i][3] }))
      .filter((x) => x.arrivee <= semaine && derniereVisite.get(x.f.id) !== c.jour)
      .sort((a, b) =>
        (derniereVisite.get(a.f.id) ?? "").localeCompare(derniereVisite.get(b.f.id) ?? ""),
      );
    const choix = disponibles[Math.floor(hasard() * Math.min(4, disponibles.length))];
    derniereVisite.set(choix.f.id, c.jour);

    // Jour de réservation : quelques jours avant, jamais dans le futur
    const voulu = ajouterJours(c.jour, -(4 + Math.floor(hasard() * 5)));
    const hier = ajouterJours(ceJour, -1);
    const reserveLe = voulu < ceJour ? voulu : hier;

    let formule = formules.find((f) => f.familleId === choix.f.id && places(f) > 0);
    const nouvelle = !formule;
    if (!formule) {
      const p = PRESTATIONS.find((x) => x.type === choix.offre)!;
      formule = {
        id: `fo${formules.length + 1}`,
        familleId: choix.f.id,
        nom: p.nom,
        type: p.type,
        dateAchat: reserveLe,
        seancesPrevues: p.nbSeances,
        prix: p.prix,
      };
      formules.push(formule);
    }
    const numeroSeance = formule.seancesPrevues - places(formule) + 1;

    const x = hasard();
    const rdv: RendezVous = {
      id: `rdv${rendezVous.length + 1}`,
      creneauId: c.id,
      formuleId: formule.id,
      numeroSeance,
      statut: "a_confirmer",
      creeLe: `${reserveLe}T20:15`,
    };
    if (passe) {
      // Annulations seulement en cours de parcours ou de pack : elles ne demandent pas d'avoir
      rdv.statut = x < 0.06 ? "absent" : x < 0.12 && !nouvelle && formule.type !== "unitaire" ? "annule" : "realise";
    } else if (estAujourdhui || (c.jour <= ajouterJours(ceJour, 3) && x < 0.6)) {
      rdv.statut = "confirme";
    }
    if (rdv.statut === "realise" || rdv.statut === "confirme" || rdv.statut === "absent") {
      const relance = ajouterJours(c.jour, -3);
      const jourConf = relance < ceJour ? relance : hier;
      rdv.confirmeLe = `${jourConf < reserveLe ? reserveLe : jourConf}T21:05`;
    }
    rendezVous.push(rdv);

    // Factures : à l'achat pour une séance unitaire ou un pack, à la séance pour un parcours
    const base = { familleId: choix.f.id, formuleId: formule.id, typeOffre: formule.type };
    if (formule.type === "pack" && nouvelle) {
      ventes.push({
        ...base,
        date: reserveLe,
        emiseLe: `${reserveLe}T20:20`,
        designation: `${formule.nom} de médiation équine (payé d'avance)`,
        quantite: 1,
        prixUnitaire: formule.prix,
        total: formule.prix,
        moyenPaiement: moyen(),
      });
    } else if (formule.type === "unitaire") {
      ventes.push({
        ...base,
        rdvId: rdv.id,
        date: reserveLe,
        emiseLe: `${reserveLe}T20:20`,
        designation: "Séance individuelle de médiation équine",
        quantite: 1,
        prixUnitaire: formule.prix,
        total: formule.prix,
        moyenPaiement: moyen(),
        dateSeance: c.jour,
      });
    } else if (formule.type === "parcours" && passe && rdv.statut !== "annule") {
      ventes.push({
        ...base,
        rdvId: rdv.id,
        date: c.jour,
        emiseLe: `${c.jour}T${c.heure}`,
        designation: `Séance de médiation équine, séance ${numeroSeance}/${formule.seancesPrevues}`,
        quantite: 1,
        prixUnitaire: formule.prix,
        total: formule.prix,
        moyenPaiement: moyen(),
        dateSeance: c.jour,
      });
    }
  }

  // Fiches de suivi pour les séances passées, sauf les deux dernières (à remplir pendant la démo)
  const realises = rendezVous.filter((r) => r.statut === "realise");
  const phrases = [
    "Séance calme, belle complicité pendant le pansage.",
    "A guidé le poney en main sur tout le parcours.",
    "Un peu de fatigue en fin de séance, bonne participation.",
    "A pris la parole plusieurs fois pour expliquer ses gestes.",
  ];
  for (const r of realises.slice(0, -2)) {
    const c = creneaux.find((x) => x.id === r.creneauId)!;
    const notes: Record<string, number> = {};
    for (const critere of CRITERES) {
      notes[critere] = Math.min(5, 2 + Math.floor(hasard() * 2) + Math.floor(r.numeroSeance / 4));
    }
    fiches.push({
      rdvId: r.id,
      notes,
      observations: phrases[Math.floor(hasard() * phrases.length)],
      valideeLe: `${c.jour}T18:30`,
    });
  }

  // Une réservation récente, pas encore payée
  const pris = new Set(rendezVous.filter((r) => r.statut !== "annule").map((r) => r.creneauId));
  const libre = creneaux.findLast((c) => c.jour > ajouterJours(ceJour, 7) && !pris.has(c.id));
  if (libre) {
    const f: Famille = {
      id: "fam16",
      parent: "Inès Caron",
      enfant: "Paul",
      email: "ines.caron@exemple.fr",
      adresse: "40 rue des Haies, 00000 Villefictive",
    };
    familles.push(f);
    const p = PRESTATIONS[0];
    const formule: Formule = {
      id: `fo${formules.length + 1}`,
      familleId: f.id,
      nom: p.nom,
      type: p.type,
      dateAchat: ceJour,
      seancesPrevues: 1,
      prix: p.prix,
    };
    formules.push(formule);
    rendezVous.push({
      id: `rdv${rendezVous.length + 1}`,
      creneauId: libre.id,
      formuleId: formule.id,
      numeroSeance: 1,
      statut: "attente_paiement",
      creeLe: maintenant(),
    });
  }

  // Numérotation continue et chronologique, remise à 001 chaque année (RG09)
  const compteur = new Map<string, number>();
  const factures: Facture[] = ventes
    .sort((a, b) => a.emiseLe.localeCompare(b.emiseLe))
    .map((v) => {
      const annee = v.date.slice(0, 4);
      const n = (compteur.get(annee) ?? 0) + 1;
      compteur.set(annee, n);
      return {
        ...v,
        numero: `${annee}-${String(n).padStart(3, "0")}`,
        mentionTva: mentionTvaPour(PARAMETRES, v.date),
      };
    });

  return {
    parametres: { ...PARAMETRES },
    prestations: PRESTATIONS.map((p) => ({ ...p })),
    creneaux,
    familles,
    formules,
    rendezVous,
    factures,
    fiches,
  };
}
