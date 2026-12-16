import Link from "next/link";
import { connection } from "next/server";
import { confirmer } from "@/app/actions";
import { BoutonEnvoi } from "@/components/elements";
import { ajouterJours, aujourdhui, instantFr } from "@/lib/dates";
import { base, boiteEnvoi, type TypeEmail } from "@/lib/regles";

const LIBELLE: Record<TypeEmail, string> = {
  paiement: "Paiement",
  confirmation: "Confirmation",
  relance: "Relance",
  rappel: "Rappel",
  facture: "Facture",
  fiche: "Fiche de suivi",
};

export default async function PageEnvois({ searchParams }: { searchParams: Promise<{ filtre?: string }> }) {
  await connection();
  const envoyes = (await searchParams).filtre === "envoyes";
  const tous = boiteEnvoi(base(), ajouterJours(aujourdhui(), -14));
  const programmes = tous.filter((e) => !e.envoye);
  const partis = tous.filter((e) => e.envoye).reverse();
  const liste = envoyes ? partis : programmes;
  const onglet = (actif: boolean) =>
    `flex min-h-11 flex-1 items-center justify-center rounded-lg font-bold ${actif ? "bg-foret text-white" : "text-foret"}`;

  return (
    <div>
      <h1 className="titre">Boîte d&apos;envoi</h1>
      <p className="mt-1 text-doux">Les e-mails que la plateforme enverrait toute seule. Ici, rien ne part vraiment.</p>
      <nav aria-label="Filtrer les e-mails" className="mt-4 flex rounded-xl border border-trait bg-carte p-1">
        <Link href="/mediatrice/envois" className={onglet(!envoyes)} aria-current={!envoyes ? "true" : undefined}>
          Programmés ({programmes.length})
        </Link>
        <Link href="/mediatrice/envois?filtre=envoyes" className={onglet(envoyes)} aria-current={envoyes ? "true" : undefined}>
          Envoyés ({partis.length})
        </Link>
      </nav>
      {envoyes && <p className="mt-3 text-sm text-doux">Sur les 14 derniers jours.</p>}

      {liste.length === 0 && <p className="carte mt-4">Aucun e-mail.</p>}
      <ul className="mt-4 space-y-3">
        {liste.map((e) => (
          <li key={e.id} className="carte">
            <p className="text-sm text-doux">
              <strong className="text-encre">{LIBELLE[e.type]}</strong>, {envoyes ? "envoyé" : "prévu"} {instantFr(e.quand)}
            </p>
            <p className="mt-1 text-lg font-bold">{e.sujet}</p>
            <p>{e.texte}</p>
            <p className="mt-1 text-sm break-words text-doux">À {e.destinataire}, {e.email}</p>
            {e.lien && (
              <Link href={e.lien} prefetch={false} target={e.type === "facture" ? "_blank" : undefined} className="mt-1 inline-flex min-h-11 items-center font-bold text-foret underline">
                {e.type === "facture" ? "Ouvrir la facture" : "Voir la fiche"}
              </Link>
            )}
            {e.peutConfirmer && e.type === "confirmation" && (
              <form action={confirmer} className="mt-3">
                <input type="hidden" name="rdvId" value={e.rdvId} />
                <BoutonEnvoi>Simuler la confirmation du parent</BoutonEnvoi>
              </form>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
