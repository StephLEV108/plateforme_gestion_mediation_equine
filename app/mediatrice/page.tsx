import Link from "next/link";
import { connection } from "next/server";
import { annuler, payer, terminer } from "@/app/actions";
import { BoutonEnvoi, Statut } from "@/components/elements";
import { ajouterJours, aujourdhui, dateFr, heureFr, jourLong, lundi } from "@/lib/dates";
import { base, rdvTries, type RdvComplet } from "@/lib/regles";

function CarteRdv({ r, ceJour, ficheFaite, facture }: { r: RdvComplet; ceJour: string; ficheFaite: boolean; facture?: string }) {
  const actif = r.statut === "a_confirmer" || r.statut === "confirme";
  const enAttente = r.statut === "attente_paiement";
  return (
    <li className="carte">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-lg font-extrabold">{heureFr(r.heure)}, {r.enfant}</p>
          <p className="text-sm text-doux">
            {r.parent}, {r.formule.nom}
            {r.formule.type !== "unitaire" && ` (${r.numeroSeance}/${r.formule.seancesPrevues})`}
          </p>
        </div>
        <Statut statut={r.statut} />
      </div>
      {r.annulationDue && <p className="mt-2 text-sm">Annulation tardive : la séance reste due.</p>}

      {r.statut === "realise" && (
        <Link href={`/mediatrice/fiches/${r.id}`} className="mt-2 inline-flex min-h-11 items-center font-bold text-foret underline">
          {ficheFaite ? "Voir la fiche de suivi" : "Remplir la fiche de suivi"}
        </Link>
      )}
      {facture && (
        <a href={`/api/factures/${facture}`} target="_blank" className="mt-2 mr-4 inline-flex min-h-11 items-center font-bold text-foret underline">
          Facture {facture}
        </a>
      )}

      {(actif || enAttente) && (
        <details className="mt-2">
          <summary className="flex min-h-11 items-center font-bold text-foret underline">Actions</summary>
          <div className="space-y-3 pt-2">
            {actif && r.jour <= ceJour && (
              <form action={terminer} className="grid grid-cols-2 gap-3">
                <input type="hidden" name="rdvId" value={r.id} />
                <BoutonEnvoi name="statut" value="realise">Séance réalisée</BoutonEnvoi>
                <BoutonEnvoi name="statut" value="absent" contour>Absent</BoutonEnvoi>
              </form>
            )}
            {enAttente && (
              <form action={payer} className="space-y-3">
                <input type="hidden" name="rdvId" value={r.id} />
                <label className="block font-bold">
                  Paiement reçu par
                  <select name="moyen" className="champ">
                    <option>Virement</option>
                    <option>Chèque</option>
                    <option>Espèces</option>
                  </select>
                </label>
                <BoutonEnvoi>Marquer comme payé</BoutonEnvoi>
              </form>
            )}
            <form action={annuler}>
              <input type="hidden" name="rdvId" value={r.id} />
              <BoutonEnvoi contour>Annuler ce rendez-vous</BoutonEnvoi>
            </form>
          </div>
        </details>
      )}
    </li>
  );
}

export default async function PageAgenda({ searchParams }: { searchParams: Promise<{ semaine?: string }> }) {
  await connection();
  const { semaine } = await searchParams;
  const ceJour = aujourdhui();
  const valide = semaine && /^\d{4}-\d{2}-\d{2}$/.test(semaine) && !Number.isNaN(Date.parse(semaine));
  const debut = lundi(valide ? semaine : ceJour);
  const fin = ajouterJours(debut, 6);
  const b = base();
  const tous = rdvTries(b);
  const duJour = tous.filter((r) => r.jour === ceJour);
  const deLaSemaine = tous.filter((r) => r.jour >= debut && r.jour <= fin);
  const jours = [...new Set(deLaSemaine.map((r) => r.jour))];
  const carte = (r: RdvComplet) => (
    <CarteRdv
      key={r.id}
      r={r}
      ceJour={ceJour}
      ficheFaite={b.fiches.some((f) => f.rdvId === r.id)}
      facture={b.factures.find((f) => f.rdvId === r.id)?.numero}
    />
  );

  return (
    <div className="space-y-8">
      <section>
        <h1 className="titre">Aujourd&apos;hui</h1>
        <p className="text-doux first-letter:uppercase">{jourLong(ceJour)}</p>
        {duJour.length ? <ul className="mt-3 space-y-3">{duJour.map(carte)}</ul> : <p className="carte mt-3">Aucun rendez-vous aujourd&apos;hui.</p>}
      </section>

      <section>
        <h2 className="titre">Semaine</h2>
        <div className="mt-2 flex items-center justify-between gap-2">
          <Link href={`/mediatrice?semaine=${ajouterJours(debut, -7)}`} scroll={false} className="flex min-h-11 items-center font-bold text-foret underline">
            Précédente
          </Link>
          <p className="text-center font-bold">{dateFr(debut).slice(0, 5)} au {dateFr(fin).slice(0, 5)}</p>
          <Link href={`/mediatrice?semaine=${ajouterJours(debut, 7)}`} scroll={false} className="flex min-h-11 items-center font-bold text-foret underline">
            Suivante
          </Link>
        </div>
        {jours.length === 0 && <p className="carte mt-3">Aucun rendez-vous cette semaine.</p>}
        {jours.map((j) => (
          <div key={j} className="mt-4">
            <h3 className="sous-titre first-letter:uppercase">{jourLong(j)}</h3>
            <ul className="mt-2 space-y-3">{deLaSemaine.filter((r) => r.jour === j).map(carte)}</ul>
          </div>
        ))}
      </section>
    </div>
  );
}
