import { AdminDashboard } from "@/components/admin-dashboard";
import { PageHeroBanner } from "@/components/page-hero-banner";

export default function AdminPage() {
  return (
    <div className="members-luxury-theme">
      <PageHeroBanner
        bgImage="/images/backoffice-banner.jpg"
        eyebrow="Back-Office · Administration"
        title="Maintenance Plateforme & Membres"
        description="Gestion des membres, commandes Pro-Shop, retraits, actualités du club et partenaires officiels."
      />

      <main className="container" style={{ marginTop: 24, position: "relative", zIndex: 2 }}>
        <AdminDashboard />
      </main>
    </div>
  );
}
