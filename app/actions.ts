"use server";

// Toutes les modifications de données passent par ici.
// Démo sans authentification : ne pas réutiliser tel quel avec de vraies données.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { aujourdhui, heuresEntre, maintenant } from "@/lib/dates";
import { base, creneauxLibres, emettreFacture, reinitialiser, seancesEngagees } from "@/lib/regles";
import { CRITERES, type Base, type RendezVous } from "@/lib/types";

export interface Etat {
  erreur?: string;
  succes?: string;
}

const texte = (d: FormData, cle: string, max = 120) => String(d.get(cle) ?? "").trim().slice(0, max);
const rafraichir = () => revalidatePath("/", "layout");

function entier(d: FormData, cle: string, min: number, max: number): number | null {
  const n = Number(texte(d, cle).replace(",", "."));
  return texte(d, cle) !== "" && Number.isInteger(n) && n >= min && n <= max ? n : null;
}

export async function reserver(_etat: Etat, d: FormData): Promise<Etat> {
  const b = base();
  const creneau = creneauxLibres(b).find((c) => c.id === texte(d, "creneauId"));
  if (!creneau) return { erreur: "Ce créneau vient d'être pris. Choisissez-en un autre." };

  const offre = texte(d, "offre");
  let formule = b.formules.find((f) => f.id === offre);
  const dejaAchetee = !!formule;

  if (formule) {
    if (formule.type === "unitaire" || seancesEngagees(b, formule) >= formule.seancesPrevues) {
      return { erreur: "Il n'y a plus de séance disponible dans cette formule." };
    }
  } else {
    const prestation = b.prestations.find((p) => p.id === offre);
    if (!prestation) return { erreur: "Choisissez une offre." };
    const parent = texte(d, "parent", 60);
    const enfant = texte(d, "enfant", 40);
    const email = texte(d, "email", 80);
    const adresse = texte(d, "adresse", 120);
    if (!parent || !enfant || !adresse) return { erreur: "Remplissez tous les champs." };
    if (!/^\S+@\S+\.\S+$/.test(email)) return { erreur: "L'adresse e-mail n'est pas valide." };
    const familleId = `fam${b.familles.length + 1}`;
    b.familles.push({ id: familleId, parent, enfant, email, adresse });
    formule = {
      id: `fo${b.formules.length + 1}`,
      familleId,
      nom: prestation.nom,
      type: prestation.type,
      dateAchat: aujourdhui(),
      seancesPrevues: prestation.nbSeances,
      prix: prestation.prix,
    };
    b.formules.push(formule);
  }

  const packDejaPaye = dejaAchetee && formule.type === "pack";
  const payer = packDejaPaye || texte(d, "paiement") === "maintenant";
  const rdv = {
    id: `rdv${b.rendezVous.length + 1}`,
    creneauId: creneau.id,
    formuleId: formule.id,
    numeroSeance: seancesEngagees(b, formule) + 1,
    statut: payer ? ("a_confirmer" as const) : ("attente_paiement" as const),
    creeLe: maintenant(),
  };
  b.rendezVous.push(rdv);
  if (payer && !packDejaPaye) emettreFacture(b, rdv, "Carte (simulation)");

  rafraichir();
  redirect(`/reservation/${rdv.id}`);
}

/** RG08 et RG11 : une séance de parcours due et pas encore payée est facturée. */
function facturerSiDue(b: Base, r: RendezVous) {
  const formule = b.formules.find((f) => f.id === r.formuleId);
  if (formule?.type === "parcours" && !b.factures.some((f) => f.rdvId === r.id)) {
    emettreFacture(b, r, "Virement (simulation)");
  }
}

const MOYENS = ["Carte (simulation)", "Virement", "Chèque", "Espèces"];

export async function payer(d: FormData) {
  const b = base();
  const r = b.rendezVous.find((x) => x.id === texte(d, "rdvId"));
  const moyen = texte(d, "moyen");
  if (r?.statut === "attente_paiement" && MOYENS.includes(moyen)) {
    r.statut = "a_confirmer";
    emettreFacture(b, r, moyen);
  }
  rafraichir();
}

export async function confirmer(d: FormData) {
  const r = base().rendezVous.find((x) => x.id === texte(d, "rdvId"));
  if (r?.statut === "a_confirmer") {
    r.statut = "confirme";
    r.confirmeLe = maintenant();
  }
  rafraichir();
}

export async function annuler(d: FormData) {
  const b = base();
  const r = b.rendezVous.find((x) => x.id === texte(d, "rdvId"));
  if (r && ["attente_paiement", "a_confirmer", "confirme"].includes(r.statut)) {
    const c = b.creneaux.find((x) => x.id === r.creneauId)!;
    const paye = r.statut !== "attente_paiement";
    r.statut = "annule";
    // RG08 : trop tard pour annuler gratuitement, la séance reste due
    r.annulationDue = paye && heuresEntre(maintenant(), `${c.jour}T${c.heure}`) < b.parametres.heuresAnnulation;
    if (r.annulationDue) facturerSiDue(b, r);
  }
  rafraichir();
}

export async function terminer(d: FormData) {
  const b = base();
  const r = b.rendezVous.find((x) => x.id === texte(d, "rdvId"));
  const statut = texte(d, "statut");
  const c = r && b.creneaux.find((x) => x.id === r.creneauId);
  if (r && c && c.jour <= aujourdhui() && ["a_confirmer", "confirme"].includes(r.statut)) {
    r.statut = statut === "absent" ? "absent" : "realise";
    facturerSiDue(b, r);
  }
  rafraichir();
}

export async function validerFiche(_etat: Etat, d: FormData): Promise<Etat> {
  const b = base();
  const r = b.rendezVous.find((x) => x.id === texte(d, "rdvId"));
  if (r?.statut !== "realise") return { erreur: "La séance n'est pas encore réalisée." };
  if (b.fiches.some((f) => f.rdvId === r.id)) return { erreur: "Cette fiche est déjà validée." };
  const notes: Record<string, number> = {};
  for (const critere of CRITERES) {
    const n = entier(d, critere, 1, 5);
    if (n === null) return { erreur: `Donnez une note pour « ${critere} ».` };
    notes[critere] = n;
  }
  b.fiches.push({ rdvId: r.id, notes, observations: texte(d, "observations", 1000), valideeLe: maintenant() });
  rafraichir();
  redirect("/mediatrice/envois?filtre=envoyes");
}

export async function enregistrerParametres(_etat: Etat, d: FormData): Promise<Etat> {
  const b = base();
  const p = b.parametres;

  const joursConfirmation = entier(d, "joursConfirmation", 1, 14);
  const joursRelance = entier(d, "joursRelance", 1, 13);
  const heuresAnnulation = entier(d, "heuresAnnulation", 0, 168);
  const heuresPaiement = entier(d, "heuresPaiement", 1, 168);
  const heureRappel = texte(d, "heureRappel");
  if (joursConfirmation === null || joursRelance === null || heuresAnnulation === null || heuresPaiement === null)
    return { erreur: "Vérifiez les délais : ce sont des nombres entiers." };
  if (joursRelance >= joursConfirmation)
    return { erreur: "La relance doit partir après la demande de confirmation (moins de jours avant la séance)." };
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(heureRappel)) return { erreur: "L'heure du rappel n'est pas valide." };

  const prestations = [];
  for (const x of b.prestations) {
    const nom = texte(d, `${x.id}-nom`, 60);
    const prix = Number(texte(d, `${x.id}-prix`).replace(",", "."));
    const dureeMin = entier(d, `${x.id}-duree`, 15, 240);
    const nbSeances = x.type === "unitaire" ? 1 : entier(d, `${x.id}-seances`, 2, 50);
    if (!nom || !(prix > 0 && prix <= 10000) || dureeMin === null || nbSeances === null)
      return { erreur: `Vérifiez l'offre « ${x.nom} » : nom, prix, durée et nombre de séances.` };
    prestations.push({ ...x, nom, prix: Math.round(prix * 100) / 100, dureeMin, nbSeances });
  }
  const mentionTva = texte(d, "mentionTva", 150);
  const mentionTvaSuivante = texte(d, "mentionTvaSuivante", 150);
  const dateMentionSuivante = texte(d, "dateMentionSuivante");
  if (!mentionTva || !mentionTvaSuivante || !/^\d{4}-\d{2}-\d{2}$/.test(dateMentionSuivante))
    return { erreur: "Vérifiez les mentions de TVA et la date de changement." };

  b.prestations = prestations;
  Object.assign(p, {
    joursConfirmation, joursRelance, heuresAnnulation, heuresPaiement, heureRappel,
    mentionTva, mentionTvaSuivante, dateMentionSuivante,
  });
  rafraichir();
  return { succes: "Paramètres enregistrés. Les prochains envois et les prochaines ventes en tiennent compte." };
}

export async function reinitialiserDemo() {
  reinitialiser();
  rafraichir();
  redirect("/");
}
