import Link from "next/link";
import Image from "next/image";
import { ClipboardList, Compass, Flag } from "lucide-react";
import { IntroSplash } from "@/components/intro-splash";
import { PageHeroBanner } from "@/components/page-hero-banner";
import { InteractiveCourseMap } from "@/components/interactive-course-map";
import { MembersRankingBoard } from "@/components/members-ranking-board";

export default function HomePage() {
  return (
    <>
      {/* Intro Animation with Golf Crest */}
      <IntroSplash />

      <main className="main-content">
        {/* Luxury Hero Banner — Default App User Functions */}
        <PageHeroBanner
          eyebrow="Golf. Hospitalité. Business. Lifestyle. · Fondé en 1979"
          title="President Golf"
          titleHighlight="Scorecard & Club"
          description="Utilisez la carte de score digitale et le guidage GPS/3D librement en tant que visiteur, ou connectez-vous à l'Espace Membre pour accéder à votre historique persistant, vos départs, tournois et services Hôtel & Boutique."
          bgImage="/images/hero-clubhouse-course.jpg"
          badge="PAR 72 · 6 015 MÈTRES"
        >
          <Link className="btn btn-gold btn-icon" href="/round/new">
            <Flag size={16} strokeWidth={2} />
            <span>Nouvelles parties</span>
          </Link>
          <Link className="btn btn-outline-white btn-icon" href="/round">
            <ClipboardList size={16} strokeWidth={2} />
            <span>Parties du jour</span>
          </Link>
          <Link className="btn btn-outline-white btn-icon" href="/course">
            <Compass size={16} strokeWidth={2} />
            <span>Parcours</span>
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

          {/* Section 1B: Members Ranking Board */}
          <section id="classement-membres" style={{ marginTop: 52 }}>
            <MembersRankingBoard />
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
        </div>
      </main>
    </>
  );
}
