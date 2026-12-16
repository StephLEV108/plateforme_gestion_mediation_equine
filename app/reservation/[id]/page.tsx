import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { payer } from "@/app/actions";
import { BoutonEnvoi, Statut } from "@/components/elements";
import { heureFr, instantFr, jourLong } from "@/lib/dates";
import { base, boiteEnvoi, detailler } from "@/lib/regles";

export default async function PageReservation({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const b = base();
  const brut = b.rendezVous.find((r) => r.id === id);
  if (!brut) notFound();
  const r = detailler(b, brut);
  const facture = b.factures.find((f) => f.rdvId === r.id);
  const enAttente = r.statut === "attente_paiement";
  const prochains = boiteEnvoi(b, r.creeLe.slice(0, 10)).filter(
    (e) => e.rdvId === r.id && (e.type === "confirmation" || e.type === "rappel"),
  );

  return (
    <main className="mx-auto max-w-lg space-y-5 px-4 py-6">
      <h1 className="titre">
        {r.statut === "annule" ? "Réservation annulée" : enAttente ? "Créneau réservé, en attente de paiement" : "C'est réservé !"}
      </h1>

      <div className="carte space-y-2">
        <p className="text-lg font-bold first-letter:uppercase">{jourLong(r.jour)}, {heureFr(r.heure)}</p>
        <p>{r.enfant}, {r.lieu}</p>
        <p>
          {r.formule.nom}
          {r.formule.type !== "unitaire" && <strong> : séance {r.numeroSeance}/{r.formule.seancesPrevues}</strong>}
        </p>
        <Statut statut={r.statut} />
      </div>

      {enAttente && (
        <form action={payer} className="space-y-3">
          <p>Sans paiement sous {b.parametres.heuresPaiement} h, le créneau redevient libre.</p>
          <input type="hidden" name="rdvId" value={r.id} />
          <input type="hidden" name="moyen" value="Carte (simulation)" />
          <BoutonEnvoi>Payer {r.formule.prix.toLocaleString("fr-FR")} € (simulation)</BoutonEnvoi>
        </form>
      )}

      {facture && (
        <a href={`/api/factures/${facture.numero}`} target="_blank" className="btn btn-plein">
          Ouvrir la facture {facture.numero} (PDF)
        </a>
      )}

      {prochains.length > 0 && (
        <section>
          <h2 className="sous-titre">Et ensuite ?</h2>
          <ul className="mt-2 space-y-2">
            {prochains.map((e) => (
              <li key={e.id} className="carte">
                <span className="block font-bold">
                  {e.type === "confirmation" ? "Demande de confirmation" : "Rappel de la séance"}
                </span>
                <span className="text-doux">Par e-mail (simulé), {instantFr(e.quand)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Link href="/" className="btn btn-contour">Réserver une autre séance</Link>
    </main>
  );
}
