import { AdminDashboard } from "@/components/admin-dashboard";

export default function AdminPage() {
  return (
    <div className="members-luxury-theme">
      <section className="page-hero" style={{ backgroundImage: "url('/images/clubhouse-aerial.jpg')" }}>
        <div className="page-hero-overlay" />
        <div className="container page-hero-content">
          <div className="page-hero-eyebrow">Back-Office · Administration</div>
          <h1 className="page-hero-title">Maintenance Plateforme &amp; Membres</h1>
          <p className="page-hero-sub">
            Gestion des membres, commandes Pro-Shop, retraits, actualités du club et partenaires
            officiels.
          </p>
        </div>
      </section>

      <main className="container" style={{ marginTop: 24 }}>
        <AdminDashboard />
      </main>
    </div>
  );
}
