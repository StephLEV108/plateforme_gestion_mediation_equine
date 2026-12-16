"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function ChoixVue() {
  const mediatrice = usePathname().startsWith("/mediatrice");
  const style = (actif: boolean) =>
    `flex min-h-11 flex-1 items-center justify-center rounded-lg font-bold ${
      actif ? "bg-carte text-foret" : "text-white"
    }`;
  return (
    <nav aria-label="Choix de la vue" className="mt-3 flex rounded-xl bg-foret-fonce p-1">
      <Link href="/" className={style(!mediatrice)} aria-current={!mediatrice ? "true" : undefined}>
        Vue parent
      </Link>
      <Link href="/mediatrice" className={style(mediatrice)} aria-current={mediatrice ? "true" : undefined}>
        Vue médiatrice
      </Link>
    </nav>
  );
}

const ONGLETS = [
  { href: "/mediatrice", nom: "Agenda", trace: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" },
  { href: "/mediatrice/envois", nom: "Envois", trace: "M3 6h18v13H3zM3 7l9 7 9-7" },
  { href: "/mediatrice/fiches", nom: "Fiches", trace: "M6 3h12v18H6zM9 8h6M9 12h6M9 16h3" },
  { href: "/mediatrice/tableau-de-bord", nom: "Bilan", trace: "M4 20h16M7 20v-7M12 20V5M17 20v-10" },
  { href: "/mediatrice/parametres", nom: "Réglages", trace: "M4 7h9M17 7h3M15 5v4M4 17h3M11 17h9M9 15v4" },
];

export function OngletsMediatrice() {
  const chemin = usePathname();
  return (
    <nav
      aria-label="Écrans de la médiatrice"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-trait bg-carte pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex max-w-lg">
        {ONGLETS.map((o) => {
          const actif = o.href === "/mediatrice" ? chemin === o.href : chemin.startsWith(o.href);
          return (
            <li key={o.href} className="flex-1">
              <Link
                href={o.href}
                aria-current={actif ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-bold ${
                  actif ? "bg-mousse text-foret" : "text-doux"
                }`}
              >
                <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={o.trace} />
                </svg>
                {o.nom}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
