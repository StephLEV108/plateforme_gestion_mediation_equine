import { connection } from "next/server";
import { reinitialiserDemo } from "@/app/actions";
import { BoutonEnvoi } from "@/components/elements";
import { FormulaireParametres } from "@/components/formulaire-parametres";
import { base } from "@/lib/regles";

export default async function PageParametres() {
  await connection();
  const b = base();
  return (
    <div>
      <h1 className="titre">Réglages</h1>
      <p className="mt-1 text-doux">Un nouveau prix s&apos;applique aux prochaines ventes, jamais aux factures déjà émises.</p>
      <FormulaireParametres p={b.parametres} prestations={b.prestations} />
      <section className="mt-10">
        <h2 className="sous-titre">Remettre la démo à zéro</h2>
        <p className="mt-1 mb-3 text-doux">Efface vos essais et recharge les données fictives de départ.</p>
        <form action={reinitialiserDemo}>
          <BoutonEnvoi contour>Réinitialiser la démo</BoutonEnvoi>
        </form>
      </section>
    </div>
  );
}
