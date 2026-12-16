import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import { dateFr } from "./dates";
import type { Facture, Famille, Parametres } from "./types";

const VERT = rgb(0.18, 0.35, 0.25);
const ENCRE = rgb(0.16, 0.14, 0.11);
const GRIS = rgb(0.42, 0.39, 0.34);
const TRAIT = rgb(0.86, 0.83, 0.77);

const euros = (n: number) => `${n.toFixed(2).replace(".", ",")} €`;

// Les polices standard du PDF ne connaissent que les caractères d'Europe de l'Ouest
const propre = (s: string) => s.replace(/[^\x20-\x7E\xA0-\xFF€œŒ–—’…]/g, "?");

function couper(texte: string, police: PDFFont, taille: number, largeur: number): string[] {
  const lignes: string[] = [];
  let ligne = "";
  for (const mot of propre(texte).split(" ")) {
    const essai = ligne ? `${ligne} ${mot}` : mot;
    if (ligne && police.widthOfTextAtSize(essai, taille) > largeur) {
      lignes.push(ligne);
      ligne = mot;
    } else ligne = essai;
  }
  return [...lignes, ligne];
}

export async function genererFacturePdf(f: Facture, famille: Famille, p: Parametres): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`Facture ${f.numero}`);
  doc.setAuthor(p.nomCommercial);
  const page = doc.addPage([595, 842]); // A4
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const gras = await doc.embedFont(StandardFonts.HelveticaBold);

  const ecrire = (t: string, x: number, y: number, o: { taille?: number; police?: PDFFont; couleur?: typeof ENCRE } = {}) =>
    page.drawText(propre(t), { x, y, size: o.taille ?? 10, font: o.police ?? normal, color: o.couleur ?? ENCRE });
  const aDroite = (t: string, x: number, y: number, o: Parameters<typeof ecrire>[3] = {}) =>
    ecrire(t, x - (o.police ?? normal).widthOfTextAtSize(propre(t), o.taille ?? 10), y, o);
  const trait = (y: number) =>
    page.drawLine({ start: { x: 50, y }, end: { x: 545, y }, thickness: 1, color: TRAIT });

  // Vendeur et référence
  ecrire(p.nomCommercial, 50, 780, { taille: 18, police: gras, couleur: VERT });
  ecrire(p.nomLegal, 50, 760);
  ecrire(p.adresse, 50, 746);
  ecrire(`SIRET : ${p.siret}`, 50, 732);
  aDroite("FACTURE", 545, 780, { taille: 18, police: gras });
  aDroite(`N° ${f.numero}`, 545, 760, { police: gras });
  aDroite(`Émise le ${dateFr(f.date)}`, 545, 746);

  // Client et bénéficiaire
  trait(706);
  ecrire("Facturé à", 50, 686, { taille: 9, couleur: GRIS });
  ecrire(famille.parent, 50, 670, { police: gras });
  couper(famille.adresse, normal, 10, 260).slice(0, 3).forEach((l, i) => ecrire(l, 50, 656 - i * 14));
  ecrire("Bénéficiaire", 350, 686, { taille: 9, couleur: GRIS });
  ecrire(famille.enfant, 350, 670, { police: gras });
  if (f.dateSeance) ecrire(`Séance du ${dateFr(f.dateSeance)}`, 350, 656);

  // Lignes
  page.drawRectangle({ x: 50, y: 580, width: 495, height: 24, color: rgb(0.95, 0.93, 0.88) });
  ecrire("Désignation", 60, 588, { police: gras });
  aDroite("Qté", 370, 588, { police: gras });
  aDroite("Prix unitaire", 455, 588, { police: gras });
  aDroite("Total", 535, 588, { police: gras });
  const lignes = couper(f.designation, normal, 10, 270);
  lignes.forEach((l, i) => ecrire(l, 60, 560 - i * 14));
  aDroite(String(f.quantite), 370, 560);
  aDroite(euros(f.prixUnitaire), 455, 560);
  aDroite(euros(f.total), 535, 560);

  const bas = 560 - lignes.length * 14 - 6;
  trait(bas);
  ecrire("Total payé", 350, bas - 24, { police: gras, taille: 12 });
  aDroite(euros(f.total), 535, bas - 24, { police: gras, taille: 12 });
  ecrire(f.mentionTva, 50, bas - 24, { couleur: GRIS });

  ecrire(`Payée le ${dateFr(f.date)}. Moyen de paiement : ${f.moyenPaiement}.`, 50, bas - 60);
  ecrire(
    "Document de démonstration : entreprise, client et paiement fictifs.",
    50, 50, { taille: 8, couleur: GRIS },
  );
  return doc.save();
}
