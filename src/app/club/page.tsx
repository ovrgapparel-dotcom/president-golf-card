import Link from "next/link";
import { PageHeroBanner } from "@/components/page-hero-banner";
import { MembersClubPortal } from "@/components/members-club-portal";

export default function MembersClubPage() {
  return (
    <main className="main-content">
      <PageHeroBanner
        eyebrow="President Golf Members Club · Yamoussoukro"
        title="Espace"
        titleHighlight="Membres"
        description="Carte digitale de membre, index WHS, réservation de départs, classement officiel, tournois et actualités du Club House."
        bgImage="/images/clubhouse-aerial.jpg"
        badge="ACCÈS PRIVÉ MEMBRES"
      >
        <Link className="btn btn-gold" href="/round/new">
          ⛳ Nouvelle partie
        </Link>
        <Link className="btn btn-outline-white" href="/services">
          🏨 Hôtel &amp; Boutique
        </Link>
      </PageHeroBanner>

      <div className="container" style={{ marginTop: -24, position: "relative", zIndex: 10 }}>
        <MembersClubPortal />
      </div>
    </main>
  );
}
