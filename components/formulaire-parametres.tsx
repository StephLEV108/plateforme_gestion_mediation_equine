"use client";

import { startTransition, useActionState } from "react";
import { enregistrerParametres, type Etat } from "@/app/actions";
import { LIBELLE_OFFRE, type Parametres, type Prestation } from "@/lib/types";
import { Message } from "./elements";

function Champ({ label, aide, ...props }: { label: string; aide?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block font-bold">
      {label}
      <input required className="champ" {...props} />
      {aide && <span className="mt-1 block text-sm font-normal text-doux">{aide}</span>}
    </label>
  );
}

export function FormulaireParametres({ p, prestations }: { p: Parametres; prestations: Prestation[] }) {
  const [etat, action, enCours] = useActionState<Etat, FormData>(enregistrerParametres, {});
  return (
    <form
      // onSubmit plutôt que action : la saisie reste affichée si une valeur est refusée
      onSubmit={(e) => {
        e.preventDefault();
        const donnees = new FormData(e.currentTarget);
        startTransition(() => action(donnees));
      }}
      className="mt-5 space-y-6"
    >
      {prestations.map((x) => (
        <fieldset key={x.id} className="carte">
          <legend className="sous-titre float-left mb-2 w-full">{LIBELLE_OFFRE[x.type]}</legend>
          <div className="clear-both space-y-3">
            <Champ label="Nom affiché" name={`${x.id}-nom`} defaultValue={x.nom} maxLength={60} />
            <div className="grid grid-cols-2 gap-3">
              <Champ
                label={x.type === "pack" ? "Prix du pack (€)" : "Prix par séance (€)"}
                name={`${x.id}-prix`} type="number" min="1" max="10000" step="0.01" inputMode="decimal" defaultValue={x.prix}
              />
              <Champ label="Durée (min)" name={`${x.id}-duree`} type="number" min="15" max="240" defaultValue={x.dureeMin} />
            </div>
            {x.type !== "unitaire" && (
              <Champ label="Nombre de séances" name={`${x.id}-seances`} type="number" min="2" max="50" defaultValue={x.nbSeances} />
            )}
          </div>
        </fieldset>
      ))}

      <fieldset className="carte">
        <legend className="sous-titre float-left mb-2 w-full">Délais</legend>
        <div className="clear-both space-y-3">
          <Champ label="Demande de confirmation (jours avant)" name="joursConfirmation" type="number" min="1" max="14" defaultValue={p.joursConfirmation} />
          <Champ label="Relance sans réponse (jours avant)" name="joursRelance" type="number" min="1" max="13" defaultValue={p.joursRelance} />
          <Champ label="Heure du rappel, la veille" name="heureRappel" type="time" defaultValue={p.heureRappel} />
          <Champ label="Annulation gratuite (heures avant)" name="heuresAnnulation" type="number" min="0" max="168" defaultValue={p.heuresAnnulation} aide="Au-delà, la séance reste due." />
          <Champ label="Délai de paiement (heures)" name="heuresPaiement" type="number" min="1" max="168" defaultValue={p.heuresPaiement} aide="Sans paiement, le créneau redevient libre." />
        </div>
      </fieldset>

      <fieldset className="carte">
        <legend className="sous-titre float-left mb-2 w-full">Mention de TVA</legend>
        <div className="clear-both space-y-3">
          <Champ label="Mention actuelle" name="mentionTva" defaultValue={p.mentionTva} maxLength={150} />
          <Champ label="Nouvelle mention" name="mentionTvaSuivante" defaultValue={p.mentionTvaSuivante} maxLength={150} aide="Numéro d'article à confirmer sur impots.gouv.fr." />
          <Champ label="Appliquée à partir du" name="dateMentionSuivante" type="date" defaultValue={p.dateMentionSuivante} />
        </div>
      </fieldset>

      <Message erreur={etat.erreur} succes={etat.succes} />
      <button type="submit" disabled={enCours} className="btn btn-plein">Enregistrer</button>
    </form>
  );
}
