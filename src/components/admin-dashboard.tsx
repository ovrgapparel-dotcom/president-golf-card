"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Bell,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Edit3,
  FileText,
  KeyRound,
  LogOut,
  Mail,
  Newspaper,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import {
  formatFcfa,
  isVideoMediaUrl,
  loadAdminRegistry,
  loadAllBookingsForAdmin,
  loadAllHotelRequestsForAdmin,
  loadAllOrdersForAdmin,
  resolveAdminAccountRequest,
  saveAdminRegistry,
  syncActiveMemberProfileIfMatching,
  updateOrderPickupStatusInStorage,
  type AdminMemberRecord,
  type AdminRegistry,
  type AdminScopedOrder,
  type BoutiqueProduct,
  type ClubMessageRecord,
  type ClubNewsItem,
  type HotelBookingRequest,
  type HotelServiceItem,
  type MemberProfile,
  type OrderPickupInfo,
  type PartnerBrand,
  type PartnerDemoItem,
  type TeeTimeBooking,
} from "@/lib/members-club";
import { openBrandedInvoicePdf } from "@/lib/invoice-pdf";

type AdminTab = "members" | "orders" | "catalog" | "bookings" | "content" | "messages";

type EditingListing =
  | { kind: "boutique"; data: BoutiqueProduct }
  | { kind: "partnerProduct"; data: PartnerDemoItem }
  | { kind: "hotelService"; data: HotelServiceItem }
  | { kind: "news"; data: ClubNewsItem }
  | { kind: "partnerBrand"; data: PartnerBrand };

type PlatformHealth = {
  ok: boolean;
  platform: string;
  environment: string;
  storageMode: string;
  databaseConfigured: boolean;
  courseHoles: number;
  serverTime: string;
};

const ADMIN_SESSION_KEY = "pgmc_admin_unlocked_v1";
const ADMIN_ACTOR_KEY = "pgmc_admin_actor_v1";

export function AdminDashboard() {
  const router = useRouter();
  const [unlocked, setUnlocked] = useState(false);
  const [actorLabel, setActorLabel] = useState("admin@presidentgolf-yamoussoukro.ci");
  const [activeTab, setActiveTab] = useState<AdminTab>("members");

  const [registry, setRegistry] = useState<AdminRegistry | null>(null);
  const [orders, setOrders] = useState<AdminScopedOrder[]>([]);
  const [bookings, setBookings] = useState<{ storageKey: string; booking: TeeTimeBooking }[]>([]);
  const [hotelRequests, setHotelRequests] = useState<
    { storageKey: string; request: HotelBookingRequest }[]
  >([]);
  const [health, setHealth] = useState<PlatformHealth | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // Listing detail editor state
  const [editingListing, setEditingListing] = useState<EditingListing | null>(null);

  // Member filter + new member form + member profile editor
  const [memberSearch, setMemberSearch] = useState("");
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [newMemberTier, setNewMemberTier] =
    useState<MemberProfile["tier"]>("Membre Privilège");
  const [newMemberHcp, setNewMemberHcp] = useState(14.0);
  const [newMemberHomeTee, setNewMemberHomeTee] =
    useState<MemberProfile["homeTee"]>("Jaunes");
  const [newMemberPin, setNewMemberPin] = useState("1979");
  const [editingMember, setEditingMember] = useState<AdminMemberRecord | null>(null);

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
  const [prodVideoUrl, setProdVideoUrl] = useState("");

  // Newsletter / Internal Messaging compose form
  const [msgSubject, setMsgSubject] = useState("");
  const [msgAudience, setMsgAudience] = useState<string>("Tous les membres");
  const [msgChannel, setMsgChannel] = useState<ClubMessageRecord["channel"]>(
    "Messagerie Interne + Newsletter E-mail"
  );
  const [msgBody, setMsgBody] = useState("");
  const [msgMediaUrl, setMsgMediaUrl] = useState("");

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
        setActorLabel(
          window.sessionStorage.getItem(ADMIN_ACTOR_KEY) ||
            "admin@presidentgolf-yamoussoukro.ci"
        );
        refreshAllData();
      } else {
        router.replace("/admin-login");
      }
    }
  }, [router]);

  function flashBanner(msg: string) {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(null), 4500);
  }

  async function uploadMediaFile(
    file: File
  ): Promise<{ url: string; kind: "image" | "video" } | null> {
    setUploadingMedia(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        ok?: boolean;
        url?: string;
        kind?: "image" | "video";
        error?: string;
      };
      if (!res.ok || !json.url) {
        flashBanner(json.error || "Erreur lors du téléversement du fichier.");
        return null;
      }
      flashBanner(
        json.kind === "video"
          ? "Vidéo courte téléversée avec succès."
          : "Image téléversée avec succès."
      );
      return { url: json.url, kind: json.kind ?? "image" };
    } catch {
      flashBanner("Impossible de téléverser le fichier.");
      return null;
    } finally {
      setUploadingMedia(false);
    }
  }

  function handleLockAdmin() {
    setUnlocked(false);
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
      window.sessionStorage.removeItem(ADMIN_ACTOR_KEY);
    }
    router.push("/admin-login");
  }

  function handleResolveAdminAccount(
    accountId: string,
    decision: "Approuvé" | "Refusé"
  ) {
    const updated = resolveAdminAccountRequest(accountId, decision);
    setRegistry(updated);
    flashBanner(
      decision === "Approuvé"
        ? "Compte administrateur approuvé et confirmé."
        : "Demande de compte administrateur refusée."
    );
  }

  function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    if (!registry || !newMemberName.trim() || !newMemberEmail.trim()) return;
    const nextNum = 100 + registry.members.length + 1;
    const newRecord: AdminMemberRecord = {
      id: `PGMC-2026-${nextNum}`,
      fullName: newMemberName.trim(),
      email: newMemberEmail.trim().toLowerCase(),
      handicapIndex: Number(newMemberHcp) || 18.0,
      tier: newMemberTier,
      homeTee: newMemberHomeTee,
      status: "Actif",
      memberSince: String(new Date().getFullYear()),
      validThru: "12/2027",
      pin: newMemberPin.trim() || "1979",
      pinUpdatedAt: new Date().toISOString(),
    };
    const updated: AdminRegistry = {
      ...registry,
      members: [newRecord, ...registry.members],
    };
    setRegistry(updated);
    saveAdminRegistry(updated);
    setNewMemberName("");
    setNewMemberEmail("");
    setNewMemberPin("1979");
    flashBanner(`Compte membre ${newRecord.fullName} (${newRecord.id}) créé.`);
  }

  function handleUpdateMember(
    id: string,
    patch: Partial<AdminMemberRecord>
  ) {
    if (!registry) return;
    let savedMember: AdminMemberRecord | null = null;
    const updatedMembers = registry.members.map((m) => {
      if (m.id !== id) return m;
      savedMember = { ...m, ...patch };
      return savedMember;
    });
    const updatedNotifications =
      patch.status === "Actif"
        ? registry.adminNotifications.map((n) =>
            n.relatedAccountId === id ? { ...n, read: true } : n
          )
        : registry.adminNotifications;
    const updated: AdminRegistry = {
      ...registry,
      members: updatedMembers,
      adminNotifications: updatedNotifications,
    };
    setRegistry(updated);
    saveAdminRegistry(updated);
    if (savedMember) {
      syncActiveMemberProfileIfMatching(savedMember);
    }
    flashBanner(`Fiche membre ${id} mise à jour.`);
  }

  function handleSaveEditingMember(e: React.FormEvent) {
    e.preventDefault();
    if (!registry || !editingMember) return;
    const normalized: AdminMemberRecord = {
      ...editingMember,
      fullName: editingMember.fullName.trim(),
      email: editingMember.email.trim().toLowerCase(),
      pin: editingMember.pin?.trim() || "1979",
      pinUpdatedAt: new Date().toISOString(),
    };
    const updated: AdminRegistry = {
      ...registry,
      members: registry.members.map((m) => (m.id === normalized.id ? normalized : m)),
      adminNotifications:
        normalized.status === "Actif"
          ? registry.adminNotifications.map((n) =>
              n.relatedAccountId === normalized.id ? { ...n, read: true } : n
            )
          : registry.adminNotifications,
    };
    setRegistry(updated);
    saveAdminRegistry(updated);
    syncActiveMemberProfileIfMatching(normalized);
    setEditingMember(null);
    flashBanner(`Profil et identifiants de ${normalized.fullName} enregistrés.`);
  }

  function handleResetEditingMemberPin() {
    if (!editingMember) return;
    const newCode = `PG${Math.floor(1000 + Math.random() * 8999)}`;
    setEditingMember({
      ...editingMember,
      pin: newCode,
      pinUpdatedAt: new Date().toISOString(),
    });
    flashBanner(`Nouveau code généré : ${newCode}. Cliquez sur Enregistrer pour appliquer.`);
  }

  function handleDeleteMember(id: string) {
    if (!registry) return;
    const updated: AdminRegistry = {
      ...registry,
      members: registry.members.filter((m) => m.id !== id),
    };
    setRegistry(updated);
    saveAdminRegistry(updated);
    if (editingMember?.id === id) setEditingMember(null);
    flashBanner(`Membre ${id} supprimé du registre.`);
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
      videoLabel: newsVideoUrl.trim() ? "Voir la vidéo" : undefined,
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
    if (editingListing?.kind === "news" && editingListing.data.id === id) {
      setEditingListing(null);
    }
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
        videoUrl: prodVideoUrl.trim() || undefined,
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
        videoUrl: prodVideoUrl.trim() || undefined,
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
    setProdVideoUrl("");
  }

  function handleUpdateBoutiqueProduct(
    id: string,
    patch: Partial<BoutiqueProduct>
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
    if (editingListing?.kind === "boutique" && editingListing.data.id === id) {
      setEditingListing(null);
    }
    flashBanner("Produit Pro-Shop supprimé.");
  }

  function handleUpdatePartnerProduct(
    id: string,
    patch: Partial<PartnerDemoItem>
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
    if (editingListing?.kind === "partnerProduct" && editingListing.data.id === id) {
      setEditingListing(null);
    }
    flashBanner("Produit partenaire supprimé.");
  }

  function handleSaveEditingListing(e: React.FormEvent) {
    e.preventDefault();
    if (!registry || !editingListing) return;

    if (editingListing.kind === "boutique") {
      const updated: AdminRegistry = {
        ...registry,
        boutiqueProducts: registry.boutiqueProducts.map((p) =>
          p.id === editingListing.data.id ? editingListing.data : p
        ),
      };
      setRegistry(updated);
      saveAdminRegistry(updated);
    } else if (editingListing.kind === "partnerProduct") {
      const updated: AdminRegistry = {
        ...registry,
        partnerProducts: registry.partnerProducts.map((p) =>
          p.id === editingListing.data.id ? editingListing.data : p
        ),
      };
      setRegistry(updated);
      saveAdminRegistry(updated);
    } else if (editingListing.kind === "hotelService") {
      const updated: AdminRegistry = {
        ...registry,
        hotelServices: registry.hotelServices.map((s) =>
          s.id === editingListing.data.id ? editingListing.data : s
        ),
      };
      setRegistry(updated);
      saveAdminRegistry(updated);
    } else if (editingListing.kind === "news") {
      const updated: AdminRegistry = {
        ...registry,
        news: registry.news.map((n) =>
          n.id === editingListing.data.id ? editingListing.data : n
        ),
      };
      setRegistry(updated);
      saveAdminRegistry(updated);
    } else if (editingListing.kind === "partnerBrand") {
      const updated: AdminRegistry = {
        ...registry,
        partners: registry.partners.map((b) =>
          b.id === editingListing.data.id ? editingListing.data : b
        ),
      };
      setRegistry(updated);
      saveAdminRegistry(updated);
    }

    setEditingListing(null);
    flashBanner("Fiche détaillée enregistrée et publiée.");
  }

  function handleSendClubMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!registry || !msgSubject.trim() || !msgBody.trim()) return;
    const record: ClubMessageRecord = {
      id: `msg-${Date.now()}`,
      subject: msgSubject.trim(),
      body: msgBody.trim(),
      audience: msgAudience,
      channel: msgChannel,
      mediaUrl: msgMediaUrl.trim() || undefined,
      sentAt: new Date().toISOString(),
      readBy: [],
    };
    const updated: AdminRegistry = {
      ...registry,
      messages: [record, ...registry.messages],
    };
    setRegistry(updated);
    saveAdminRegistry(updated);
    setMsgSubject("");
    setMsgBody("");
    setMsgMediaUrl("");
    flashBanner(`Message envoyé à : ${record.audience} (${record.channel}).`);
  }

  function handleDeleteMessage(id: string) {
    if (!registry) return;
    const updated: AdminRegistry = {
      ...registry,
      messages: registry.messages.filter((m) => m.id !== id),
    };
    setRegistry(updated);
    saveAdminRegistry(updated);
    flashBanner("Message supprimé.");
  }

  function buildNewsletterMailtoHref(): string {
    const recipients = (registry?.members ?? [])
      .filter((m) => {
        if (m.status !== "Actif") return false;
        if (msgAudience === "Tous les membres") return true;
        return m.tier === msgAudience || m.id === msgAudience;
      })
      .map((m) => m.email)
      .join(",");
    const subject = encodeURIComponent(
      msgSubject.trim() || "Newsletter President Golf Members Club"
    );
    const body = encodeURIComponent(msgBody.trim());
    return `mailto:?bcc=${encodeURIComponent(recipients)}&subject=${subject}&body=${body}`;
  }

  if (!unlocked) {
    return (
      <div className="panel stack" style={{ gap: 14, maxWidth: 520, margin: "0 auto" }}>
        <div className="row">
          <span className="gallery-tag">Accès Protégé</span>
          <ShieldCheck size={18} className="luxury-svg-icon" />
        </div>
        <h2 style={{ margin: 0 }}>Redirection vers la passerelle administrateur…</h2>
        <p className="muted small" style={{ margin: 0 }}>
          Veuillez vous authentifier sur le portail dédié avant d&apos;accéder au back-office.
        </p>
        <Link href="/admin-login" className="btn btn-gold btn-icon" style={{ alignSelf: "flex-start" }}>
          <ShieldCheck size={15} />
          <span>Ouvrir la connexion administrateur</span>
        </Link>
      </div>
    );
  }

  const pendingAdminAccounts = (registry?.adminAccounts ?? []).filter(
    (a) => a.status === "En attente"
  );
  const pendingMembers = (registry?.members ?? []).filter(
    (m) => m.status === "En attente"
  );
  const totalPendingNotifications = pendingAdminAccounts.length + pendingMembers.length;
  const unreadAdminNotifications = (registry?.adminNotifications ?? []).filter((n) => !n.read);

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
              Session : {actorLabel} · Stockage : {health?.storageMode ?? "local-hybrid"}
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
          <button
            type="button"
            className="btn btn-outline small btn-icon"
            onClick={handleLockAdmin}
          >
            <LogOut size={14} />
            <span>Déconnexion Admin</span>
          </button>
        </div>
      </div>

      {/* Admin Backend Notifications for Pending 3h Account Requests */}
      {(totalPendingNotifications > 0 || unreadAdminNotifications.length > 0) && (
        <div className="notice stack" style={{ gap: 10 }}>
          <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
            <div className="row" style={{ gap: 8 }}>
              <Bell size={16} />
              <strong>
                Notification Back-Office : {totalPendingNotifications} compte(s) en attente de
                confirmation (délai 3h)
              </strong>
            </div>
            <button
              type="button"
              className="btn btn-gold small"
              onClick={() => setActiveTab("members")}
            >
              Gérer les demandes
            </button>
          </div>
          {unreadAdminNotifications.slice(0, 3).map((n) => (
            <div key={n.id} className="small">
              • <strong>{n.title}</strong> — {n.detail}
            </div>
          ))}
        </div>
      )}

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
          <span className="muted small">Messages / Départs</span>
          <strong>
            {registry?.messages.length ?? 0} / {bookings.length}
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
          onClick={() => {
            setEditingListing(null);
            setActiveTab("members");
          }}
        >
          <Users size={15} />
          <span>Membres ({registry?.members.length ?? 0})</span>
        </button>
        <button
          type="button"
          className={`club-tab-btn btn-icon ${activeTab === "orders" ? "active" : ""}`}
          onClick={() => {
            setEditingListing(null);
            setActiveTab("orders");
          }}
        >
          <ShoppingBag size={15} />
          <span>Commandes ({orders.length})</span>
        </button>
        <button
          type="button"
          className={`club-tab-btn btn-icon ${activeTab === "catalog" ? "active" : ""}`}
          onClick={() => {
            setEditingListing(null);
            setActiveTab("catalog");
          }}
        >
          <Tag size={15} />
          <span>
            Boutique &amp; Services (
            {(registry?.boutiqueProducts.length ?? 0) +
              (registry?.partnerProducts.length ?? 0) +
              (registry?.hotelServices.length ?? 0)}
            )
          </span>
        </button>
        <button
          type="button"
          className={`club-tab-btn btn-icon ${activeTab === "messages" ? "active" : ""}`}
          onClick={() => {
            setEditingListing(null);
            setActiveTab("messages");
          }}
        >
          <Mail size={15} />
          <span>Messagerie &amp; Newsletter ({registry?.messages.length ?? 0})</span>
        </button>
        <button
          type="button"
          className={`club-tab-btn btn-icon ${activeTab === "bookings" ? "active" : ""}`}
          onClick={() => {
            setEditingListing(null);
            setActiveTab("bookings");
          }}
        >
          <CalendarClock size={15} />
          <span>Départs &amp; Hôtel</span>
        </button>
        <button
          type="button"
          className={`club-tab-btn btn-icon ${activeTab === "content" ? "active" : ""}`}
          onClick={() => {
            setEditingListing(null);
            setActiveTab("content");
          }}
        >
          <Newspaper size={15} />
          <span>Contenu &amp; Partenaires</span>
        </button>
      </div>

      {/* UNIVERSAL LISTING DETAIL & MEDIA EDITOR */}
      {editingListing && (
        <form
          onSubmit={handleSaveEditingListing}
          className="panel stack"
          style={{ gap: 16, border: "1px solid var(--gold)" }}
        >
          <div className="row" style={{ flexWrap: "wrap" }}>
            <div>
              <span className="gallery-tag">Édition de la Fiche Détaillée</span>
              <h3 style={{ margin: "6px 0 0" }}>
                {editingListing.kind === "boutique" && editingListing.data.name}
                {editingListing.kind === "partnerProduct" && editingListing.data.title}
                {editingListing.kind === "hotelService" && editingListing.data.title}
                {editingListing.kind === "news" && editingListing.data.title}
                {editingListing.kind === "partnerBrand" && editingListing.data.name}
              </h3>
            </div>
            <button
              type="button"
              className="btn btn-outline small btn-icon"
              onClick={() => setEditingListing(null)}
            >
              <X size={14} />
              <span>Fermer</span>
            </button>
          </div>

          {editingListing.kind === "boutique" && (
            <>
              <div className="grid-3">
                <div className="field" style={{ margin: 0 }}>
                  <label>Nom du produit</label>
                  <input
                    type="text"
                    value={editingListing.data.name}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "boutique",
                        data: { ...editingListing.data, name: e.target.value },
                      })
                    }
                    required
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Catégorie</label>
                  <select
                    value={editingListing.data.category}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "boutique",
                        data: {
                          ...editingListing.data,
                          category: e.target.value as BoutiqueProduct["category"],
                        },
                      })
                    }
                  >
                    <option value="Textile">Textile</option>
                    <option value="Équipement">Équipement</option>
                    <option value="Accessoires">Accessoires</option>
                  </select>
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Prix (FCFA)</label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={editingListing.data.priceFcfa}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "boutique",
                        data: {
                          ...editingListing.data,
                          priceFcfa: Number(e.target.value) || 0,
                        },
                      })
                    }
                  />
                </div>
              </div>
              <div className="grid-2">
                <div className="field" style={{ margin: 0 }}>
                  <label>Description</label>
                  <input
                    type="text"
                    value={editingListing.data.description}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "boutique",
                        data: { ...editingListing.data, description: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Badge</label>
                  <input
                    type="text"
                    value={editingListing.data.badge || ""}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "boutique",
                        data: {
                          ...editingListing.data,
                          badge: e.target.value || undefined,
                        },
                      })
                    }
                  />
                </div>
              </div>
              <div className="grid-2">
                <div className="field" style={{ margin: 0 }}>
                  <label>Image (URL ou téléversement)</label>
                  <input
                    type="text"
                    value={editingListing.data.image}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "boutique",
                        data: { ...editingListing.data, image: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Vidéo courte (URL MP4/WEBM ou téléversement)</label>
                  <input
                    type="text"
                    placeholder="/uploads/demo.mp4"
                    value={editingListing.data.videoUrl || ""}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "boutique",
                        data: {
                          ...editingListing.data,
                          videoUrl: e.target.value || undefined,
                        },
                      })
                    }
                  />
                </div>
              </div>
              <div className="row" style={{ flexWrap: "wrap", gap: 10 }}>
                <label className="btn btn-outline small btn-icon" style={{ cursor: "pointer" }}>
                  <Upload size={14} />
                  <span>
                    {uploadingMedia
                      ? "Téléversement..."
                      : "Téléverser photo / vidéo courte"}
                  </span>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    style={{ display: "none" }}
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const res = await uploadMediaFile(f);
                      if (!res) return;
                      setEditingListing((curr) =>
                        curr?.kind === "boutique"
                          ? {
                              kind: "boutique",
                              data:
                                res.kind === "video"
                                  ? { ...curr.data, videoUrl: res.url }
                                  : { ...curr.data, image: res.url },
                            }
                          : curr
                      );
                    }}
                  />
                </label>
                <span className="muted small">
                  Visuel actuel : {editingListing.data.image}
                  {editingListing.data.videoUrl
                    ? ` · Vidéo : ${editingListing.data.videoUrl}`
                    : ""}
                </span>
              </div>
            </>
          )}

          {editingListing.kind === "partnerProduct" && (
            <>
              <div className="grid-3">
                <div className="field" style={{ margin: 0 }}>
                  <label>Titre du produit</label>
                  <input
                    type="text"
                    value={editingListing.data.title}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "partnerProduct",
                        data: { ...editingListing.data, title: e.target.value },
                      })
                    }
                    required
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Catégorie</label>
                  <input
                    type="text"
                    value={editingListing.data.category}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "partnerProduct",
                        data: { ...editingListing.data, category: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Prix (FCFA)</label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={editingListing.data.priceFcfa}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "partnerProduct",
                        data: {
                          ...editingListing.data,
                          priceFcfa: Number(e.target.value) || 0,
                        },
                      })
                    }
                  />
                </div>
              </div>
              <div className="grid-2">
                <div className="field" style={{ margin: 0 }}>
                  <label>Activation / Description</label>
                  <input
                    type="text"
                    value={editingListing.data.activation}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "partnerProduct",
                        data: { ...editingListing.data, activation: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Badge</label>
                  <input
                    type="text"
                    value={editingListing.data.badge || ""}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "partnerProduct",
                        data: {
                          ...editingListing.data,
                          badge: e.target.value || undefined,
                        },
                      })
                    }
                  />
                </div>
              </div>
              <div className="grid-2">
                <div className="field" style={{ margin: 0 }}>
                  <label>Image</label>
                  <input
                    type="text"
                    value={editingListing.data.image}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "partnerProduct",
                        data: { ...editingListing.data, image: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Vidéo courte</label>
                  <input
                    type="text"
                    value={editingListing.data.videoUrl || ""}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "partnerProduct",
                        data: {
                          ...editingListing.data,
                          videoUrl: e.target.value || undefined,
                        },
                      })
                    }
                  />
                </div>
              </div>
              <div className="row" style={{ flexWrap: "wrap", gap: 10 }}>
                <label className="btn btn-outline small btn-icon" style={{ cursor: "pointer" }}>
                  <Upload size={14} />
                  <span>
                    {uploadingMedia
                      ? "Téléversement..."
                      : "Téléverser photo / vidéo courte"}
                  </span>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    style={{ display: "none" }}
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const res = await uploadMediaFile(f);
                      if (!res) return;
                      setEditingListing((curr) =>
                        curr?.kind === "partnerProduct"
                          ? {
                              kind: "partnerProduct",
                              data:
                                res.kind === "video"
                                  ? { ...curr.data, videoUrl: res.url }
                                  : { ...curr.data, image: res.url },
                            }
                          : curr
                      );
                    }}
                  />
                </label>
              </div>
            </>
          )}

          {editingListing.kind === "hotelService" && (
            <>
              <div className="grid-3">
                <div className="field" style={{ margin: 0 }}>
                  <label>Titre du service</label>
                  <input
                    type="text"
                    value={editingListing.data.title}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "hotelService",
                        data: { ...editingListing.data, title: e.target.value },
                      })
                    }
                    required
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Catégorie</label>
                  <select
                    value={editingListing.data.category}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "hotelService",
                        data: {
                          ...editingListing.data,
                          category: e.target.value as HotelServiceItem["category"],
                        },
                      })
                    }
                  >
                    <option value="Hébergement">Hébergement</option>
                    <option value="Bien-être">Bien-être</option>
                    <option value="Gastronomie">Gastronomie</option>
                    <option value="Transfert">Transfert</option>
                  </select>
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Tarif affiché</label>
                  <input
                    type="text"
                    value={editingListing.data.priceLabel}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "hotelService",
                        data: { ...editingListing.data, priceLabel: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
              <div className="grid-2">
                <div className="field" style={{ margin: 0 }}>
                  <label>Description</label>
                  <input
                    type="text"
                    value={editingListing.data.description}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "hotelService",
                        data: { ...editingListing.data, description: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Privilège membre</label>
                  <input
                    type="text"
                    value={editingListing.data.privilege}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "hotelService",
                        data: { ...editingListing.data, privilege: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
              <div className="grid-2">
                <div className="field" style={{ margin: 0 }}>
                  <label>Image</label>
                  <input
                    type="text"
                    value={editingListing.data.image}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "hotelService",
                        data: { ...editingListing.data, image: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Vidéo courte</label>
                  <input
                    type="text"
                    value={editingListing.data.videoUrl || ""}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "hotelService",
                        data: {
                          ...editingListing.data,
                          videoUrl: e.target.value || undefined,
                        },
                      })
                    }
                  />
                </div>
              </div>
              <div className="row" style={{ flexWrap: "wrap", gap: 10 }}>
                <label className="btn btn-outline small btn-icon" style={{ cursor: "pointer" }}>
                  <Upload size={14} />
                  <span>
                    {uploadingMedia
                      ? "Téléversement..."
                      : "Téléverser photo / vidéo courte"}
                  </span>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    style={{ display: "none" }}
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const res = await uploadMediaFile(f);
                      if (!res) return;
                      setEditingListing((curr) =>
                        curr?.kind === "hotelService"
                          ? {
                              kind: "hotelService",
                              data:
                                res.kind === "video"
                                  ? { ...curr.data, videoUrl: res.url }
                                  : { ...curr.data, image: res.url },
                            }
                          : curr
                      );
                    }}
                  />
                </label>
              </div>
            </>
          )}

          {editingListing.kind === "news" && (
            <>
              <div className="grid-3">
                <div className="field" style={{ margin: 0 }}>
                  <label>Titre</label>
                  <input
                    type="text"
                    value={editingListing.data.title}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "news",
                        data: { ...editingListing.data, title: e.target.value },
                      })
                    }
                    required
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Catégorie</label>
                  <input
                    type="text"
                    value={editingListing.data.tag}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "news",
                        data: { ...editingListing.data, tag: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Date affichée</label>
                  <input
                    type="text"
                    value={editingListing.data.date}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "news",
                        data: { ...editingListing.data, date: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
              <div className="field" style={{ margin: 0 }}>
                <label>Résumé</label>
                <input
                  type="text"
                  value={editingListing.data.summary}
                  onChange={(e) =>
                    setEditingListing({
                      kind: "news",
                      data: { ...editingListing.data, summary: e.target.value },
                    })
                  }
                />
              </div>
              <div className="grid-2">
                <div className="field" style={{ margin: 0 }}>
                  <label>Miniature</label>
                  <input
                    type="text"
                    value={editingListing.data.thumbnail}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "news",
                        data: { ...editingListing.data, thumbnail: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Vidéo / Visite 3D (URL)</label>
                  <input
                    type="text"
                    value={editingListing.data.videoEmbedUrl || ""}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "news",
                        data: {
                          ...editingListing.data,
                          videoEmbedUrl: e.target.value || undefined,
                        },
                      })
                    }
                  />
                </div>
              </div>
              <div className="row" style={{ flexWrap: "wrap", gap: 10 }}>
                <label className="btn btn-outline small btn-icon" style={{ cursor: "pointer" }}>
                  <Upload size={14} />
                  <span>
                    {uploadingMedia
                      ? "Téléversement..."
                      : "Téléverser miniature / vidéo"}
                  </span>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    style={{ display: "none" }}
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const res = await uploadMediaFile(f);
                      if (!res) return;
                      setEditingListing((curr) =>
                        curr?.kind === "news"
                          ? {
                              kind: "news",
                              data:
                                res.kind === "video"
                                  ? {
                                      ...curr.data,
                                      videoEmbedUrl: res.url,
                                      videoLabel: curr.data.videoLabel || "Voir la vidéo",
                                    }
                                  : { ...curr.data, thumbnail: res.url },
                            }
                          : curr
                      );
                    }}
                  />
                </label>
              </div>
            </>
          )}

          {editingListing.kind === "partnerBrand" && (
            <>
              <div className="grid-3">
                <div className="field" style={{ margin: 0 }}>
                  <label>Nom du partenaire</label>
                  <input
                    type="text"
                    value={editingListing.data.name}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "partnerBrand",
                        data: { ...editingListing.data, name: e.target.value },
                      })
                    }
                    required
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Secteur</label>
                  <input
                    type="text"
                    value={editingListing.data.sector}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "partnerBrand",
                        data: { ...editingListing.data, sector: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Site / Lien de redirection</label>
                  <input
                    type="url"
                    value={editingListing.data.redirectUrl}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "partnerBrand",
                        data: { ...editingListing.data, redirectUrl: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
              <div className="grid-2">
                <div className="field" style={{ margin: 0 }}>
                  <label>Accroche / Tagline</label>
                  <input
                    type="text"
                    value={editingListing.data.tagline}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "partnerBrand",
                        data: { ...editingListing.data, tagline: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Logo (URL ou téléversement)</label>
                  <input
                    type="text"
                    value={editingListing.data.logo}
                    onChange={(e) =>
                      setEditingListing({
                        kind: "partnerBrand",
                        data: { ...editingListing.data, logo: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
              <div className="row" style={{ flexWrap: "wrap", gap: 10 }}>
                <label className="btn btn-outline small btn-icon" style={{ cursor: "pointer" }}>
                  <Upload size={14} />
                  <span>{uploadingMedia ? "Téléversement..." : "Téléverser un logo"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const res = await uploadMediaFile(f);
                      if (!res) return;
                      setEditingListing((curr) =>
                        curr?.kind === "partnerBrand"
                          ? { kind: "partnerBrand", data: { ...curr.data, logo: res.url } }
                          : curr
                      );
                    }}
                  />
                </label>
              </div>
            </>
          )}

          <div className="row" style={{ justifyContent: "flex-end", gap: 10 }}>
            <button
              type="button"
              className="btn btn-outline small"
              onClick={() => setEditingListing(null)}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-gold btn-icon">
              <CheckCircle2 size={15} />
              <span>Enregistrer les modifications</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 1: MEMBERS & ADMIN ACCOUNT APPROVALS */}
      {activeTab === "members" && (
        <div className="stack" style={{ gap: 20 }}>
          {(registry?.adminAccounts.length ?? 0) > 0 && (
            <div className="panel stack" style={{ gap: 14 }}>
              <div className="row" style={{ flexWrap: "wrap" }}>
                <div className="row" style={{ gap: 8 }}>
                  <Clock size={18} className="luxury-svg-icon" />
                  <h3 style={{ margin: 0 }}>
                    Demandes de Comptes Administrateurs ({pendingAdminAccounts.length} en attente ·
                    Délai 3h)
                  </h3>
                </div>
              </div>
              <div className="stack">
                {(registry?.adminAccounts ?? []).map((acc) => {
                  const expired =
                    acc.status === "En attente" &&
                    Date.now() > new Date(acc.expiresAt).getTime();
                  const confirmMailHref = `mailto:${encodeURIComponent(
                    acc.email
                  )}?subject=${encodeURIComponent(
                    "Confirmation de votre compte Administrateur · President Golf Members Club"
                  )}&body=${encodeURIComponent(
                    `Bonjour ${acc.fullName},\n\nVotre compte administrateur (${acc.role}) a été confirmé. Vous pouvez désormais vous connecter sur la passerelle /admin-login.`
                  )}`;
                  return (
                    <div
                      key={acc.id}
                      className="booking-item-card row"
                      style={{ flexWrap: "wrap", gap: 12 }}
                    >
                      <div className="stack" style={{ gap: 4 }}>
                        <div className="row" style={{ justifyContent: "flex-start", gap: 8 }}>
                          <span className="gallery-tag">{acc.role}</span>
                          <strong>{acc.fullName}</strong>
                          <span className="badge-verified">
                            {expired ? "Expiré (>3h)" : acc.status}
                          </span>
                        </div>
                        <span className="muted small">
                          {acc.email} · Expire à{" "}
                          {new Date(acc.expiresAt).toLocaleTimeString("fr-FR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
                        {acc.status === "En attente" && (
                          <>
                            <button
                              type="button"
                              className="btn btn-gold small"
                              onClick={() => handleResolveAdminAccount(acc.id, "Approuvé")}
                            >
                              Approuver &amp; Confirmer
                            </button>
                            <a
                              href={confirmMailHref}
                              className="btn btn-outline small btn-icon"
                            >
                              <Mail size={14} />
                              <span>E-mail de confirmation</span>
                            </a>
                            <button
                              type="button"
                              className="btn btn-outline small"
                              onClick={() => handleResolveAdminAccount(acc.id, "Refusé")}
                            >
                              Refuser
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          <form onSubmit={handleAddMember} className="panel stack" style={{ gap: 14 }}>
            <h3 style={{ margin: 0 }}>Créer un Compte Membre (Back-Office)</h3>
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
                <label htmlFor="adm-m-email">E-mail de connexion</label>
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
            <div className="grid-4" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="adm-m-tier">Catégorie</label>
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
                <label htmlFor="adm-m-tee">Repère habituel</label>
                <select
                  id="adm-m-tee"
                  value={newMemberHomeTee}
                  onChange={(e) =>
                    setNewMemberHomeTee(e.target.value as MemberProfile["homeTee"])
                  }
                >
                  <option value="Blancs">Blancs</option>
                  <option value="Jaunes">Jaunes</option>
                  <option value="Bleus">Bleus</option>
                  <option value="Rouges">Rouges</option>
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
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="adm-m-pin">Code d&apos;accès / Mot de passe</label>
                <input
                  id="adm-m-pin"
                  type="text"
                  value={newMemberPin}
                  onChange={(e) => setNewMemberPin(e.target.value)}
                  required
                />
              </div>
            </div>
            <button type="submit" className="btn btn-gold btn-icon" style={{ alignSelf: "flex-start" }}>
              <Plus size={15} />
              <span>Créer le compte membre</span>
            </button>
          </form>

          {/* Member Profile & Password / Sign-In Detail Editor */}
          {editingMember && (
            <form
              onSubmit={handleSaveEditingMember}
              className="panel stack"
              style={{ gap: 16, border: "1px solid var(--gold)" }}
            >
              <div className="row" style={{ flexWrap: "wrap" }}>
                <div>
                  <span className="gallery-tag">Gestion du Profil &amp; Accès</span>
                  <h3 style={{ margin: "6px 0 0" }}>
                    {editingMember.fullName} · {editingMember.id}
                  </h3>
                </div>
                <button
                  type="button"
                  className="btn btn-outline small btn-icon"
                  onClick={() => setEditingMember(null)}
                >
                  <X size={14} />
                  <span>Fermer</span>
                </button>
              </div>

              <div className="grid-3">
                <div className="field" style={{ margin: 0 }}>
                  <label>Nom complet</label>
                  <input
                    type="text"
                    value={editingMember.fullName}
                    onChange={(e) =>
                      setEditingMember({ ...editingMember, fullName: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>E-mail de connexion</label>
                  <input
                    type="email"
                    value={editingMember.email}
                    onChange={(e) =>
                      setEditingMember({ ...editingMember, email: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Statut du compte</label>
                  <select
                    value={editingMember.status}
                    onChange={(e) =>
                      setEditingMember({
                        ...editingMember,
                        status: e.target.value as AdminMemberRecord["status"],
                      })
                    }
                  >
                    <option value="Actif">Actif</option>
                    <option value="En attente">En attente</option>
                    <option value="Suspendu">Suspendu</option>
                  </select>
                </div>
              </div>

              <div className="grid-3">
                <div className="field" style={{ margin: 0 }}>
                  <label>Catégorie</label>
                  <select
                    value={editingMember.tier}
                    onChange={(e) =>
                      setEditingMember({
                        ...editingMember,
                        tier: e.target.value as MemberProfile["tier"],
                      })
                    }
                  >
                    <option value="Membre Fondateur · Or">Membre Fondateur · Or</option>
                    <option value="Membre Privilège">Membre Privilège</option>
                    <option value="Membre Résident">Membre Résident</option>
                  </select>
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Index Handicap (WHS)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="-5"
                    max="54"
                    value={editingMember.handicapIndex}
                    onChange={(e) =>
                      setEditingMember({
                        ...editingMember,
                        handicapIndex: parseFloat(e.target.value) || 0,
                      })
                    }
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Repère habituel</label>
                  <select
                    value={editingMember.homeTee}
                    onChange={(e) =>
                      setEditingMember({
                        ...editingMember,
                        homeTee: e.target.value as MemberProfile["homeTee"],
                      })
                    }
                  >
                    <option value="Blancs">Blancs</option>
                    <option value="Jaunes">Jaunes</option>
                    <option value="Bleus">Bleus</option>
                    <option value="Rouges">Rouges</option>
                  </select>
                </div>
              </div>

              <div className="grid-3">
                <div className="field" style={{ margin: 0 }}>
                  <label>Membre depuis</label>
                  <input
                    type="text"
                    value={editingMember.memberSince}
                    onChange={(e) =>
                      setEditingMember({ ...editingMember, memberSince: e.target.value })
                    }
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Validité carte</label>
                  <input
                    type="text"
                    value={editingMember.validThru}
                    onChange={(e) =>
                      setEditingMember({ ...editingMember, validThru: e.target.value })
                    }
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Code d&apos;accès / Mot de passe</label>
                  <input
                    type="text"
                    value={editingMember.pin || "1979"}
                    onChange={(e) =>
                      setEditingMember({ ...editingMember, pin: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="row" style={{ flexWrap: "wrap", gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline small btn-icon"
                  onClick={handleResetEditingMemberPin}
                >
                  <KeyRound size={14} />
                  <span>Réinitialiser (générer nouveau code)</span>
                </button>
                <a
                  href={`mailto:${encodeURIComponent(
                    editingMember.email
                  )}?subject=${encodeURIComponent(
                    "Vos identifiants · President Golf Members Club"
                  )}&body=${encodeURIComponent(
                    `Bonjour ${editingMember.fullName},\n\nVoici vos identifiants mis à jour :\nIdentifiant Membre : ${editingMember.id}\nE-mail : ${editingMember.email}\nCode d'accès : ${editingMember.pin || "1979"}\n\nÀ bientôt sur le parcours.`
                  )}`}
                  className="btn btn-outline small btn-icon"
                >
                  <Mail size={14} />
                  <span>Envoyer identifiants par e-mail</span>
                </a>
                <button
                  type="button"
                  className="btn btn-outline small btn-icon"
                  onClick={() => handleDeleteMember(editingMember.id)}
                >
                  <Trash2 size={14} />
                  <span>Supprimer</span>
                </button>
                <button
                  type="submit"
                  className="btn btn-gold btn-icon"
                  style={{ marginLeft: "auto" }}
                >
                  <CheckCircle2 size={15} />
                  <span>Enregistrer le profil</span>
                </button>
              </div>
            </form>
          )}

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
                      {m.status === "En attente" && (
                        <span className="badge-verified">En attente (3h)</span>
                      )}
                    </div>
                    <span className="muted small">
                      {m.email} · Index {m.handicapIndex.toFixed(1)} · {m.tier} · Code :{" "}
                      {m.pin || "1979"}
                    </span>
                  </div>
                  <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
                    {m.status === "En attente" && (
                      <button
                        type="button"
                        className="btn btn-gold small"
                        onClick={() => handleUpdateMember(m.id, { status: "Actif" })}
                      >
                        Confirmer (Activer)
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-outline small btn-icon"
                      onClick={() => setEditingMember({ ...m, pin: m.pin || "1979" })}
                    >
                      <Edit3 size={14} />
                      <span>Gérer / Modifier</span>
                    </button>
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
                    <div
                      className="row"
                      style={{ justifyContent: "flex-start", gap: 8, flexWrap: "wrap" }}
                    >
                      <span className="gallery-tag">{order.invoiceNumber}</span>
                      <strong>{order.billing.fullName}</strong>
                      <span className="muted small">({order.memberId})</span>
                    </div>
                    <div className="small">
                      {order.items.map((i) => `${i.qty}× ${i.name}`).join(" · ")}
                    </div>
                    <div className="muted small">
                      Retrait : {order.pickup.location} · {order.pickup.date} (
                      {order.pickup.timeSlot}) · {order.billing.paymentMethod}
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

      {/* TAB 3: SHOP, SERVICES & LISTING DETAIL MAINTENANCE */}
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
                <label htmlFor="adm-p-img">Visuel (preset ou téléversé)</label>
                <input
                  id="adm-p-img"
                  type="text"
                  value={prodImage}
                  onChange={(e) => setProdImage(e.target.value)}
                />
              </div>
            </div>

            <div className="row" style={{ flexWrap: "wrap", gap: 10 }}>
              <label className="btn btn-outline small btn-icon" style={{ cursor: "pointer" }}>
                <Upload size={14} />
                <span>
                  {uploadingMedia ? "Téléversement..." : "Téléverser photo / vidéo courte"}
                </span>
                <input
                  type="file"
                  accept="image/*,video/*"
                  style={{ display: "none" }}
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const res = await uploadMediaFile(f);
                    if (!res) return;
                    if (res.kind === "video") {
                      setProdVideoUrl(res.url);
                    } else {
                      setProdImage(res.url);
                    }
                  }}
                />
              </label>
              {prodVideoUrl && <span className="muted small">Vidéo jointe : {prodVideoUrl}</span>}
              <button
                type="submit"
                className="btn btn-gold btn-icon"
                style={{ marginLeft: "auto" }}
              >
                <Plus size={15} />
                <span>Ajouter au catalogue</span>
              </button>
            </div>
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
                      {isVideoMediaUrl(p.videoUrl) && (
                        <span className="badge-verified">Vidéo incluse</span>
                      )}
                    </div>
                    <div className="muted small">{p.description}</div>
                  </div>
                  <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
                    <strong style={{ color: "var(--gold)" }}>{formatFcfa(p.priceFcfa)}</strong>
                    <button
                      type="button"
                      className="btn btn-outline small btn-icon"
                      onClick={() => setEditingListing({ kind: "boutique", data: { ...p } })}
                    >
                      <Edit3 size={14} />
                      <span>Gérer / Modifier</span>
                    </button>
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
                      {isVideoMediaUrl(p.videoUrl) && (
                        <span className="badge-verified">Vidéo incluse</span>
                      )}
                    </div>
                    <div className="muted small">{p.activation}</div>
                  </div>
                  <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
                    <strong style={{ color: "var(--gold)" }}>{formatFcfa(p.priceFcfa)}</strong>
                    <button
                      type="button"
                      className="btn btn-outline small btn-icon"
                      onClick={() =>
                        setEditingListing({ kind: "partnerProduct", data: { ...p } })
                      }
                    >
                      <Edit3 size={14} />
                      <span>Gérer / Modifier</span>
                    </button>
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

          {/* Hotel Services Maintenance */}
          <div className="panel stack" style={{ gap: 14 }}>
            <h3 style={{ margin: 0 }}>
              Services Hôteliers &amp; Privilèges ({registry?.hotelServices.length ?? 0})
            </h3>
            <div className="stack">
              {(registry?.hotelServices ?? []).map((svc) => (
                <div
                  key={svc.id}
                  className="booking-item-card row"
                  style={{ flexWrap: "wrap", gap: 12 }}
                >
                  <div style={{ minWidth: 220, flex: 1 }}>
                    <div className="row" style={{ justifyContent: "flex-start", gap: 8 }}>
                      <span className="gallery-tag">{svc.category}</span>
                      <strong>{svc.title}</strong>
                      {isVideoMediaUrl(svc.videoUrl) && (
                        <span className="badge-verified">Vidéo incluse</span>
                      )}
                    </div>
                    <div className="muted small">
                      {svc.priceLabel} · {svc.privilege}
                    </div>
                  </div>
                  <div className="row" style={{ gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-outline small btn-icon"
                      onClick={() =>
                        setEditingListing({ kind: "hotelService", data: { ...svc } })
                      }
                    >
                      <Edit3 size={14} />
                      <span>Gérer / Modifier</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: NEWSLETTER & INTERNAL MEMBER MESSAGING */}
      {activeTab === "messages" && (
        <div className="stack" style={{ gap: 20 }}>
          <form onSubmit={handleSendClubMessage} className="panel stack" style={{ gap: 14 }}>
            <h3 style={{ margin: 0 }}>
              Envoyer une Newsletter E-mail ou un Message Interne
            </h3>
            <div className="grid-2">
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="adm-msg-audience">Destinataires</label>
                <select
                  id="adm-msg-audience"
                  value={msgAudience}
                  onChange={(e) => setMsgAudience(e.target.value)}
                >
                  <option value="Tous les membres">Tous les membres</option>
                  <option value="Membre Fondateur · Or">Membres Fondateurs · Or</option>
                  <option value="Membre Privilège">Membres Privilège</option>
                  <option value="Membre Résident">Membres Résident</option>
                  {(registry?.members ?? []).map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.fullName} ({m.id})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="adm-msg-channel">Canal de diffusion</label>
                <select
                  id="adm-msg-channel"
                  value={msgChannel}
                  onChange={(e) =>
                    setMsgChannel(e.target.value as ClubMessageRecord["channel"])
                  }
                >
                  <option value="Messagerie Interne + Newsletter E-mail">
                    Messagerie Interne + Newsletter E-mail
                  </option>
                  <option value="Messagerie Interne">Messagerie Interne uniquement</option>
                  <option value="Newsletter E-mail">Newsletter E-mail uniquement</option>
                </select>
              </div>
            </div>

            <div className="field" style={{ margin: 0 }}>
              <label htmlFor="adm-msg-subject">Objet du message / Newsletter</label>
              <input
                id="adm-msg-subject"
                type="text"
                placeholder="Ex : Tournoi Coupe SONAPIE · Ouverture des inscriptions"
                value={msgSubject}
                onChange={(e) => setMsgSubject(e.target.value)}
                required
              />
            </div>

            <div className="field" style={{ margin: 0 }}>
              <label htmlFor="adm-msg-body">Contenu du message</label>
              <textarea
                id="adm-msg-body"
                rows={4}
                placeholder="Rédigez votre message ou annonce pour les membres du club…"
                value={msgBody}
                onChange={(e) => setMsgBody(e.target.value)}
                style={{
                  width: "100%",
                  border: "1px solid rgba(200,159,83,0.35)",
                  borderRadius: 10,
                  padding: "12px 13px",
                  background: "#0a0b0b",
                  color: "#f5efe2",
                  fontFamily: "inherit",
                }}
                required
              />
            </div>

            <div className="row" style={{ flexWrap: "wrap", gap: 10 }}>
              <label className="btn btn-outline small btn-icon" style={{ cursor: "pointer" }}>
                <Upload size={14} />
                <span>{uploadingMedia ? "Téléversement..." : "Joindre photo / vidéo"}</span>
                <input
                  type="file"
                  accept="image/*,video/*"
                  style={{ display: "none" }}
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const res = await uploadMediaFile(f);
                    if (res) setMsgMediaUrl(res.url);
                  }}
                />
              </label>
              {msgMediaUrl && <span className="muted small">Pièce jointe : {msgMediaUrl}</span>}
              <div className="row" style={{ gap: 8, marginLeft: "auto", flexWrap: "wrap" }}>
                <a href={buildNewsletterMailtoHref()} className="btn btn-outline small btn-icon">
                  <Mail size={14} />
                  <span>Ouvrir dans Client E-mail (BCC)</span>
                </a>
                <button type="submit" className="btn btn-gold btn-icon">
                  <Send size={15} />
                  <span>Diffuser aux membres</span>
                </button>
              </div>
            </div>
          </form>

          <div className="panel stack" style={{ gap: 14 }}>
            <h3 style={{ margin: 0 }}>
              Historique des Envois ({registry?.messages.length ?? 0})
            </h3>
            <div className="stack">
              {(registry?.messages ?? []).map((m) => (
                <div
                  key={m.id}
                  className="booking-item-card row"
                  style={{ flexWrap: "wrap", gap: 12 }}
                >
                  <div className="stack" style={{ gap: 4, flex: 1, minWidth: 240 }}>
                    <div className="row" style={{ justifyContent: "flex-start", gap: 8, flexWrap: "wrap" }}>
                      <span className="gallery-tag">{m.audience}</span>
                      <span className="badge-verified">{m.channel}</span>
                    </div>
                    <strong>{m.subject}</strong>
                    <div className="muted small">{m.body}</div>
                    <div className="muted small">
                      Envoyé le {new Date(m.sentAt).toLocaleDateString("fr-FR")} · Lu par{" "}
                      {m.readBy.length} membre(s)
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline small btn-icon"
                    onClick={() => handleDeleteMessage(m.id)}
                  >
                    <Trash2 size={14} />
                    <span>Supprimer</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: TEE-TIMES & HOTEL REQUESTS */}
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
                      {booking.players} joueur{booking.players > 1 ? "s" : ""} ·{" "}
                      {booking.equipment}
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

      {/* TAB 6: PLATFORM CONTENT, NEWS & PARTNERS MAINTENANCE */}
      {activeTab === "content" && (
        <div className="stack" style={{ gap: 20 }}>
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
                <input
                  id="adm-n-thumb"
                  type="text"
                  value={newsThumbnail}
                  onChange={(e) => setNewsThumbnail(e.target.value)}
                />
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
                type="text"
                placeholder="https://my.matterport.com/show/?m=... ou /uploads/clip.mp4"
                value={newsVideoUrl}
                onChange={(e) => setNewsVideoUrl(e.target.value)}
              />
            </div>
            <div className="row" style={{ flexWrap: "wrap", gap: 10 }}>
              <label className="btn btn-outline small btn-icon" style={{ cursor: "pointer" }}>
                <Upload size={14} />
                <span>
                  {uploadingMedia ? "Téléversement..." : "Téléverser miniature / vidéo"}
                </span>
                <input
                  type="file"
                  accept="image/*,video/*"
                  style={{ display: "none" }}
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const res = await uploadMediaFile(f);
                    if (!res) return;
                    if (res.kind === "video") {
                      setNewsVideoUrl(res.url);
                    } else {
                      setNewsThumbnail(res.url);
                    }
                  }}
                />
              </label>
              <button
                type="submit"
                className="btn btn-gold btn-icon"
                style={{ marginLeft: "auto" }}
              >
                <Plus size={15} />
                <span>Publier l&apos;actualité</span>
              </button>
            </div>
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
                  <div className="row" style={{ gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-outline small btn-icon"
                      onClick={() => setEditingListing({ kind: "news", data: { ...item } })}
                    >
                      <Edit3 size={14} />
                      <span>Gérer / Modifier</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline small btn-icon"
                      onClick={() => handleDeleteNews(item.id)}
                    >
                      <Trash2 size={14} />
                      <span>Supprimer</span>
                    </button>
                  </div>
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
                    className="btn btn-outline small btn-icon"
                    onClick={() => setEditingListing({ kind: "partnerBrand", data: { ...p } })}
                  >
                    <Edit3 size={14} />
                    <span>Gérer</span>
                  </button>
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
