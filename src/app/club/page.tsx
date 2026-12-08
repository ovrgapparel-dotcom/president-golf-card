import Link from "next/link";
import { Flag } from "lucide-react";
import { PageHeroBanner } from "@/components/page-hero-banner";
import { MembersClubPortal } from "@/components/members-club-portal";

export default function MembersClubPage() {
  return (
    <main className="main-content members-luxury-theme">
      <PageHeroBanner
        eyebrow="President Golf Members Club · Yamoussoukro"
        title="Espace"
        titleHighlight="Membre"
        description="Portail unifié des membres : profil & historique persistant, réservation de départs, tournois, Hôtel Président, boutique Pro-Shop et actualités du club."
        bgImage="/images/fairway-lake.jpg"
        badge="ACCÈS PRIVÉ MEMBRES"
      >
        <Link className="btn btn-gold btn-icon" href="/round/new">
          <Flag size={16} strokeWidth={2} />
          <span>Nouvelle partie</span>
        </Link>
      </PageHeroBanner>

      <div className="container" style={{ marginTop: -24, position: "relative", zIndex: 10 }}>
        <MembersClubPortal />
      </div>
    </main>
  );
}
