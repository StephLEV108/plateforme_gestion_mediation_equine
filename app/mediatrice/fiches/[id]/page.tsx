import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { FormulaireFiche } from "@/components/formulaire-fiche";
import { instantFr, jourLong } from "@/lib/dates";
import { base, detailler } from "@/lib/regles";
import { CRITERES } from "@/lib/types";

export default async function PageFiche({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const b = base();
  const brut = b.rendezVous.find((r) => r.id === id);
  if (!brut || brut.statut !== "realise") notFound();
  const r = detailler(b, brut);
  const fiche = b.fiches.find((f) => f.rdvId === id);

  return (
    <div>
      <Link href="/mediatrice/fiches" className="inline-flex min-h-11 items-center font-bold text-foret underline">
        Toutes les fiches
      </Link>
      <h1 className="titre">Fiche de suivi de {r.enfant}</h1>
      <p className="mt-1 text-doux">
        Séance du {jourLong(r.jour)}
        {r.formule.type !== "unitaire" && `, ${r.numeroSeance}/${r.formule.seancesPrevues}`}
      </p>
      {fiche ? (
        <div className="carte mt-5 space-y-4">
          <p className="rounded-xl bg-mousse p-3 font-bold text-foret-fonce">
            Validée et envoyée au parent (simulation), {instantFr(fiche.valideeLe)}
          </p>
          <dl className="space-y-2">
            {CRITERES.map((c) => (
              <div key={c} className="flex justify-between gap-3">
                <dt>{c}</dt>
                <dd className="font-bold">{fiche.notes[c]} / 5</dd>
              </div>
            ))}
          </dl>
          {fiche.observations && (
            <div>
              <h2 className="sous-titre">Observations</h2>
              <p className="break-words whitespace-pre-line">{fiche.observations}</p>
            </div>
          )}
        </div>
      ) : (
        <FormulaireFiche rdvId={r.id} />
      )}
    </div>
  );
}
