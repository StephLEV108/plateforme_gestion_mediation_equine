import Link from "next/link";
import { connection } from "next/server";
import { ajouterJours, aujourdhui, moisCourt, moisLong } from "@/lib/dates";
import { base, indicateurs, packsEnCours, repartitionOffres } from "@/lib/regles";
import { LIBELLE_OFFRE } from "@/lib/types";

const euros = (n: number) => `${n.toLocaleString("fr-FR")} €`;
const pourcent = (n: number | null) => (n === null ? "Aucune donnée" : `${Math.round(n * 100)} %`);

function sixMois(ceJour: string): string[] {
  const liste: string[] = [];
  let j = `${ceJour.slice(0, 7)}-01`;
  for (let i = 0; i < 6; i++) {
    liste.unshift(j.slice(0, 7));
    j = `${ajouterJours(j, -1).slice(0, 7)}-01`;
  }
  return liste;
}

export default async function PageTableauDeBord({ searchParams }: { searchParams: Promise<{ mois?: string }> }) {
  await connection();
  const b = base();
  const moisListe = sixMois(aujourdhui());
  const courant = moisListe[5];
  const demande = (await searchParams).mois;
  const mois = demande && moisListe.includes(demande) ? demande : courant;

  const k = indicateurs(b, mois);
  const parMois = moisListe.map((m) => ({ m, ca: indicateurs(b, m).ca }));
  const max = Math.max(...parMois.map((x) => x.ca), 1);
  const offres = repartitionOffres(b, moisListe[0]);
  const packs = packsEnCours(b);
  const restantes = packs.reduce((s, p) => s + p.restantes, 0);

  const tuiles = [
    { nom: "Remplissage", valeur: pourcent(k.remplissage), detail: `${k.reserves} créneaux réservés sur ${k.creneauxOuverts}`, cible: "Cible : 75 % ou plus" },
    { nom: "No-show", valeur: pourcent(k.noShow), detail: `${k.absents} absence${k.absents > 1 ? "s" : ""} sur ${k.realises + k.absents} séances`, cible: "Cible : moins de 5 %" },
  ];

  return (
    <div className="space-y-8">
      <section>
        <h1 className="titre">Tableau de bord</h1>
        <p className="mt-1 text-doux">Touchez un mois pour voir ses chiffres. Données fictives.</p>

        <div className="carte mt-4">
          <p className="font-bold first-letter:uppercase">
            Chiffre d&apos;affaires, {moisLong(mois)}{mois === courant && " (en cours)"}
          </p>
          <p className="text-4xl font-extrabold">{euros(k.ca)}</p>
          <div className="mt-5 grid grid-cols-6 gap-1">
            {parMois.map(({ m, ca }) => {
              const actif = m === mois;
              return (
                <Link
                  key={m}
                  href={`/mediatrice/tableau-de-bord?mois=${m}`}
                  scroll={false}
                  aria-current={actif ? "true" : undefined}
                  aria-label={`${moisLong(m)} : ${euros(ca)}`}
                  title={`${moisLong(m)} : ${euros(ca)}`}
                  className="group flex flex-col items-center rounded-lg pb-1 hover:bg-sable"
                >
                  <span className="flex h-36 w-full flex-col items-center justify-end border-b border-[#a2967f]">
                    <span className="text-xs">{ca.toLocaleString("fr-FR")}</span>
                    <span
                      className={`mt-1 w-6 rounded-t ${actif ? "bg-foret" : "bg-[#9dbba5] group-hover:bg-[#7fa58a]"}`}
                      style={{ height: `${Math.round((ca / max) * 110)}px` }}
                    />
                  </span>
                  <span className={`flex min-h-8 items-center text-sm ${actif ? "font-extrabold underline" : ""}`}>{moisCourt(m)}</span>
                </Link>
              );
            })}
          </div>
          <p className="mt-2 text-sm text-doux">Factures payées par mois, en euros</p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          {tuiles.map((t) => (
            <div key={t.nom} className="carte">
              <p className="font-bold">{t.nom}</p>
              <p className="text-3xl font-extrabold">{t.valeur}</p>
              <p className="mt-1 text-sm">{t.detail}</p>
              <p className="text-sm text-doux">{t.cible}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="sous-titre">Répartition des offres sur 6 mois</h2>
        <ul className="carte mt-2 space-y-4">
          {offres.map((o) => (
            <li key={o.type}>
              <div className="flex justify-between gap-3">
                <span className="font-bold">{LIBELLE_OFFRE[o.type]}</span>
                <span className="font-bold">{euros(o.ca)}</span>
              </div>
              <div className="mt-1 h-3 rounded bg-sable">
                <div className="h-3 rounded bg-foret" style={{ width: `${o.part * 100}%` }} />
              </div>
              <p className="mt-1 text-sm text-doux">
                {pourcent(o.part)} du chiffre d&apos;affaires, {o.ventes} vente{o.ventes > 1 ? "s" : ""}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="sous-titre">Séances restantes dans les packs : {restantes}</h2>
        <ul className="carte mt-2 divide-y divide-trait">
          {packs.length === 0 && <li>Aucun pack en cours.</li>}
          {packs.map((p) => (
            <li key={p.id} className="flex justify-between gap-3 py-2">
              <span>{p.enfant}</span>
              <span><strong>{p.restantes}</strong> sur {p.total}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
