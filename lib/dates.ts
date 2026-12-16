// Les dates sont manipulées comme du texte : "AAAA-MM-JJ" pour un jour,
// "AAAA-MM-JJTHH:MM" pour un instant, toujours à l'heure de Paris.
// Avantages : elles se comparent avec < et >, et le résultat est le même
// sur ton PC et sur un serveur réglé sur un autre fuseau horaire.

export function maintenant(): string {
  return new Date()
    .toLocaleString("sv-SE", { timeZone: "Europe/Paris" })
    .replace(" ", "T")
    .slice(0, 16);
}

export function aujourdhui(): string {
  return maintenant().slice(0, 10);
}

export function ajouterJours(jour: string, n: number): string {
  const d = new Date(`${jour}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** 0 = dimanche, 3 = mercredi, 6 = samedi */
export function jourSemaine(jour: string): number {
  return new Date(`${jour}T00:00:00Z`).getUTCDay();
}

/** Nombre d'heures entre deux instants (positif si b est après a). */
export function heuresEntre(a: string, b: string): number {
  return (Date.parse(`${b}:00Z`) - Date.parse(`${a}:00Z`)) / 3_600_000;
}

/** Lundi de la semaine du jour donné. */
export function lundi(jour: string): string {
  return ajouterJours(jour, -((jourSemaine(jour) + 6) % 7));
}

function formater(jour: string, options: Intl.DateTimeFormatOptions): string {
  return new Date(`${jour.slice(0, 10)}T00:00:00Z`).toLocaleDateString("fr-FR", {
    timeZone: "UTC",
    ...options,
  });
}

export const jourLong = (j: string) =>
  formater(j, { weekday: "long", day: "numeric", month: "long" });

export const jourCourt = (j: string) =>
  formater(j, { weekday: "short", day: "numeric", month: "short" });

export const dateFr = (j: string) =>
  formater(j, { day: "2-digit", month: "2-digit", year: "numeric" });

export const moisLong = (mois: string) =>
  formater(`${mois}-01`, { month: "long", year: "numeric" });

export const moisCourt = (mois: string) => formater(`${mois}-01`, { month: "short" });

export const heureFr = (h: string) => h.replace(/^0/, "").replace(":", " h ").replace(" h 00", " h");

export const instantFr = (i: string) => `${jourCourt(i)} à ${heureFr(i.slice(11))}`;
