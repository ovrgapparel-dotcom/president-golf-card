import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  Building2,
  ClipboardList,
  Compass,
  Flag,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { IntroSplash } from "@/components/intro-splash";
import { PageHeroBanner } from "@/components/page-hero-banner";
import { InteractiveCourseMap } from "@/components/interactive-course-map";

export default function HomePage() {
  return (
    <>
      {/* Intro Animation with Golf Crest */}
      <IntroSplash />

      <main className="main-content">
        {/* Luxury Hero Banner — Player-Focused Scorecard Entry */}
        <PageHeroBanner
          eyebrow="Golf. Hospitalité. Business. Lifestyle. · Fondé en 1979"
          title="President Golf"
          titleHighlight="Scorecard & Club"
          description="Votre compagnon digital sur le parcours 18 trous de Yamoussoukro : carte de score de précision, géolocalisation GPS, modélisation 3D, services Hôtel Président et Espace Membre."
          bgImage="/images/hero-tee-hotel.jpg"
          badge="PAR 72 · 6 015 MÈTRES"
        >
          <Link className="btn btn-gold btn-icon" href="/round/new">
            <Flag size={16} strokeWidth={2} />
            <span>Démarrer une partie</span>
          </Link>
          <a className="btn btn-outline-white btn-icon" href="#carte-parcours">
            <MapPin size={16} strokeWidth={2} />
            <span>Carte &amp; GPS</span>
          </a>
          <Link className="btn btn-outline-white btn-icon" href="/services">
            <Building2 size={16} strokeWidth={2} />
            <span>Hôtel &amp; Boutique</span>
          </Link>
          <Link className="btn btn-outline-white btn-icon" href="/club">
            <ShieldCheck size={16} strokeWidth={2} />
            <span>Espace Membre</span>
          </Link>
        </PageHeroBanner>

        <div className="container" style={{ marginTop: -32, position: "relative", zIndex: 10 }}>
          {/* Quick Tee Distances Bar */}
          <div className="luxury-stats-strip">
            <div className="strip-item">
              <span className="strip-label">Parcours officiel</span>
              <strong className="strip-val">18 Trous · PAR 72</strong>
            </div>
            <div className="strip-item">
              <span className="strip-label">Départs Blancs</span>
              <strong className="strip-val">6 015 m</strong>
            </div>
            <div className="strip-item">
              <span className="strip-label">Départs Jaunes</span>
              <strong className="strip-val">5 680 m</strong>
            </div>
            <div className="strip-item">
              <span className="strip-label">Départs Bleus</span>
              <strong className="strip-val">5 221 m</strong>
            </div>
            <div className="strip-item">
              <span className="strip-label">Départs Rouges</span>
              <strong className="strip-val">5 107 m</strong>
            </div>
          </div>

          {/* Luxury Player & Ecosystem Menu Dock */}
          <section className="ecosystem-menu-dock" aria-label="Menu principal du joueur">
            <Link href="/round/new" className="dock-card dock-card-primary">
              <div className="dock-icon-badge dock-icon-gold">
                <Flag size={20} strokeWidth={1.8} />
              </div>
              <div className="dock-text">
                <span className="dock-eyebrow">Scorecard 18 Trous</span>
                <strong className="dock-title">Nouvelle Partie</strong>
                <span className="dock-sub">Saisie directe &amp; calcul PAR</span>
              </div>
              <ArrowRight size={16} className="dock-arrow" />
            </Link>

            <Link href="/round" className="dock-card">
              <div className="dock-icon-badge">
                <ClipboardList size={20} strokeWidth={1.8} />
              </div>
              <div className="dock-text">
                <span className="dock-eyebrow">Historique</span>
                <strong className="dock-title">Mes Parties</strong>
                <span className="dock-sub">Reprendre ou consulter</span>
              </div>
              <ArrowRight size={16} className="dock-arrow" />
            </Link>

            <Link href="/services" className="dock-card">
              <div className="dock-icon-badge">
                <Building2 size={20} strokeWidth={1.8} />
              </div>
              <div className="dock-text">
                <span className="dock-eyebrow">Hospitalité 5 Étoiles</span>
                <strong className="dock-title">Hôtel &amp; Boutique</strong>
                <span className="dock-sub">Chambres, Suites &amp; Pro-Shop</span>
              </div>
              <ArrowRight size={16} className="dock-arrow" />
            </Link>

            <Link href="/club" className="dock-card dock-card-member">
              <div className="dock-icon-badge dock-icon-gold">
                <ShieldCheck size={20} strokeWidth={1.8} />
              </div>
              <div className="dock-text">
                <span className="dock-eyebrow">Portail Connexion</span>
                <strong className="dock-title">Espace Membre</strong>
                <span className="dock-sub">Profil, Départs &amp; Tournois</span>
              </div>
              <ArrowRight size={16} className="dock-arrow" />
            </Link>
          </section>

          {/* Section 1: The Featured Interactive Golf Course Map & GPS */}
          <section id="carte-parcours" style={{ marginTop: 40 }}>
            <div className="section-header-luxury">
              <span className="eyebrow-gold">Navigation &amp; Topographie</span>
              <h2 className="section-title-luxury">
                Carte du Parcours &amp; <span className="gold-gradient-text">Localisation GPS</span>
              </h2>
              <p className="section-desc-luxury">
                Visualisez la vue satellite officielle du domaine ou la maquette 3D immersive.
                Naviguez trou par trou, consultez les distances exactes et activez votre position en temps réel.
              </p>
            </div>

            <InteractiveCourseMap />
          </section>

          {/* Section 2: Club Heritage & Photo Showcase */}
          <section style={{ marginTop: 64 }}>
            <div className="section-header-luxury">
              <span className="eyebrow-gold">Patrimoine &amp; Cadre d&apos;Exception</span>
              <h2 className="section-title-luxury">
                Le Joyau de la Capitale <span className="gold-gradient-text">aux Mille Lacs</span>
              </h2>
            </div>

            <div className="gallery-showcase-grid">
              <div className="gallery-card">
                <div className="gallery-img-wrap">
                  <Image
                    src="/images/clubhouse-aerial.jpg"
                    alt="Vue aérienne du Club House et de la piscine du President Golf"
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="gallery-img"
                  />
                </div>
                <div className="gallery-caption">
                  <span className="gallery-tag">Architecture</span>
                  <h3>Le Club House &amp; Piscine</h3>
                  <p>Un ensemble iconique conçu pour l&apos;accueil des golfeurs et des compétitions internationales.</p>
                </div>
              </div>

              <div className="gallery-card">
                <div className="gallery-img-wrap">
                  <Image
                    src="/images/golf-lake-green.jpg"
                    alt="Golfeurs en voiturette sur le parcours du President Golf"
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="gallery-img"
                  />
                </div>
                <div className="gallery-caption">
                  <span className="gallery-tag">Trou Signature</span>
                  <h3>Le Trou n°12 &amp; Green en Île</h3>
                  <p>Un PAR 3 d&apos;anthologie cerclé par le lac naturel de Yamoussoukro avec dropping zone dédiée.</p>
                </div>
              </div>

              <div className="gallery-card">
                <div className="gallery-img-wrap">
                  <Image
                    src="/images/hotel-president.jpg"
                    alt="Hôtel Président de Yamoussoukro"
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="gallery-img"
                  />
                </div>
                <div className="gallery-caption">
                  <span className="gallery-tag">Hôtellerie 5 Étoiles</span>
                  <h3>L&apos;Hôtel Président</h3>
                  <p>Dominant le parcours avec sa tour emblématique et ses prestations haut de gamme sous gestion SONAPIE.</p>
                </div>
              </div>
            </div>
          </section>

          {/* Section 3: Luxury Features Grid */}
          <section style={{ marginTop: 54 }} className="grid-2">
            <div className="panel luxury-panel">
              <div className="luxury-icon-wrap">
                <Flag size={24} strokeWidth={1.75} className="luxury-svg-icon" />
              </div>
              <h3 style={{ fontSize: 20, marginTop: 12 }}>Carte de Score Digitale</h3>
              <p className="muted" style={{ marginTop: 8 }}>
                Saisie simple trou par trou adaptée aux gants de golf, calcul des totaux Aller / Retour,
                handicap et écart au PAR en direct.
              </p>
              <div style={{ marginTop: 16 }}>
                <Link className="btn btn-outline small" href="/round/new">
                  Créer une carte de score →
                </Link>
              </div>
            </div>

            <div className="panel luxury-panel">
              <div className="luxury-icon-wrap">
                <Compass size={24} strokeWidth={1.75} className="luxury-svg-icon" />
              </div>
              <h3 style={{ fontSize: 20, marginTop: 12 }}>Relief 3D Intégré</h3>
              <p className="muted" style={{ marginTop: 8 }}>
                Explorez le relief et le dénivelé des 18 trous directement dans l&apos;application, sans
                aucune redirection externe.
              </p>
              <div style={{ marginTop: 16 }}>
                <Link className="btn btn-outline small" href="/course">
                  Consulter la maquette 3D →
                </Link>
              </div>
            </div>

            <div className="panel luxury-panel">
              <div className="luxury-icon-wrap">
                <Award size={24} strokeWidth={1.75} className="luxury-svg-icon" />
              </div>
              <h3 style={{ fontSize: 20, marginTop: 12 }}>Portail Espace Membre</h3>
              <p className="muted" style={{ marginTop: 8 }}>
                Connexion sécurisée membre, carte digitale, suivi de votre index WHS, réservation de
                départs, classement, tournois et actualités du Club House.
              </p>
              <div style={{ marginTop: 16 }}>
                <Link className="btn btn-outline small" href="/club">
                  Accéder à l&apos;Espace Membre →
                </Link>
              </div>
            </div>

            <div className="panel luxury-panel">
              <div className="luxury-icon-wrap">
                <Sparkles size={24} strokeWidth={1.75} className="luxury-svg-icon" />
              </div>
              <h3 style={{ fontSize: 20, marginTop: 12 }}>Hôtel Président &amp; Boutique</h3>
              <p className="muted" style={{ marginTop: 8 }}>
                Visites immersives des chambres, privilèges hôteliers 5 étoiles, boutique Pro-Shop et
                activations partenaires.
              </p>
              <div style={{ marginTop: 16 }}>
                <Link className="btn btn-outline small" href="/services">
                  Découvrir Hôtel &amp; Boutique →
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
