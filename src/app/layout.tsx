import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "President Golf Members Club | Yamoussoukro",
  description: "Espace membre officiel, carte de score digitale, réservations, Hôtel Président (SONAPIE) et boutique Pro-Shop du President Golf Members Club.",
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <Script
          src="https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js"
          strategy="beforeInteractive"
        />
        <SiteHeader />
        {children}
        <footer className="footer">
          <div className="container row" style={{ flexWrap: "wrap" }}>
            <span>President Golf Members Club · Yamoussoukro · Côte d&apos;Ivoire</span>
            <Link href="/admin-login" style={{ color: "#c89f53", textDecoration: "none", fontWeight: 600 }}>
              Administration Club
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
