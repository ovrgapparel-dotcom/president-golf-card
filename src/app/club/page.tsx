import Link from "next/link";
import { Building2, Flag } from "lucide-react";
import { PageHeroBanner } from "@/components/page-hero-banner";
import { MembersClubPortal } from "@/components/members-club-portal";

export default function MembersClubPage() {
  return (
    <main className="main-content">
      <PageHeroBanner
        eyebrow="President Golf Members Club · Yamoussoukro"
        title="Espace"
        titleHighlight="Membre"
        description="Portail d'accès réservé aux membres : carte digitale, index WHS, réservation de départs, classement officiel, tournois et actualités du Club House."
        bgImage="/images/clubhouse-aerial.jpg"
        badge="ACCÈS PRIVÉ MEMBRES"
      >
        <Link className="btn btn-gold btn-icon" href="/round/new">
          <Flag size={16} strokeWidth={2} />
          <span>Nouvelle partie</span>
        </Link>
        <Link className="btn btn-outline-white btn-icon" href="/services">
          <Building2 size={16} strokeWidth={2} />
          <span>Hôtel &amp; Boutique</span>
        </Link>
      </PageHeroBanner>

      <div className="container" style={{ marginTop: -24, position: "relative", zIndex: 10 }}>
        <MembersClubPortal />
      </div>
    </main>
  );
}
