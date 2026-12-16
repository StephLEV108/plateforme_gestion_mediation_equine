export type TypeOffre = "unitaire" | "parcours" | "pack";

export interface Parametres {
  nomCommercial: string;
  nomLegal: string;
  siret: string;
  adresse: string;
  /** Demande de confirmation envoyée à J-n (RG06) */
  joursConfirmation: number;
  /** Relance envoyée à J-n si le parent n'a pas répondu (RG06) */
  joursRelance: number;
  /** Heure du rappel, la veille (RG07) */
  heureRappel: string;
  /** Annulation gratuite jusqu'à n heures avant (RG08) */
  heuresAnnulation: number;
  /** Créneau libéré si non payé après n heures (RG05) */
  heuresPaiement: number;
  /** Mention de TVA datée (RG12) */
  mentionTva: string;
  mentionTvaSuivante: string;
  dateMentionSuivante: string;
}

export interface Prestation {
  id: string;
  nom: string;
  type: TypeOffre;
  dureeMin: number;
  /** Prix d'une séance, ou prix total pour un pack */
  prix: number;
  nbSeances: number;
}

export interface Creneau {
  id: string;
  jour: string;
  heure: string;
  lieu: string;
}

export interface Famille {
  id: string;
  parent: string;
  email: string;
  adresse: string;
  enfant: string;
}

export interface Formule {
  id: string;
  familleId: string;
  nom: string;
  type: TypeOffre;
  dateAchat: string;
  seancesPrevues: number;
  /** Prix figé à l'achat : changer un tarif ne modifie pas les ventes passées */
  prix: number;
}

export type StatutRdv =
  | "attente_paiement"
  | "a_confirmer"
  | "confirme"
  | "annule"
  | "realise"
  | "absent";

export interface RendezVous {
  id: string;
  creneauId: string;
  formuleId: string;
  numeroSeance: number;
  statut: StatutRdv;
  creeLe: string;
  confirmeLe?: string;
  /** Vrai si l'annulation est trop tardive : la séance reste due (RG08) */
  annulationDue?: boolean;
}

export interface Facture {
  numero: string;
  date: string;
  emiseLe: string;
  familleId: string;
  formuleId: string;
  rdvId?: string;
  designation: string;
  typeOffre: TypeOffre;
  quantite: number;
  prixUnitaire: number;
  total: number;
  moyenPaiement: string;
  dateSeance?: string;
  mentionTva: string;
}

export interface Fiche {
  rdvId: string;
  notes: Record<string, number>;
  observations: string;
  valideeLe: string;
}

export interface Base {
  parametres: Parametres;
  prestations: Prestation[];
  creneaux: Creneau[];
  familles: Famille[];
  formules: Formule[];
  rendezVous: RendezVous[];
  factures: Facture[];
  fiches: Fiche[];
}

/** Critères d'exemple : à remplacer après l'entretien avec la médiatrice. */
export const CRITERES = [
  "Confiance en soi",
  "Communication",
  "Attention",
  "Motricité",
  "Relation au cheval",
] as const;

export const LIBELLE_STATUT: Record<StatutRdv, string> = {
  attente_paiement: "En attente de paiement",
  a_confirmer: "À confirmer",
  confirme: "Confirmé",
  annule: "Annulé",
  realise: "Réalisé",
  absent: "Absent",
};

export const LIBELLE_OFFRE: Record<TypeOffre, string> = {
  unitaire: "Séance unitaire",
  parcours: "Parcours",
  pack: "Pack",
};
