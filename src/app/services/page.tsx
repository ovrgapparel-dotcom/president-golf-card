import Link from "next/link";
import { Eye, ShieldCheck, ShoppingBag } from "lucide-react";
import { PageHeroBanner } from "@/components/page-hero-banner";
import { HotelBoutiqueHub } from "@/components/hotel-boutique-hub";

export default function ServicesPage() {
  return (
    <main className="main-content">
      <PageHeroBanner
        eyebrow="Hôtel Président & Pro-Shop"
        title="Hôtel &"
        titleHighlight="Boutique"
        description="Visite immersive des chambres, privilèges hôteliers 5 étoiles et boutique officielle du President Golf Members Club."
        bgImage="/images/hotel-president.jpg"
        badge="PRIVILÈGES MEMBRES · HÔTEL PRÉSIDENT"
      >
        <Link className="btn btn-gold btn-icon" href="/club">
          <ShieldCheck size={16} strokeWidth={2} />
          <span>Espace Membre</span>
        </Link>
        <a className="btn btn-outline-white btn-icon" href="#visite-chambres">
          <Eye size={16} strokeWidth={2} />
          <span>Visiter les Chambres</span>
        </a>
        <a className="btn btn-outline-white btn-icon" href="#boutique">
          <ShoppingBag size={16} strokeWidth={2} />
          <span>Voir la Boutique</span>
        </a>
      </PageHeroBanner>

      <div className="container" style={{ marginTop: -24, position: "relative", zIndex: 10 }}>
        <HotelBoutiqueHub />
      </div>
    </main>
  );
}
