// Règles de gestion et « base de données » en mémoire.
// La base vit dans la mémoire du serveur : elle repart de zéro à chaque redémarrage.

import { creerDonneesDepart, mentionTvaPour } from "./donnees-depart";
import { ajouterJours, aujourdhui, heureFr, heuresEntre, maintenant } from "./dates";
import type { Base, Facture, Formule, RendezVous, TypeOffre } from "./types";

// globalThis évite de perdre les données quand Next.js recharge le code en développement
const memoire = globalThis as unknown as { baseSabots?: Base };

export function base(): Base {
  memoire.baseSabots ??= creerDonneesDepart();
  libererNonPayes(memoire.baseSabots);
  return memoire.baseSabots;
}

export function reinitialiser() {
  memoire.baseSabots = creerDonneesDepart();
}

/** RG05 : une réservation non payée à temps est annulée, le créneau redevient libre. */
function libererNonPayes(b: Base) {
  const now = maintenant();
  for (const r of b.rendezVous) {
    if (r.statut === "attente_paiement" && heuresEntre(r.creeLe, now) >= b.parametres.heuresPaiement) {
      r.statut = "annule";
    }
  }
}

// ---------- Lecture ----------

export interface RdvComplet extends RendezVous {
  jour: string;
  heure: string;
  lieu: string;
  formule: Formule;
  parent: string;
  enfant: string;
  email: string;
  familleId: string;
}

export function detailler(b: Base, r: RendezVous): RdvComplet {
  const c = b.creneaux.find((x) => x.id === r.creneauId)!;
  const formule = b.formules.find((x) => x.id === r.formuleId)!;
  const f = b.familles.find((x) => x.id === formule.familleId)!;
  return {
    ...r,
    jour: c.jour,
    heure: c.heure,
    lieu: c.lieu,
    formule,
    parent: f.parent,
    enfant: f.enfant,
    email: f.email,
    familleId: f.id,
  };
}

export function rdvTries(b: Base): RdvComplet[] {
  return b.rendezVous
    .map((r) => detailler(b, r))
    .sort((a, z) => (a.jour + a.heure).localeCompare(z.jour + z.heure));
}

export function creneauxLibres(b: Base) {
  const now = maintenant();
  const fin = ajouterJours(aujourdhui(), 21);
  const pris = new Set(b.rendezVous.filter((r) => r.statut !== "annule").map((r) => r.creneauId));
  return b.creneaux
    .filter((c) => `${c.jour}T${c.heure}` > now && c.jour <= fin && !pris.has(c.id))
    .sort((a, z) => (a.jour + a.heure).localeCompare(z.jour + z.heure));
}

const compteDansFormule = (r: RendezVous) => r.statut !== "annule" || !!r.annulationDue;

/** Séances réservées ou consommées d'une formule. */
export const seancesEngagees = (b: Base, f: Formule) =>
  b.rendezVous.filter((r) => r.formuleId === f.id && compteDansFormule(r)).length;

/** Séances réellement décomptées : réalisées, absences et annulations tardives (RG03, RG08). */
export const seancesConsommees = (b: Base, f: Formule) =>
  b.rendezVous.filter(
    (r) => r.formuleId === f.id && (r.statut === "realise" || r.statut === "absent" || r.annulationDue),
  ).length;

/** Packs et parcours avec encore au moins une séance à réserver. */
export function formulesEnCours(b: Base) {
  return b.formules
    .filter((f) => f.type !== "unitaire" && seancesEngagees(b, f) < f.seancesPrevues)
    .map((f) => {
      const famille = b.familles.find((x) => x.id === f.familleId)!;
      return {
        id: f.id,
        nom: f.nom,
        type: f.type,
        prix: f.prix,
        enfant: famille.enfant,
        parent: famille.parent,
        prochaine: seancesEngagees(b, f) + 1,
        total: f.seancesPrevues,
      };
    });
}

// ---------- Factures ----------

/** RG09 : numéro suivant de l'année, sans trou. */
function prochainNumero(b: Base, annee: string): string {
  const max = b.factures
    .filter((f) => f.numero.startsWith(`${annee}-`))
    .reduce((m, f) => Math.max(m, Number(f.numero.slice(5))), 0);
  return `${annee}-${String(max + 1).padStart(3, "0")}`;
}

export function emettreFacture(b: Base, rdv: RendezVous, moyenPaiement: string): Facture {
  const r = detailler(b, rdv);
  const date = aujourdhui();
  const { formule } = r;
  const n = `${rdv.numeroSeance}/${formule.seancesPrevues}`;
  const designation =
    formule.type === "pack"
      ? `${formule.nom} de médiation équine (payé d'avance), séance ${n} réservée`
      : formule.type === "parcours"
        ? `Séance de médiation équine, séance ${n}`
        : "Séance individuelle de médiation équine";
  const facture: Facture = {
    numero: prochainNumero(b, date.slice(0, 4)),
    date,
    emiseLe: maintenant(),
    familleId: r.familleId,
    formuleId: formule.id,
    rdvId: rdv.id,
    designation,
    typeOffre: formule.type,
    quantite: 1,
    prixUnitaire: formule.prix,
    total: formule.prix,
    moyenPaiement,
    dateSeance: r.jour,
    mentionTva: mentionTvaPour(b.parametres, date),
  };
  b.factures.push(facture);
  return facture;
}

// ---------- Boîte d'envoi ----------

export type TypeEmail = "paiement" | "confirmation" | "relance" | "rappel" | "facture" | "fiche";

export interface Email {
  id: string;
  type: TypeEmail;
  quand: string;
  envoye: boolean;
  destinataire: string;
  email: string;
  sujet: string;
  texte: string;
  rdvId?: string;
  peutConfirmer: boolean;
  lien?: string;
}

/**
 * Les e-mails ne sont pas stockés : ils sont recalculés à partir des rendez-vous
 * et des délais. Changer un délai dans les paramètres change donc aussitôt la liste.
 */
export function boiteEnvoi(b: Base, depuis: string): Email[] {
  const p = b.parametres;
  const now = maintenant();
  const emails: Email[] = [];
  const ajouter = (e: Omit<Email, "envoye">) => {
    if (e.quand.slice(0, 10) >= depuis) emails.push({ ...e, envoye: e.quand <= now });
  };

  for (const brut of b.rendezVous) {
    if (brut.statut === "annule") continue;
    const r = detailler(b, brut);
    if (r.jour < depuis) continue;
    const commun = { destinataire: r.parent, email: r.email, rdvId: r.id };
    const quandSeance = `${r.jour.split("-").reverse().slice(0, 2).join("/")} à ${heureFr(r.heure)}`;

    if (r.statut === "attente_paiement") {
      ajouter({
        ...commun,
        id: `${r.id}-paiement`,
        type: "paiement",
        quand: r.creeLe,
        sujet: "Votre lien de paiement",
        texte: `Le créneau du ${quandSeance} est gardé pour ${r.enfant} pendant ${p.heuresPaiement} h.`,
        peutConfirmer: false,
      });
      continue;
    }

    const aConfirmer = r.statut === "a_confirmer";
    const prevue = `${ajouterJours(r.jour, -p.joursConfirmation)}T09:00`;
    // Réservation de dernière minute : la demande part tout de suite
    const confirmation = prevue > r.creeLe ? prevue : r.creeLe;
    if (!r.confirmeLe || r.confirmeLe >= confirmation) {
      ajouter({
        ...commun,
        id: `${r.id}-confirmation`,
        type: "confirmation",
        quand: confirmation,
        sujet: `Confirmez la séance de ${r.enfant}`,
        texte: `Séance du ${quandSeance}. Annulation gratuite jusqu'à ${p.heuresAnnulation} h avant.`,
        peutConfirmer: aConfirmer,
      });
    }

    const relance = `${ajouterJours(r.jour, -p.joursRelance)}T09:00`;
    if (relance > confirmation && (!r.confirmeLe || r.confirmeLe > relance)) {
      ajouter({
        ...commun,
        id: `${r.id}-relance`,
        type: "relance",
        quand: relance,
        sujet: `Relance : la séance de ${r.enfant} est à confirmer`,
        texte: `Envoyée seulement si le parent n'a pas répondu avant cette date.`,
        peutConfirmer: aConfirmer,
      });
    }

    const rappel = `${ajouterJours(r.jour, -1)}T${p.heureRappel}`;
    if (rappel > r.creeLe) {
      ajouter({
        ...commun,
        id: `${r.id}-rappel`,
        type: "rappel",
        quand: rappel,
        sujet: `Rappel : séance de ${r.enfant} demain`,
        texte: `Rendez-vous le ${quandSeance}, ${r.lieu}.`,
        peutConfirmer: false,
      });
    }
  }

  for (const f of b.factures) {
    const famille = b.familles.find((x) => x.id === f.familleId)!;
    ajouter({
      id: `facture-${f.numero}`,
      type: "facture",
      quand: f.emiseLe,
      destinataire: famille.parent,
      email: famille.email,
      sujet: `Votre facture ${f.numero}`,
      texte: f.designation,
      peutConfirmer: false,
      lien: `/api/factures/${f.numero}`,
    });
  }

  for (const fiche of b.fiches) {
    const r = detailler(b, b.rendezVous.find((x) => x.id === fiche.rdvId)!);
    ajouter({
      id: `fiche-${fiche.rdvId}`,
      type: "fiche",
      quand: fiche.valideeLe,
      destinataire: r.parent,
      email: r.email,
      sujet: `Fiche de suivi de ${r.enfant}`,
      texte: `Séance du ${r.jour.split("-").reverse().join("/")}.`,
      peutConfirmer: false,
      lien: `/mediatrice/fiches/${fiche.rdvId}`,
    });
  }

  return emails.sort((a, z) => a.quand.localeCompare(z.quand));
}

// ---------- Indicateurs ----------

export function indicateurs(b: Base, mois: string) {
  const rdv = rdvTries(b);
  const duMois = rdv.filter((r) => r.jour.startsWith(mois));
  const creneaux = b.creneaux.filter((c) => c.jour.startsWith(mois));
  const reserves = new Set(duMois.filter((r) => r.statut !== "annule").map((r) => r.creneauId)).size;
  const realises = duMois.filter((r) => r.statut === "realise").length;
  const absents = duMois.filter((r) => r.statut === "absent").length;
  const ca = b.factures.filter((f) => f.date.startsWith(mois)).reduce((s, f) => s + f.total, 0);
  return {
    ca,
    creneauxOuverts: creneaux.length,
    reserves,
    remplissage: creneaux.length ? reserves / creneaux.length : null,
    realises,
    absents,
    noShow: realises + absents ? absents / (realises + absents) : null,
  };
}

export function repartitionOffres(b: Base, depuisMois: string) {
  const types: TypeOffre[] = ["unitaire", "parcours", "pack"];
  const factures = b.factures.filter((f) => f.date.slice(0, 7) >= depuisMois);
  const total = factures.reduce((s, f) => s + f.total, 0);
  return types.map((type) => {
    const ca = factures.filter((f) => f.typeOffre === type).reduce((s, f) => s + f.total, 0);
    const ventes = b.formules.filter(
      (f) => f.type === type && f.dateAchat.slice(0, 7) >= depuisMois && factures.some((x) => x.formuleId === f.id),
    ).length;
    return { type, ca, ventes, part: total ? ca / total : 0 };
  });
}

export function packsEnCours(b: Base) {
  return b.formules
    .filter((f) => f.type === "pack")
    .map((f) => ({
      id: f.id,
      enfant: b.familles.find((x) => x.id === f.familleId)!.enfant,
      total: f.seancesPrevues,
      restantes: f.seancesPrevues - seancesConsommees(b, f),
    }))
    .filter((p) => p.restantes > 0);
}
