"use client";

import { useFormStatus } from "react-dom";
import { LIBELLE_STATUT, type StatutRdv } from "@/lib/types";

/** Bouton d'envoi désactivé pendant l'enregistrement, pour éviter les doubles clics. */
export function BoutonEnvoi({
  children,
  contour,
  name,
  value,
}: {
  children: React.ReactNode;
  contour?: boolean;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" name={name} value={value} disabled={pending} className={`btn ${contour ? "btn-contour" : "btn-plein"}`}>
      {children}
    </button>
  );
}

const COULEUR_STATUT: Record<StatutRdv, string> = {
  attente_paiement: "bg-ambre text-ambre-encre",
  a_confirmer: "bg-ambre text-ambre-encre",
  confirme: "bg-mousse text-foret-fonce",
  realise: "bg-mousse text-foret-fonce",
  annule: "bg-sable text-doux",
  absent: "bg-brique text-brique-encre",
};

export function Statut({ statut }: { statut: StatutRdv }) {
  return (
    <span className={`inline-block rounded-lg px-2 py-1 text-sm font-bold ${COULEUR_STATUT[statut]}`}>
      {LIBELLE_STATUT[statut]}
    </span>
  );
}

export function Message({ erreur, succes }: { erreur?: string; succes?: string }) {
  if (!erreur && !succes) return null;
  return (
    <p
      role={erreur ? "alert" : "status"}
      className={`rounded-xl p-3 font-bold ${erreur ? "bg-brique text-brique-encre" : "bg-mousse text-foret-fonce"}`}
    >
      {erreur ?? succes}
    </p>
  );
}
