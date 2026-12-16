import { connection } from "next/server";
import { Reservation } from "@/components/reservation";
import { base, creneauxLibres, formulesEnCours } from "@/lib/regles";

export default async function PageParent() {
  await connection();
  const b = base();
  return (
    <main className="mx-auto max-w-lg px-4 py-6">
      <Reservation creneaux={creneauxLibres(b)} prestations={b.prestations} formules={formulesEnCours(b)} />
    </main>
  );
}
