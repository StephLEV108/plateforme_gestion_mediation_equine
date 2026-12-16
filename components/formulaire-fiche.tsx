"use client";

import { useActionState } from "react";
import { validerFiche, type Etat } from "@/app/actions";
import { CRITERES } from "@/lib/types";
import { BoutonEnvoi, Message } from "./elements";

export function FormulaireFiche({ rdvId }: { rdvId: string }) {
  const [etat, action] = useActionState<Etat, FormData>(validerFiche, {});
  return (
    <form action={action} className="mt-5 space-y-5">
      <input type="hidden" name="rdvId" value={rdvId} />
      <p className="text-sm text-doux">De 1 (à encourager) à 5 (très à l&apos;aise).</p>
      {CRITERES.map((c) => (
        <fieldset key={c}>
          <legend className="font-bold">{c}</legend>
          <div className="mt-2 grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <label
                key={n}
                className="flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-[#a2967f] bg-white text-lg font-bold has-checked:border-foret has-checked:bg-foret has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#b5652f]"
              >
                <input type="radio" name={c} value={n} required className="sr-only" />
                {n}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <label className="block font-bold">
        Observations
        <textarea name="observations" rows={4} maxLength={1000} className="champ" />
      </label>
      <p className="text-sm text-doux">Évaluation pédagogique : ne notez aucune donnée de santé. Une fiche validée n&apos;est plus modifiable.</p>
      <Message erreur={etat.erreur} />
      <BoutonEnvoi>Valider et envoyer au parent</BoutonEnvoi>
    </form>
  );
}
