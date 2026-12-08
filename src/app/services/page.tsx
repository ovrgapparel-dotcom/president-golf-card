import Link from "next/link";
import { PageHeroBanner } from "@/components/page-hero-banner";
import { HotelBoutiqueHub } from "@/components/hotel-boutique-hub";

export default function ServicesPage() {
  return (
    <main className="main-content">
      <PageHeroBanner
        eyebrow="Hôtel Président (SONAPIE) & Pro-Shop"
        title="Hôtel &"
        titleHighlight="Boutique"
        description="Privilèges hôteliers 5 étoiles sous gestion SONAPIE, conciergerie membre et boutique officielle du President Golf Members Club."
        bgImage="/images/hotel-president.jpg"
        badge="PRIVILÈGES MEMBRES · SONAPIE"
      >
        <Link className="btn btn-gold" href="/club">
          👤 Espace Membre
        </Link>
        <a className="btn btn-outline-white" href="#visite-chambres">
          🏨 Visite 3D Chambres
        </a>
        <a className="btn btn-outline-white" href="#boutique">
          🛍️ Voir la Boutique
        </a>
      </PageHeroBanner>

      <div className="container" style={{ marginTop: -24, position: "relative", zIndex: 10 }}>
        <HotelBoutiqueHub />
      </div>
    </main>
  );
}
