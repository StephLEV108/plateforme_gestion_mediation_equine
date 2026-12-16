import { genererFacturePdf } from "@/lib/facture-pdf";
import { base } from "@/lib/regles";

export async function GET(_req: Request, { params }: { params: Promise<{ numero: string }> }) {
  const { numero } = await params;
  const b = base();
  const facture = b.factures.find((f) => f.numero === numero);
  if (!facture) return new Response("Facture introuvable", { status: 404 });
  const famille = b.familles.find((f) => f.id === facture.familleId)!;
  const pdf = await genererFacturePdf(facture, famille, b.parametres);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="facture-${facture.numero}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
