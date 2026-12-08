"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

export function SiteHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <Link href="/" className="brand" aria-label="President Golf Yamoussoukro accueil">
          <div className="brand-logo-wrap">
            <Image
              src="/logo.png"
              alt="Blason President Golf Yamoussoukro"
              width={44}
              height={44}
              priority
              className="brand-logo-img"
            />
          </div>
          <div className="brand-text">
            <span className="brand-title">PRESIDENT GOLF</span>
            <span className="brand-subtitle">Members Club · Yamoussoukro</span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="header-nav" aria-label="Navigation principale">
          <Link href="/club" className="nav-link">Espace Membre</Link>
          <Link href="/services" className="nav-link">Hôtel &amp; Boutique</Link>
          <Link href="/round/new" className="nav-link">Nouvelle partie</Link>
          <Link href="/course" className="nav-link">Parcours 3D</Link>
          <Link href="/round" className="nav-link">Mes parties</Link>
          <a
            href="/guide-utilisateur-president-golf.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link"
            style={{ color: "#c89f53", fontWeight: 600 }}
          >
            📖 Guide PDF
          </a>
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={mobileMenuOpen}
        >
          <span>{mobileMenuOpen ? "✕" : "☰"}</span>
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav className="mobile-nav-menu" aria-label="Navigation mobile">
          <Link
            href="/club"
            className="mobile-nav-link"
            onClick={() => setMobileMenuOpen(false)}
          >
            🪪 Espace Membre
          </Link>
          <Link
            href="/services"
            className="mobile-nav-link"
            onClick={() => setMobileMenuOpen(false)}
          >
            🏨 Hôtel &amp; Boutique
          </Link>
          <Link
            href="/round/new"
            className="mobile-nav-link"
            onClick={() => setMobileMenuOpen(false)}
          >
            ⛳ Nouvelle partie
          </Link>
          <Link
            href="/course"
            className="mobile-nav-link"
            onClick={() => setMobileMenuOpen(false)}
          >
            🌐 Parcours 3D
          </Link>
          <Link
            href="/round"
            className="mobile-nav-link"
            onClick={() => setMobileMenuOpen(false)}
          >
            📋 Mes parties
          </Link>
          <a
            href="/guide-utilisateur-president-golf.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="mobile-nav-link mobile-nav-guide"
            onClick={() => setMobileMenuOpen(false)}
          >
            📖 Guide Utilisateur (PDF)
          </a>
        </nav>
      )}
    </header>
  );
}
