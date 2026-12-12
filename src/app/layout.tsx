import type { Metadata } from "next";
import Image from "next/image";
import Script from "next/script";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "President Golf | Carte de score digitale",
  description: "Application digitale du President Golf de Yamoussoukro.",
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <head>
        <Script
          src="https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js"
          strategy="beforeInteractive"
        />
      </head>
      <body>
        <SiteHeader />
        {children}
        <footer className="footer">
          <div className="container footer-inner">
            <a
              href="https://sonapie.ci/"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-sonapie-link"
              aria-label="SONAPIE — Société Nationale de gestion du Patrimoine Immobilier de l'État"
            >
              <Image
                src="/images/logo-sonapie.png"
                alt="SONAPIE"
                width={150}
                height={44}
                className="footer-sonapie-img"
              />
            </a>
            <span>President Golf de Yamoussoukro · Application en version de test</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
