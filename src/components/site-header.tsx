"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  BookOpen,
  Building2,
  ClipboardList,
  Compass,
  Flag,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";

export function SiteHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <Link href="/" className="brand" aria-label="President Golf Members Club accueil">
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
          <Link href="/round/new" className="nav-link nav-link-icon">
            <Flag size={15} strokeWidth={1.8} className="nav-gold-icon" />
            <span>Nouvelle partie</span>
          </Link>
          <Link href="/round" className="nav-link nav-link-icon">
            <ClipboardList size={15} strokeWidth={1.8} className="nav-gold-icon" />
            <span>Mes parties</span>
          </Link>
          <Link href="/course" className="nav-link nav-link-icon">
            <Compass size={15} strokeWidth={1.8} className="nav-gold-icon" />
            <span>Parcours 3D</span>
          </Link>
          <Link href="/services" className="nav-link nav-link-icon">
            <Building2 size={15} strokeWidth={1.8} className="nav-gold-icon" />
            <span>Hôtel &amp; Boutique</span>
          </Link>
          <Link href="/club" className="nav-link nav-link-member">
            <ShieldCheck size={15} strokeWidth={1.9} />
            <span>Espace Membre</span>
          </Link>
          <a
            href="/guide-utilisateur-president-golf.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link nav-link-icon"
            style={{ color: "#c89f53", fontWeight: 600 }}
          >
            <BookOpen size={15} strokeWidth={1.8} />
            <span>Guide PDF</span>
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
          {mobileMenuOpen ? <X size={20} strokeWidth={1.8} /> : <Menu size={20} strokeWidth={1.8} />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav className="mobile-nav-menu" aria-label="Navigation mobile">
          <Link
            href="/round/new"
            className="mobile-nav-link"
            onClick={() => setMobileMenuOpen(false)}
          >
            <Flag size={16} strokeWidth={1.8} className="nav-gold-icon" />
            <span>Nouvelle partie</span>
          </Link>
          <Link
            href="/round"
            className="mobile-nav-link"
            onClick={() => setMobileMenuOpen(false)}
          >
            <ClipboardList size={16} strokeWidth={1.8} className="nav-gold-icon" />
            <span>Mes parties</span>
          </Link>
          <Link
            href="/course"
            className="mobile-nav-link"
            onClick={() => setMobileMenuOpen(false)}
          >
            <Compass size={16} strokeWidth={1.8} className="nav-gold-icon" />
            <span>Parcours 3D</span>
          </Link>
          <Link
            href="/services"
            className="mobile-nav-link"
            onClick={() => setMobileMenuOpen(false)}
          >
            <Building2 size={16} strokeWidth={1.8} className="nav-gold-icon" />
            <span>Hôtel &amp; Boutique</span>
          </Link>
          <Link
            href="/club"
            className="mobile-nav-link mobile-nav-guide"
            onClick={() => setMobileMenuOpen(false)}
          >
            <ShieldCheck size={16} strokeWidth={1.9} />
            <span>Espace Membre</span>
          </Link>
          <a
            href="/guide-utilisateur-president-golf.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="mobile-nav-link"
            onClick={() => setMobileMenuOpen(false)}
          >
            <BookOpen size={16} strokeWidth={1.8} className="nav-gold-icon" />
            <span>Guide Utilisateur (PDF)</span>
          </a>
        </nav>
      )}
    </header>
  );
}
