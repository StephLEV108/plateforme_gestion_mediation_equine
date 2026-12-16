import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import { ChoixVue } from "@/components/navigation";
import "./globals.css";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Les Sabots Lumineux (démo)",
  description: "Démo fictive : réservation, facture et suivi pour une médiatrice équine.",
};

export const viewport: Viewport = { themeColor: "#2f5d43" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${nunito.variable} antialiased`}>
      <body className="font-sans">
        <header className="bg-foret text-white">
          <div className="mx-auto max-w-lg px-4 pt-3 pb-3">
            <p className="text-lg font-extrabold">Les Sabots Lumineux</p>
            <p className="text-sm">Démo : données, paiements et e-mails fictifs</p>
            <ChoixVue />
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
