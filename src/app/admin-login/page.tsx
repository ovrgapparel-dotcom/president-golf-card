import { PageHeroBanner } from "@/components/page-hero-banner";
import { AdminLoginGateway } from "@/components/admin-login-gateway";

export default function AdminLoginPage() {
  return (
    <div className="members-luxury-theme">
      <PageHeroBanner
        bgImage="/images/backoffice-banner.jpg"
        eyebrow="Passerelle Sécurisée · Back-Office"
        title="Portail d'Accès Administrateur"
        description="Connexion dédiée à l'équipe d'administration et demandes de création de compte avec validation sous 3 heures."
      />

      <main className="container" style={{ marginTop: 24, position: "relative", zIndex: 2 }}>
        <AdminLoginGateway />
      </main>
    </div>
  );
}
