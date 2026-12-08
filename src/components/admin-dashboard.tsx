"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Building2,
  CalendarClock,
  CheckCircle2,
  FileText,
  KeyRound,
  LogOut,
  Newspaper,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Users,
} from "lucide-react";
import {
  DEFAULT_MEMBER_PROFILE,
  formatFcfa,
  loadAdminRegistry,
  loadAllBookingsForAdmin,
  loadAllHotelRequestsForAdmin,
  loadAllOrdersForAdmin,
  saveAdminRegistry,
  updateOrderPickupStatusInStorage,
  type AdminMemberRecord,
  type AdminRegistry,
  type AdminScopedOrder,
  type BoutiqueProduct,
  type ClubNewsItem,
  type HotelBookingRequest,
  type MemberProfile,
  type OrderPickupInfo,
  type PartnerDemoItem,
  type TeeTimeBooking,
} from "@/lib/members-club";
import { openBrandedInvoicePdf } from "@/lib/invoice-pdf";

type AdminTab = "members" | "orders" | "catalog" | "bookings" | "content";

type PlatformHealth = {
  ok: boolean;
  platform: string;
  environment: string;
  storageMode: string;
  databaseConfigured: boolean;
  courseHoles: number;
  serverTime: string;
};

const ADMIN_PASSCODE = "PGMC-ADMIN-2026";
const ADMIN_SESSION_KEY = "pgmc_admin_unlocked_v1";

export function AdminDashboard() {
  const [unlocked, setUnlocked] = useState(true);
  const [passInput, setPassInput] = useState(ADMIN_PASSCODE);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("members");

  const [registry, setRegistry] = useState<AdminRegistry | null>(null);
  const [orders, setOrders] = useState<AdminScopedOrder[]>([]);
  const [bookings, setBookings] = useState<{ storageKey: string; booking: TeeTimeBooking }[]>([]);
  const [hotelRequests, setHotelRequests] = useState<
    { storageKey: string; request: HotelBookingRequest }[]
  >([]);
  const [health, setHealth] = useState<PlatformHealth | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Member filter + new member form
  const [memberSearch, setMemberSearch] = useState("");
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [newMemberTier, setNewMemberTier] =
    useState<MemberProfile["tier"]>("Membre Privilège");
  const [newMemberHcp, setNewMemberHcp] = useState(14.0);

  // New club news form
  const [newsTag, setNewsTag] = useState("Vie du Club");
  const [newsDate, setNewsDate] = useState("Décembre 2026");
  const [newsTitle, setNewsTitle] = useState("");
  const [newsSummary, setNewsSummary] = useState("");
  const [newsThumbnail, setNewsThumbnail] = useState("/images/hotel-president.jpg");
  const [newsVideoUrl, setNewsVideoUrl] = useState("");

  // New shop/partner product form
  const [prodSection, setProdSection] = useState<"boutique" | "partner">("boutique");
  const [prodCategory, setProdCategory] = useState<string>("Textile");
  const [prodName, setProdName] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodPrice, setProdPrice] = useState(25000);
  const [prodBadge, setProdBadge] = useState("");
  const [prodImage, setProdImage] = useState("/images/products/polo-blason-or.jpg");

  function refreshAllData() {
    setRegistry(loadAdminRegistry());
    setOrders(loadAllOrdersForAdmin());
    setBookings(loadAllBookingsForAdmin());
    setHotelRequests(loadAllHotelRequestsForAdmin());
    fetch("/api/admin/overview")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setHealth(data as PlatformHealth);
      })
      .catch(() => {
        // ignore offline
      });
  }

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (window.sessionStorage.getItem(ADMIN_SESSION_KEY) === "1") {
        setUnlocked(true);
      }
    }
    refreshAllData();
  }, []);

  function flashBanner(msg: string) {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(null), 4000);
  }

  function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    if (passInput.trim().toUpperCase() === ADMIN_PASSCODE) {
      setAuthError(null);
      setUnlocked(true);
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
      }
      refreshAllData();
    } else {
      setAuthError("Code administrateur invalide. Utilisez PGMC-ADMIN-2026.");
    }
  }

  function handleQuickDemoAdmin() {
    setAuthError(null);
    setUnlocked(true);
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
    }
    refreshAllData();
  }

  function handleLockAdmin() {
    setUnlocked(false);
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }
  }

  function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    if (!registry || !newMemberName.trim() || !newMemberEmail.trim()) return;
    const nextNum = 100 + registry.members.length + 1;
    const newRecord: AdminMemberRecord = {
      id: `PGMC-2026-${nextNum}`,
      fullName: newMemberName.trim(),
      email: newMemberEmail.trim(),
      handicapIndex: Number(newMemberHcp) || 18.0,
      tier: newMemberTier,
      homeTee: "Jaunes",
      status: "Actif",
      memberSince: "2026",
      validThru: "12/2027",
    };
    const updated: AdminRegistry = {
      ...registry,
      members: [newRecord, ...registry.members],
    };
    setRegistry(updated);
    saveAdminRegistry(updated);
    setNewMemberName("");
    setNewMemberEmail("");
    flashBanner(`Membre ${newRecord.fullName} (${newRecord.id}) ajouté.`);
  }

  function handleUpdateMember(
    id: string,
    patch: Partial<Pick<AdminMemberRecord, "status" | "tier" | "handicapIndex">>
  ) {
    if (!registry) return;
    const updated: AdminRegistry = {
      ...registry,
      members: registry.members.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    };
    setRegistry(updated);
    saveAdminRegistry(updated);
    flashBanner(`Fiche membre ${id} mise à jour.`);
  }

  function handleOrderStatusChange(
    storageKey: string,
    orderId: string,
    status: OrderPickupInfo["status"]
  ) {
    updateOrderPickupStatusInStorage(storageKey, orderId, status);
    setOrders(loadAllOrdersForAdmin());
    flashBanner(`Statut de retrait mis à jour : ${status}.`);
  }

  function handleAddNews(e: React.FormEvent) {
    e.preventDefault();
    if (!registry || !newsTitle.trim() || !newsSummary.trim()) return;
    const item: ClubNewsItem = {
      id: `news-${Date.now()}`,
      tag: newsTag.trim() || "Club House",
      date: newsDate.trim() || "Décembre 2026",
      title: newsTitle.trim(),
      summary: newsSummary.trim(),
      thumbnail: newsThumbnail,
      videoLabel: newsVideoUrl.trim() ? "Voir le reportage vidéo" : undefined,
      videoEmbedUrl: newsVideoUrl.trim() || undefined,
    };
    const updated: AdminRegistry = {
      ...registry,
      news: [item, ...registry.news],
    };
    setRegistry(updated);
    saveAdminRegistry(updated);
    setNewsTitle("");
    setNewsSummary("");
    setNewsVideoUrl("");
    flashBanner("Actualité publiée dans le flux membre.");
  }

  function handleDeleteNews(id: string) {
    if (!registry) return;
    const updated: AdminRegistry = {
      ...registry,
      news: registry.news.filter((n) => n.id !== id),
    };
    setRegistry(updated);
    saveAdminRegistry(updated);
    flashBanner("Actualité supprimée.");
  }

  function handleUpdatePartner(
    id: string,
    patch: { redirectUrl?: string; active?: boolean }
  ) {
    if (!registry) return;
    const updated: AdminRegistry = {
      ...registry,
      partners: registry.partners.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    };
    setRegistry(updated);
    saveAdminRegistry(updated);
    flashBanner("Partenaire mis à jour.");
  }

  function handleAddCatalogProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!registry || !prodName.trim()) return;
    if (prodSection === "boutique") {
      const cat: BoutiqueProduct["category"] =
        prodCategory === "Équipement" || prodCategory === "Accessoires"
          ? prodCategory
          : "Textile";
      const item: BoutiqueProduct = {
        id: `prod-${Date.now()}`,
        category: cat,
        name: prodName.trim(),
        description: prodDesc.trim() || "Article officiel President Golf Members Club.",
        priceFcfa: Math.max(0, Number(prodPrice) || 0),
        badge: prodBadge.trim() || undefined,
        image: prodImage,
        active: true,
      };
      const updated: AdminRegistry = {
        ...registry,
        boutiqueProducts: [item, ...registry.boutiqueProducts],
      };
      setRegistry(updated);
      saveAdminRegistry(updated);
      flashBanner(`Produit Pro-Shop "${item.name}" ajouté.`);
    } else {
      const item: PartnerDemoItem = {
        id: `pprod-${Date.now()}`,
        category: prodCategory.trim() || "Partenaire Club",
        title: prodName.trim(),
        activation: prodDesc.trim() || "Offre exclusive membres au Club House.",
        icon: "★",
        image: prodImage,
        priceFcfa: Math.max(0, Number(prodPrice) || 0),
        badge: prodBadge.trim() || undefined,
        active: true,
      };
      const updated: AdminRegistry = {
        ...registry,
        partnerProducts: [item, ...registry.partnerProducts],
      };
      setRegistry(updated);
      saveAdminRegistry(updated);
      flashBanner(`Produit Partenaire "${item.title}" ajouté.`);
    }
    setProdName("");
    setProdDesc("");
    setProdBadge("");
  }

  function handleUpdateBoutiqueProduct(
    id: string,
    patch: Partial<Pick<BoutiqueProduct, "priceFcfa" | "badge" | "active">>
  ) {
    if (!registry) return;
    const updated: AdminRegistry = {
      ...registry,
      boutiqueProducts: registry.boutiqueProducts.map((p) =>
        p.id === id ? { ...p, ...patch } : p
      ),
    };
    setRegistry(updated);
    saveAdminRegistry(updated);
    flashBanner("Produit Pro-Shop mis à jour.");
  }

  function handleDeleteBoutiqueProduct(id: string) {
    if (!registry) return;
    const updated: AdminRegistry = {
      ...registry,
      boutiqueProducts: registry.boutiqueProducts.filter((p) => p.id !== id),
    };
    setRegistry(updated);
    saveAdminRegistry(updated);
    flashBanner("Produit Pro-Shop supprimé.");
  }

  function handleUpdatePartnerProduct(
    id: string,
    patch: Partial<Pick<PartnerDemoItem, "priceFcfa" | "badge" | "active">>
  ) {
    if (!registry) return;
    const updated: AdminRegistry = {
      ...registry,
      partnerProducts: registry.partnerProducts.map((p) =>
        p.id === id ? { ...p, ...patch } : p
      ),
    };
    setRegistry(updated);
    saveAdminRegistry(updated);
    flashBanner("Produit partenaire mis à jour.");
  }

  function handleDeletePartnerProduct(id: string) {
    if (!registry) return;
    const updated: AdminRegistry = {
      ...registry,
      partnerProducts: registry.partnerProducts.filter((p) => p.id !== id),
    };
    setRegistry(updated);
    saveAdminRegistry(updated);
    flashBanner("Produit partenaire supprimé.");
  }

  if (!unlocked) {
    return (
      <div className="grid-2" style={{ alignItems: "stretch", gap: 24 }}>
        <form onSubmit={handleAdminLogin} className="panel stack" style={{ gap: 16 }}>
          <div className="row">
            <span className="gallery-tag">Back-Office Club &amp; Plateforme</span>
            <ShieldAlert size={20} className="luxury-svg-icon" />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: 24 }}>Console d&apos;Administration</h2>
            <p className="muted small" style={{ margin: "6px 0 0", lineHeight: 1.5 }}>
              Maintenance des membres, suivi des commandes &amp; retraits Pro-Shop, gestion des
              actualités et supervision des partenaires officiels.
            </p>
          </div>
          {authError && <div className="notice">{authError}</div>}
          <div className="field" style={{ margin: 0 }}>
            <label htmlFor="admin-passcode">Code d&apos;accès Administrateur</label>
            <input
              id="admin-passcode"
              type="text"
              placeholder="PGMC-ADMIN-2026"
              value={passInput}
              onChange={(e) => setPassInput(e.target.value)}
            />
          </div>
          <div className="stack" style={{ gap: 10 }}>
            <button type="submit" className="btn btn-gold btn-icon" style={{ justifyContent: "center" }}>
              <ShieldCheck size={16} />
              <span>Déverrouiller l&apos;Administration</span>
            </button>
            <button
              type="button"
              className="btn btn-outline btn-icon"
              style={{ justifyContent: "center" }}
              onClick={handleQuickDemoAdmin}
            >
              <KeyRound size={16} />
              <span>Accès Rapide Admin Démo ({ADMIN_PASSCODE})</span>
            </button>
          </div>
        </form>

        <div className="panel stack" style={{ justifyContent: "space-between" }}>
          <div className="stack" style={{ gap: 12 }}>
            <span className="eyebrow-gold">Supervision Technique</span>
            <h3 style={{ margin: 0 }}>État de la Plateforme</h3>
            <div className="hole-info-details-table">
              <div className="detail-row">
                <span className="detail-label">Environnement</span>
                <span className="detail-val">{health?.environment ?? "production"}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Stockage</span>
                <span className="detail-val">{health?.storageMode ?? "local-hybrid"}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Parcours</span>
                <span className="detail-val">{health?.courseHoles ?? 18} trous actifs</span>
              </div>
            </div>
          </div>
          <Link href="/club" className="btn btn-outline small">
            ← Retour à l&apos;Espace Membre
          </Link>
        </div>
      </div>
    );
  }

  const filteredMembers = (registry?.members ?? []).filter((m) => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      m.fullName.toLowerCase().includes(q) ||
      m.id.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q)
    );
  });

  const totalRevenue = orders.reduce((sum, o) => sum + o.order.totalFcfa, 0);

  return (
    <div className="stack" style={{ gap: 24 }}>
      {/* Admin Top Status Bar */}
      <div className="panel row" style={{ flexWrap: "wrap", gap: 12 }}>
        <div className="row" style={{ gap: 10 }}>
          <ShieldCheck size={20} className="luxury-svg-icon" />
          <div>
            <strong>Back-Office President Golf Members Club</strong>
            <div className="muted small">
              Plateforme : {health?.storageMode ?? "local-hybrid"} · Membre actif :{" "}
              {DEFAULT_MEMBER_PROFILE.id}
            </div>
          </div>
        </div>
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn btn-outline small btn-icon"
            onClick={refreshAllData}
          >
            <RefreshCw size={14} />
            <span>Actualiser</span>
          </button>
          <Link href="/club" className="btn btn-outline small">
            Espace Membre
          </Link>
          <button
            type="button"
            className="btn btn-outline small btn-icon"
            onClick={handleLockAdmin}
          >
            <LogOut size={14} />
            <span>Verrouiller</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="stat-grid" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
        <div className="stat">
          <span className="muted small">Membres enregistrés</span>
          <strong>{registry?.members.length ?? 0}</strong>
        </div>
        <div className="stat">
          <span className="muted small">Commandes Pro-Shop</span>
          <strong>{orders.length}</strong>
        </div>
        <div className="stat">
          <span className="muted small">Chiffre d&apos;affaires</span>
          <strong>{formatFcfa(totalRevenue)}</strong>
        </div>
        <div className="stat">
          <span className="muted small">Départs / Hôtel</span>
          <strong>
            {bookings.length} / {hotelRequests.length}
          </strong>
        </div>
      </div>

      {statusBanner && (
        <div className="notice row" style={{ gap: 8 }}>
          <CheckCircle2 size={16} />
          <span>{statusBanner}</span>
        </div>
      )}

      {/* Admin Navigation Tabs */}
      <div className="club-tabs-bar" role="tablist" aria-label="Sections Administration">
        <button
          type="button"
          className={`club-tab-btn btn-icon ${activeTab === "members" ? "active" : ""}`}
          onClick={() => setActiveTab("members")}
        >
          <Users size={15} />
          <span>Membres ({registry?.members.length ?? 0})</span>
        </button>
        <button
          type="button"
          className={`club-tab-btn btn-icon ${activeTab === "orders" ? "active" : ""}`}
          onClick={() => setActiveTab("orders")}
        >
          <ShoppingBag size={15} />
          <span>Commandes &amp; Retraits ({orders.length})</span>
        </button>
        <button
          type="button"
          className={`club-tab-btn btn-icon ${activeTab === "catalog" ? "active" : ""}`}
          onClick={() => setActiveTab("catalog")}
        >
          <Tag size={15} />
          <span>
            Boutique &amp; Produits (
            {(registry?.boutiqueProducts.length ?? 0) + (registry?.partnerProducts.length ?? 0)})
          </span>
        </button>
        <button
          type="button"
          className={`club-tab-btn btn-icon ${activeTab === "bookings" ? "active" : ""}`}
          onClick={() => setActiveTab("bookings")}
        >
          <CalendarClock size={15} />
          <span>Départs &amp; Hôtel</span>
        </button>
        <button
          type="button"
          className={`club-tab-btn btn-icon ${activeTab === "content" ? "active" : ""}`}
          onClick={() => setActiveTab("content")}
        >
          <Newspaper size={15} />
          <span>Contenu &amp; Partenaires</span>
        </button>
      </div>

      {/* TAB 1: MEMBERS MAINTENANCE */}
      {activeTab === "members" && (
        <div className="stack" style={{ gap: 20 }}>
          <form onSubmit={handleAddMember} className="panel stack" style={{ gap: 14 }}>
            <h3 style={{ margin: 0 }}>Ajouter un Membre</h3>
            <div className="grid-2">
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="adm-m-name">Nom complet</label>
                <input
                  id="adm-m-name"
                  type="text"
                  placeholder="Ex : Jean-Luc Yao"
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  required
                />
              </div>
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="adm-m-email">E-mail</label>
                <input
                  id="adm-m-email"
                  type="email"
                  placeholder="jl.yao@presidentgolf-yamoussoukro.ci"
                  value={newMemberEmail}
                  onChange={(e) => setNewMemberEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="grid-2">
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="adm-m-tier">Statut / Catégorie</label>
                <select
                  id="adm-m-tier"
                  value={newMemberTier}
                  onChange={(e) => setNewMemberTier(e.target.value as MemberProfile["tier"])}
                >
                  <option value="Membre Fondateur · Or">Membre Fondateur · Or</option>
                  <option value="Membre Privilège">Membre Privilège</option>
                  <option value="Membre Résident">Membre Résident</option>
                </select>
              </div>
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="adm-m-hcp">Index WHS</label>
                <input
                  id="adm-m-hcp"
                  type="number"
                  step="0.1"
                  value={newMemberHcp}
                  onChange={(e) => setNewMemberHcp(parseFloat(e.target.value) || 0)}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-gold btn-icon" style={{ alignSelf: "flex-start" }}>
              <Plus size={15} />
              <span>Créer la fiche membre</span>
            </button>
          </form>

          <div className="panel stack" style={{ gap: 14 }}>
            <div className="row" style={{ flexWrap: "wrap" }}>
              <h3 style={{ margin: 0 }}>Registre des Membres</h3>
              <div className="row" style={{ gap: 8 }}>
                <Search size={15} className="luxury-svg-icon" />
                <input
                  type="text"
                  placeholder="Rechercher nom, ID ou email…"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  style={{
                    border: "1px solid rgba(200,159,83,0.35)",
                    borderRadius: 10,
                    padding: "8px 12px",
                    background: "#0d0f0e",
                    color: "#f2ead9",
                  }}
                />
              </div>
            </div>

            <div className="stack">
              {filteredMembers.map((m) => (
                <div
                  key={m.id}
                  className="booking-item-card row"
                  style={{ flexWrap: "wrap", gap: 12 }}
                >
                  <div className="stack" style={{ gap: 3 }}>
                    <div className="row" style={{ justifyContent: "flex-start", gap: 8 }}>
                      <span className="gallery-tag">{m.id}</span>
                      <strong>{m.fullName}</strong>
                    </div>
                    <span className="muted small">
                      {m.email} · Index {m.handicapIndex.toFixed(1)} · {m.tier}
                    </span>
                  </div>
                  <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
                    <select
                      aria-label={`Statut de ${m.fullName}`}
                      value={m.status}
                      onChange={(e) =>
                        handleUpdateMember(m.id, {
                          status: e.target.value as AdminMemberRecord["status"],
                        })
                      }
                      style={{
                        borderRadius: 8,
                        padding: "6px 10px",
                        background: "#0d0f0e",
                        color: "#e7cf98",
                        border: "1px solid rgba(200,159,83,0.4)",
                      }}
                    >
                      <option value="Actif">Actif</option>
                      <option value="En attente">En attente</option>
                      <option value="Suspendu">Suspendu</option>
                    </select>
                    <select
                      aria-label={`Catégorie de ${m.fullName}`}
                      value={m.tier}
                      onChange={(e) =>
                        handleUpdateMember(m.id, {
                          tier: e.target.value as MemberProfile["tier"],
                        })
                      }
                      style={{
                        borderRadius: 8,
                        padding: "6px 10px",
                        background: "#0d0f0e",
                        color: "#e7cf98",
                        border: "1px solid rgba(200,159,83,0.4)",
                      }}
                    >
                      <option value="Membre Fondateur · Or">Membre Fondateur · Or</option>
                      <option value="Membre Privilège">Membre Privilège</option>
                      <option value="Membre Résident">Membre Résident</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ORDERS & PICKUP MANAGEMENT */}
      {activeTab === "orders" && (
        <div className="panel stack" style={{ gap: 14 }}>
          <h3 style={{ margin: 0 }}>Commandes Pro-Shop, Facturation &amp; Retraits</h3>
          {orders.length === 0 ? (
            <p className="muted" style={{ margin: 0 }}>
              Aucune commande enregistrée sur ce navigateur pour le moment.
            </p>
          ) : (
            <div className="stack">
              {orders.map(({ storageKey, order }) => (
                <div
                  key={`${storageKey}-${order.id}`}
                  className="booking-item-card row"
                  style={{ flexWrap: "wrap", gap: 12 }}
                >
                  <div className="stack" style={{ gap: 4 }}>
                    <div className="row" style={{ justifyContent: "flex-start", gap: 8, flexWrap: "wrap" }}>
                      <span className="gallery-tag">{order.invoiceNumber}</span>
                      <strong>{order.billing.fullName}</strong>
                      <span className="muted small">({order.memberId})</span>
                    </div>
                    <div className="small">
                      {order.items.map((i) => `${i.qty}× ${i.name}`).join(" · ")}
                    </div>
                    <div className="muted small">
                      Retrait : {order.pickup.location} · {order.pickup.date} ({order.pickup.timeSlot}) ·{" "}
                      {order.billing.paymentMethod}
                    </div>
                  </div>

                  <div className="row" style={{ gap: 10, flexWrap: "wrap" }}>
                    <strong style={{ color: "var(--gold)" }}>{formatFcfa(order.totalFcfa)}</strong>
                    <select
                      aria-label={`Statut commande ${order.invoiceNumber}`}
                      value={order.pickup.status}
                      onChange={(e) =>
                        handleOrderStatusChange(
                          storageKey,
                          order.id,
                          e.target.value as OrderPickupInfo["status"]
                        )
                      }
                      style={{
                        borderRadius: 8,
                        padding: "6px 10px",
                        background: "#0d0f0e",
                        color: "#e7cf98",
                        border: "1px solid rgba(200,159,83,0.4)",
                      }}
                    >
                      <option value="En préparation">En préparation</option>
                      <option value="Prêt pour retrait">Prêt pour retrait</option>
                      <option value="Retiré">Retiré</option>
                    </select>
                    <button
                      type="button"
                      className="btn btn-outline small btn-icon"
                      onClick={() => openBrandedInvoicePdf(order)}
                    >
                      <FileText size={14} />
                      <span>Facture PDF</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SHOP & PRODUCT LISTING MAINTENANCE */}
      {activeTab === "catalog" && (
        <div className="stack" style={{ gap: 20 }}>
          <form onSubmit={handleAddCatalogProduct} className="panel stack" style={{ gap: 14 }}>
            <h3 style={{ margin: 0 }}>Ajouter un Article (Boutique ou Partenaire)</h3>
            <div className="grid-3">
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="adm-p-section">Section</label>
                <select
                  id="adm-p-section"
                  value={prodSection}
                  onChange={(e) => setProdSection(e.target.value as "boutique" | "partner")}
                >
                  <option value="boutique">Boutique Pro-Shop</option>
                  <option value="partner">Produit Partenaire</option>
                </select>
              </div>
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="adm-p-cat">Catégorie</label>
                <select
                  id="adm-p-cat"
                  value={prodCategory}
                  onChange={(e) => setProdCategory(e.target.value)}
                >
                  <option value="Textile">Textile</option>
                  <option value="Équipement">Équipement</option>
                  <option value="Accessoires">Accessoires</option>
                  <option value="Montres et accessoires">Montres et accessoires</option>
                  <option value="Gastronomie et boissons premium">Gastronomie &amp; boissons</option>
                </select>
              </div>
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="adm-p-price">Prix (FCFA)</label>
                <input
                  id="adm-p-price"
                  type="number"
                  min={0}
                  step={500}
                  value={prodPrice}
                  onChange={(e) => setProdPrice(Number(e.target.value) || 0)}
                  required
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="adm-p-name">Nom du produit</label>
                <input
                  id="adm-p-name"
                  type="text"
                  placeholder="Ex : Veste Coupe-Vent Blason Or"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  required
                />
              </div>
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="adm-p-badge">Badge (optionnel)</label>
                <input
                  id="adm-p-badge"
                  type="text"
                  placeholder="Ex : Édition Club, Nouveauté"
                  value={prodBadge}
                  onChange={(e) => setProdBadge(e.target.value)}
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="adm-p-desc">Description / Activation</label>
                <input
                  id="adm-p-desc"
                  type="text"
                  placeholder="Détails de l'article…"
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                />
              </div>
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="adm-p-img">Visuel produit</label>
                <select
                  id="adm-p-img"
                  value={prodImage}
                  onChange={(e) => setProdImage(e.target.value)}
                >
                  <option value="/images/products/polo-blason-or.jpg">Polo Blason Or</option>
                  <option value="/images/products/casquette-tour.jpg">Casquette Tour</option>
                  <option value="/images/products/balles-tour-12.jpg">Coffret 12 Balles Tour</option>
                  <option value="/images/products/gant-cabretta.jpg">Gant Cabretta</option>
                  <option value="/images/products/serviette-sac.jpg">Serviette &amp; Relève-Pitch</option>
                  <option value="/images/products/parapluie-golf.jpg">Parapluie Double-Toile 68&quot;</option>
                  <option value="/images/partners/demo-fer.jpg">Fer Forgé</option>
                  <option value="/images/partners/demo-montre.jpg">Montre Chronographe</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-gold btn-icon" style={{ alignSelf: "flex-start" }}>
              <Plus size={15} />
              <span>Ajouter au catalogue</span>
            </button>
          </form>

          {/* Boutique Pro-Shop Catalog */}
          <div className="panel stack" style={{ gap: 14 }}>
            <h3 style={{ margin: 0 }}>
              Catalogue Boutique Pro-Shop ({registry?.boutiqueProducts.length ?? 0})
            </h3>
            <div className="stack">
              {(registry?.boutiqueProducts ?? []).map((p) => (
                <div
                  key={p.id}
                  className="booking-item-card row"
                  style={{ flexWrap: "wrap", gap: 12 }}
                >
                  <div style={{ minWidth: 220, flex: 1 }}>
                    <div className="row" style={{ justifyContent: "flex-start", gap: 8 }}>
                      <span className="gallery-tag">{p.category}</span>
                      <strong>{p.name}</strong>
                    </div>
                    <div className="muted small">{p.description}</div>
                  </div>
                  <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
                    <input
                      type="number"
                      aria-label={`Prix ${p.name}`}
                      value={p.priceFcfa}
                      step={500}
                      min={0}
                      onChange={(e) =>
                        handleUpdateBoutiqueProduct(p.id, {
                          priceFcfa: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      style={{
                        width: 115,
                        borderRadius: 8,
                        padding: "6px 10px",
                        background: "#0d0f0e",
                        color: "#e7cf98",
                        border: "1px solid rgba(200,159,83,0.4)",
                      }}
                    />
                    <button
                      type="button"
                      className={`btn small ${p.active !== false ? "btn-gold" : "btn-outline"}`}
                      onClick={() =>
                        handleUpdateBoutiqueProduct(p.id, { active: p.active === false })
                      }
                    >
                      {p.active !== false ? "En ligne" : "Masqué"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline small btn-icon"
                      onClick={() => handleDeleteBoutiqueProduct(p.id)}
                    >
                      <Trash2 size={14} />
                      <span>Supprimer</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Partner Products Catalog */}
          <div className="panel stack" style={{ gap: 14 }}>
            <h3 style={{ margin: 0 }}>
              Catalogue Produits Partenaires ({registry?.partnerProducts.length ?? 0})
            </h3>
            <div className="stack">
              {(registry?.partnerProducts ?? []).map((p) => (
                <div
                  key={p.id}
                  className="booking-item-card row"
                  style={{ flexWrap: "wrap", gap: 12 }}
                >
                  <div style={{ minWidth: 220, flex: 1 }}>
                    <div className="row" style={{ justifyContent: "flex-start", gap: 8 }}>
                      <span className="gallery-tag">{p.category}</span>
                      <strong>{p.title}</strong>
                    </div>
                    <div className="muted small">{p.activation}</div>
                  </div>
                  <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
                    <input
                      type="number"
                      aria-label={`Prix ${p.title}`}
                      value={p.priceFcfa}
                      step={500}
                      min={0}
                      onChange={(e) =>
                        handleUpdatePartnerProduct(p.id, {
                          priceFcfa: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      style={{
                        width: 115,
                        borderRadius: 8,
                        padding: "6px 10px",
                        background: "#0d0f0e",
                        color: "#e7cf98",
                        border: "1px solid rgba(200,159,83,0.4)",
                      }}
                    />
                    <button
                      type="button"
                      className={`btn small ${p.active !== false ? "btn-gold" : "btn-outline"}`}
                      onClick={() =>
                        handleUpdatePartnerProduct(p.id, { active: p.active === false })
                      }
                    >
                      {p.active !== false ? "En ligne" : "Masqué"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline small btn-icon"
                      onClick={() => handleDeletePartnerProduct(p.id)}
                    >
                      <Trash2 size={14} />
                      <span>Supprimer</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: TEE-TIMES & HOTEL REQUESTS */}
      {activeTab === "bookings" && (
        <div className="grid-2" style={{ alignItems: "start" }}>
          <div className="panel stack">
            <h3 style={{ margin: 0 }}>Réservations de Départs ({bookings.length})</h3>
            {bookings.length === 0 ? (
              <p className="muted" style={{ margin: 0 }}>
                Aucun départ réservé pour le moment.
              </p>
            ) : (
              <div className="stack">
                {bookings.map(({ booking }) => (
                  <div key={booking.id} className="booking-item-card">
                    <strong>
                      {booking.date} · {booking.time}
                    </strong>
                    <div className="muted small">
                      {booking.players} joueur{booking.players > 1 ? "s" : ""} · {booking.equipment}
                    </div>
                    {booking.notes && <div className="muted small">{booking.notes}</div>}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="panel stack">
            <div className="row">
              <h3 style={{ margin: 0 }}>Demandes Hôtel Président ({hotelRequests.length})</h3>
              <Building2 size={18} className="luxury-svg-icon" />
            </div>
            {hotelRequests.length === 0 ? (
              <p className="muted" style={{ margin: 0 }}>
                Aucune demande hôtelière enregistrée.
              </p>
            ) : (
              <div className="stack">
                {hotelRequests.map(({ request }) => (
                  <div key={request.id} className="booking-item-card">
                    <strong>{request.serviceTitle}</strong>
                    <div className="muted small">
                      {request.date} · {request.guests} personne{request.guests > 1 ? "s" : ""}
                    </div>
                    {request.notes && <div className="muted small">{request.notes}</div>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: PLATFORM CONTENT, NEWS & PARTNERS MAINTENANCE */}
      {activeTab === "content" && (
        <div className="stack" style={{ gap: 20 }}>
          {/* Platform Health */}
          <div className="panel stack">
            <div className="row">
              <h3 style={{ margin: 0 }}>Supervision Technique de la Plateforme</h3>
              <Activity size={18} className="luxury-svg-icon" />
            </div>
            <div className="hole-info-details-table">
              <div className="detail-row">
                <span className="detail-label">Statut API</span>
                <span className="detail-val">{health?.ok ? "Opérationnel (200 OK)" : "Local"}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Mode de stockage</span>
                <span className="detail-val">{health?.storageMode ?? "local-hybrid"}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Dernière vérification</span>
                <span className="detail-val">
                  {health?.serverTime
                    ? new Date(health.serverTime).toLocaleString("fr-FR")
                    : "À l'instant"}
                </span>
              </div>
            </div>
          </div>

          {/* News Management */}
          <form onSubmit={handleAddNews} className="panel stack" style={{ gap: 14 }}>
            <h3 style={{ margin: 0 }}>Publier une Actualité Club House</h3>
            <div className="grid-3">
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="adm-n-tag">Catégorie</label>
                <input
                  id="adm-n-tag"
                  type="text"
                  value={newsTag}
                  onChange={(e) => setNewsTag(e.target.value)}
                />
              </div>
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="adm-n-date">Date affichée</label>
                <input
                  id="adm-n-date"
                  type="text"
                  value={newsDate}
                  onChange={(e) => setNewsDate(e.target.value)}
                />
              </div>
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="adm-n-thumb">Miniature</label>
                <select
                  id="adm-n-thumb"
                  value={newsThumbnail}
                  onChange={(e) => setNewsThumbnail(e.target.value)}
                >
                  <option value="/images/hotel-president.jpg">Hôtel Président</option>
                  <option value="/images/fairway-lake.jpg">Fairway &amp; Lac</option>
                  <option value="/images/clubhouse-aerial.jpg">Club House &amp; Piscine</option>
                  <option value="/images/golf-lake-green.jpg">Green du Lac</option>
                </select>
              </div>
            </div>
            <div className="field" style={{ margin: 0 }}>
              <label htmlFor="adm-n-title">Titre de l&apos;article</label>
              <input
                id="adm-n-title"
                type="text"
                placeholder="Ex : Ouverture des inscriptions Coupe SONAPIE"
                value={newsTitle}
                onChange={(e) => setNewsTitle(e.target.value)}
                required
              />
            </div>
            <div className="field" style={{ margin: 0 }}>
              <label htmlFor="adm-n-summary">Résumé</label>
              <input
                id="adm-n-summary"
                type="text"
                placeholder="Détails de l'annonce pour les membres…"
                value={newsSummary}
                onChange={(e) => setNewsSummary(e.target.value)}
                required
              />
            </div>
            <div className="field" style={{ margin: 0 }}>
              <label htmlFor="adm-n-video">Lien vidéo / visite interactive (optionnel)</label>
              <input
                id="adm-n-video"
                type="url"
                placeholder="https://my.matterport.com/show/?m=..."
                value={newsVideoUrl}
                onChange={(e) => setNewsVideoUrl(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-gold btn-icon" style={{ alignSelf: "flex-start" }}>
              <Plus size={15} />
              <span>Publier l&apos;actualité</span>
            </button>
          </form>

          <div className="panel stack">
            <h3 style={{ margin: 0 }}>Actualités publiées ({registry?.news.length ?? 0})</h3>
            <div className="stack">
              {(registry?.news ?? []).map((item) => (
                <div key={item.id} className="booking-item-card row" style={{ flexWrap: "wrap" }}>
                  <div>
                    <span className="gallery-tag">{item.tag}</span>{" "}
                    <strong>{item.title}</strong>
                    <div className="muted small">{item.date}</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline small btn-icon"
                    onClick={() => handleDeleteNews(item.id)}
                  >
                    <Trash2 size={14} />
                    <span>Supprimer</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Partner Redirects Maintenance */}
          <div className="panel stack">
            <h3 style={{ margin: 0 }}>Gestion des Logos &amp; Redirections Partenaires</h3>
            <div className="stack">
              {(registry?.partners ?? []).map((p) => (
                <div
                  key={p.id}
                  className="booking-item-card row"
                  style={{ flexWrap: "wrap", gap: 12 }}
                >
                  <div style={{ minWidth: 220 }}>
                    <strong>{p.name}</strong>
                    <div className="muted small">{p.sector}</div>
                  </div>
                  <input
                    type="url"
                    aria-label={`URL de redirection ${p.name}`}
                    value={p.redirectUrl}
                    onChange={(e) => handleUpdatePartner(p.id, { redirectUrl: e.target.value })}
                    style={{
                      flex: 1,
                      minWidth: 220,
                      borderRadius: 8,
                      padding: "8px 10px",
                      background: "#0d0f0e",
                      color: "#f2ead9",
                      border: "1px solid rgba(200,159,83,0.35)",
                    }}
                  />
                  <button
                    type="button"
                    className={`btn small ${p.active ? "btn-gold" : "btn-outline"}`}
                    onClick={() => handleUpdatePartner(p.id, { active: !p.active })}
                  >
                    {p.active ? "Actif" : "Masqué"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
