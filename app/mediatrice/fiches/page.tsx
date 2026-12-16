import Link from "next/link";
import { connection } from "next/server";
import { jourCourt } from "@/lib/dates";
import { base, rdvTries } from "@/lib/regles";

export default async function PageFiches() {
  await connection();
  const b = base();
  const faites = new Set(b.fiches.map((f) => f.rdvId));
  const realises = rdvTries(b).filter((r) => r.statut === "realise").reverse();
  const groupes = [
    { titre: "À remplir", vide: "Toutes les fiches sont à jour.", liste: realises.filter((r) => !faites.has(r.id)) },
    { titre: "Dernières fiches envoyées", vide: "Aucune fiche.", liste: realises.filter((r) => faites.has(r.id)).slice(0, 10) },
  ];
  return (
    <div>
      <h1 className="titre">Fiches de suivi</h1>
      <p className="mt-1 text-doux">Une fiche par séance réalisée, envoyée au parent dès sa validation.</p>
      {groupes.map((g) => (
        <section key={g.titre} className="mt-6">
          <h2 className="sous-titre">{g.titre}</h2>
          {g.liste.length === 0 && <p className="carte mt-2">{g.vide}</p>}
          <ul className="mt-2 space-y-3">
            {g.liste.map((r) => (
              <li key={r.id}>
                <Link href={`/mediatrice/fiches/${r.id}`} className="carte flex min-h-16 items-center justify-between gap-3 hover:border-foret">
                  <span>
                    <span className="block text-lg font-bold">{r.enfant}</span>
                    <span className="text-sm text-doux">Séance du {jourCourt(r.jour)}</span>
                  </span>
                  <span className="font-bold text-foret underline">{faites.has(r.id) ? "Voir" : "Remplir"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
