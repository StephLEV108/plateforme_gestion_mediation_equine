"use client";

import { useActionState, useState } from "react";
import { reserver, type Etat } from "@/app/actions";
import { BoutonEnvoi, Message } from "./elements";
import { heureFr, jourLong } from "@/lib/dates";
import type { Creneau, Prestation, TypeOffre } from "@/lib/types";

interface FormuleEnCours {
  id: string;
  nom: string;
  type: TypeOffre;
  prix: number;
  enfant: string;
  parent: string;
  prochaine: number;
  total: number;
}

const euros = (n: number) => `${n.toLocaleString("fr-FR")} €`;

const DETAIL: Record<TypeOffre, (p: Prestation) => string> = {
  unitaire: (p) => `${p.dureeMin} min, payée à la réservation`,
  parcours: (p) => `${p.nbSeances} séances de ${p.dureeMin} min, payées une par une`,
  pack: (p) =>
    `${p.nbSeances} séances de ${p.dureeMin} min, payées d'avance (${euros(Math.round((p.prix / p.nbSeances) * 100) / 100)} la séance)`,
};

export function Reservation({
  creneaux,
  prestations,
  formules,
}: {
  creneaux: Creneau[];
  prestations: Prestation[];
  formules: FormuleEnCours[];
}) {
  const [etat, action] = useActionState<Etat, FormData>(reserver, {});
  const [creneauId, setCreneauId] = useState("");
  const [offre, setOffre] = useState("");

  const creneau = creneaux.find((c) => c.id === creneauId);
  const prestation = prestations.find((p) => p.id === offre);
  const formule = formules.find((f) => f.id === offre);
  const aPayer = formule ? (formule.type === "pack" ? 0 : formule.prix) : (prestation?.prix ?? 0);

  if (!creneau) {
    const jours = [...new Set(creneaux.map((c) => c.jour))];
    return (
      <section>
        <h1 className="titre">Réserver une séance</h1>
        <p className="mt-1 text-doux">Choisissez un créneau libre dans les 3 prochaines semaines.</p>
        {etat.erreur && <div className="mt-4"><Message erreur={etat.erreur} /></div>}
        {jours.length === 0 && <p className="carte mt-4">Aucun créneau libre pour le moment.</p>}
        <ul className="mt-5 space-y-5">
          {jours.map((j) => (
            <li key={j}>
              <h2 className="sous-titre first-letter:uppercase">{jourLong(j)}</h2>
              <div className="mt-2 grid grid-cols-2 gap-3">
                {creneaux
                  .filter((c) => c.jour === j)
                  .map((c) => (
                    <button key={c.id} type="button" onClick={() => setCreneauId(c.id)} className="carte min-h-16 text-left hover:border-foret">
                      <span className="block text-lg font-extrabold text-foret">{heureFr(c.heure)}</span>
                      <span className="text-sm text-doux">{c.lieu}</span>
                    </button>
                  ))}
              </div>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="creneauId" value={creneau.id} />
      <div>
        <h1 className="titre">Votre réservation</h1>
        <div className="carte mt-3 flex items-center justify-between gap-3">
          <p>
            <span className="block font-bold first-letter:uppercase">{jourLong(creneau.jour)}, {heureFr(creneau.heure)}</span>
            <span className="text-sm text-doux">{creneau.lieu}</span>
          </p>
          <button type="button" onClick={() => setCreneauId("")} className="min-h-11 px-2 font-bold text-foret underline">
            Changer
          </button>
        </div>
      </div>

      <fieldset>
        <legend className="sous-titre">Choisissez une offre</legend>
        <div className="mt-2 space-y-3">
          {prestations.map((p) => (
            <label key={p.id} className="carte flex cursor-pointer items-start gap-3 has-checked:border-foret has-checked:bg-mousse">
              <input type="radio" name="offre" value={p.id} required checked={offre === p.id} onChange={() => setOffre(p.id)} className="mt-1 size-5 shrink-0 accent-foret" />
              <span className="flex-1">
                <span className="block font-bold">{p.nom}</span>
                <span className="text-sm text-doux">{DETAIL[p.type](p)}</span>
              </span>
              <span className="text-lg font-extrabold whitespace-nowrap">{euros(p.prix)}</span>
            </label>
          ))}
        </div>
        {formules.length > 0 && (
          <details className="mt-3" open={!!formule || undefined}>
            <summary className="flex min-h-11 items-center font-bold text-foret underline">
              J&apos;ai déjà un pack ou un parcours en cours
            </summary>
            <div className="mt-2 space-y-2">
              {formules.map((f) => (
                <label key={f.id} className="carte flex cursor-pointer items-center gap-3 has-checked:border-foret has-checked:bg-mousse">
                  <input type="radio" name="offre" value={f.id} checked={offre === f.id} onChange={() => setOffre(f.id)} className="size-5 shrink-0 accent-foret" />
                  <span>
                    <span className="block font-bold">{f.enfant} ({f.parent})</span>
                    <span className="text-sm text-doux">{f.nom}, prochaine séance : {f.prochaine}/{f.total}</span>
                  </span>
                </label>
              ))}
            </div>
          </details>
        )}
      </fieldset>

      {prestation && (
        <fieldset className="space-y-4">
          <legend className="sous-titre">Vos coordonnées</legend>
          <label className="block font-bold">
            Nom et prénom du parent
            <input name="parent" required maxLength={60} autoComplete="off" className="champ" />
          </label>
          <label className="block font-bold">
            Prénom de l&apos;enfant
            <input name="enfant" required maxLength={40} autoComplete="off" className="champ" />
          </label>
          <label className="block font-bold">
            E-mail
            <input name="email" type="email" required maxLength={80} autoComplete="off" className="champ" />
          </label>
          <label className="block font-bold">
            Adresse de facturation
            <input name="adresse" required maxLength={120} autoComplete="off" className="champ" />
          </label>
          <p className="text-sm text-doux">Démo : utilisez des informations inventées. Aucun e-mail n&apos;est envoyé.</p>
        </fieldset>
      )}

      <Message erreur={etat.erreur} />

      {offre && (
        <div className="space-y-3">
          {aPayer > 0 ? (
            <>
              <BoutonEnvoi name="paiement" value="maintenant">Payer {euros(aPayer)} (simulation)</BoutonEnvoi>
              <BoutonEnvoi name="paiement" value="plus-tard" contour>Réserver et payer plus tard</BoutonEnvoi>
            </>
          ) : (
            <BoutonEnvoi name="paiement" value="maintenant">Réserver avec mon pack</BoutonEnvoi>
          )}
        </div>
      )}
    </form>
  );
}
