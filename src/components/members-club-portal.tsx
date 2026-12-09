"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Award,
  Building2,
  CalendarClock,
  Camera,
  ClipboardList,
  FileText,
  Flag,
  LogIn,
  LogOut,
  Mail,
  MailCheck,
  Newspaper,
  Pencil,
  PlayCircle,
  ShieldCheck,
  ShoppingBag,
  Trophy,
  UserCheck,
  UserPlus,
  X,
} from "lucide-react";
import {
  CLUB_LEADERBOARD,
  CLUB_NEWS,
  DEFAULT_MEMBER_PROFILE,
  TEE_TIME_SLOTS,
  UPCOMING_TOURNAMENTS,
  authenticateMemberSignIn,
  formatFcfa,
  isVideoMediaUrl,
  loadAdminRegistry,
  loadBoutiqueOrders,
  loadHotelRequests,
  loadMemberProfile,
  loadMessagesForMember,
  loadTeeBookings,
  loadTournamentRegs,
  markClubMessageRead,
  saveMemberProfile,
  saveTeeBookings,
  saveTournamentRegs,
  submitCustomerMemberSignup,
  syncMemberProfileToAdminRegistry,
  type AdminMemberRecord,
  type ClubMessageRecord,
  type ClubNewsItem,
  type MemberOrderRecord,
  type MemberProfile,
  type TeeTimeBooking,
} from "@/lib/members-club";
import { openBrandedInvoicePdf } from "@/lib/invoice-pdf";
import { getRounds } from "@/lib/round-storage";
import type { LocalRound } from "@/lib/types";
import { HotelBoutiqueHub } from "@/components/hotel-boutique-hub";

type PortalTab = "profile" | "teetimes" | "tournaments" | "services" | "news";

export function MembersClubPortal({ initialTab = "profile" }: { initialTab?: PortalTab }) {
  const [activeTab, setActiveTab] = useState<PortalTab>(initialTab);
  const [profile, setProfile] = useState<MemberProfile>(DEFAULT_MEMBER_PROFILE);
  const [hydrated, setHydrated] = useState(false);

  // Sign-in portal form state
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [loginIdentifier, setLoginIdentifier] = useState(DEFAULT_MEMBER_PROFILE.id);
  const [loginPin, setLoginPin] = useState("1979");
  const [loginError, setLoginError] = useState<string | null>(null);

  // Customer member sign-up state
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupHandicap, setSignupHandicap] = useState(18.0);
  const [signupHomeTee, setSignupHomeTee] = useState<MemberProfile["homeTee"]>("Jaunes");
  const [signupPin, setSignupPin] = useState("");
  const [pendingSignup, setPendingSignup] = useState<AdminMemberRecord | null>(null);

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Persistent user history state
  const [savedRounds, setSavedRounds] = useState<LocalRound[]>([]);
  const [hotelReqCount, setHotelReqCount] = useState(0);
  const [boutiqueOrders, setBoutiqueOrders] = useState<MemberOrderRecord[]>([]);
  const [clubNews, setClubNews] = useState<ClubNewsItem[]>(CLUB_NEWS);
  const [clubMessages, setClubMessages] = useState<ClubMessageRecord[]>([]);

  // Tee-Time booking form
  const [bookingDate, setBookingDate] = useState("2026-12-12");
  const [bookingTime, setBookingTime] = useState<string>(TEE_TIME_SLOTS[1]);
  const [bookingPlayers, setBookingPlayers] = useState(2);
  const [bookingEquipment, setBookingEquipment] = useState<TeeTimeBooking["equipment"]>("Voiturette");
  const [bookingNotes, setBookingNotes] = useState("");
  const [bookings, setBookings] = useState<TeeTimeBooking[]>([]);
  const [bookingMsg, setBookingMsg] = useState<string | null>(null);

  // Tournament registrations
  const [registeredIds, setRegisteredIds] = useState<string[]>([]);
  const [activeNewsVideoId, setActiveNewsVideoId] = useState<string | null>(null);

  function refreshMemberHistory(activeProfile?: MemberProfile) {
    setBookings(loadTeeBookings());
    setRegisteredIds(loadTournamentRegs());
    setSavedRounds(getRounds());
    setHotelReqCount(loadHotelRequests().length);
    setBoutiqueOrders(loadBoutiqueOrders());
    setClubNews(loadAdminRegistry().news);
    setClubMessages(loadMessagesForMember(activeProfile ?? profile));
  }

  useEffect(() => {
    const loaded = loadMemberProfile();
    setProfile(loaded);
    refreshMemberHistory(loaded);
    setHydrated(true);
  }, []);

  function handleMemberSignIn(e: React.FormEvent) {
    e.preventDefault();
    if (!loginIdentifier.trim() || !loginPin.trim()) {
      setLoginError("Veuillez renseigner votre identifiant membre et votre code d'accès.");
      return;
    }
    const auth = authenticateMemberSignIn(loginIdentifier, loginPin);
    if (!auth.ok) {
      setLoginError(auth.reason);
      return;
    }
    setLoginError(null);
    setProfile(auth.profile);
    saveMemberProfile(auth.profile);
    refreshMemberHistory(auth.profile);
  }

  function handleSignOut() {
    const updated = { ...profile, signedIn: false };
    setProfile(updated);
    saveMemberProfile(updated);
    setEditingProfile(false);
  }

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const updated = { ...profile, signedIn: true };
    setProfile(updated);
    saveMemberProfile(updated);
    syncMemberProfileToAdminRegistry(updated);
    setEditingProfile(false);
    setProfileSavedMsg("Profil membre mis à jour.");
    setTimeout(() => setProfileSavedMsg(null), 3000);
  }

  async function handleUploadAvatar(file: File) {
    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const json = (await res.json()) as { url?: string; kind?: string; error?: string };
      if (!res.ok || !json.url || json.kind === "video") {
        setProfileSavedMsg(json.error || "Veuillez choisir une image (JPG, PNG, WEBP).");
        return;
      }
      const updated: MemberProfile = { ...profile, avatarUrl: json.url, signedIn: true };
      setProfile(updated);
      saveMemberProfile(updated);
      syncMemberProfileToAdminRegistry(updated);
      setProfileSavedMsg("Photo de profil mise à jour.");
      setTimeout(() => setProfileSavedMsg(null), 3000);
    } catch {
      setProfileSavedMsg("Impossible de téléverser la photo.");
    } finally {
      setUploadingAvatar(false);
    }
  }

  function handleCreateBooking(e: React.FormEvent) {
    e.preventDefault();
    const next: TeeTimeBooking = {
      id: `tt-${Date.now()}`,
      date: bookingDate,
      time: bookingTime,
      players: bookingPlayers,
      equipment: bookingEquipment,
      notes: bookingNotes.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    const updated = [next, ...bookings];
    setBookings(updated);
    saveTeeBookings(updated);
    setBookingNotes("");
    setBookingMsg(`Départ confirmé pour le ${bookingDate} à ${bookingTime}.`);
    setTimeout(() => setBookingMsg(null), 4000);
  }

  function handleCancelBooking(id: string) {
    const updated = bookings.filter((b) => b.id !== id);
    setBookings(updated);
    saveTeeBookings(updated);
  }

  function handleToggleTournament(id: string) {
    const exists = registeredIds.includes(id);
    const updated = exists ? registeredIds.filter((x) => x !== id) : [...registeredIds, id];
    setRegisteredIds(updated);
    saveTournamentRegs(updated);
  }

  function handleCustomerSignup(e: React.FormEvent) {
    e.preventDefault();
    if (!signupName.trim() || !signupEmail.trim() || !signupPin.trim()) return;
    const created = submitCustomerMemberSignup({
      fullName: signupName,
      email: signupEmail,
      handicapIndex: signupHandicap,
      homeTee: signupHomeTee,
      pin: signupPin,
    });
    setPendingSignup(created);
    setSignupName("");
    setSignupEmail("");
    setSignupPin("");
  }

  // SIGN-IN PORTAL GATE (shown before entering the Members' Space)
  if (hydrated && !profile.signedIn) {
    return (
      <div className="grid-2" style={{ alignItems: "stretch", gap: 24 }}>
        <div className="panel luxury-panel stack" style={{ gap: 16 }}>
          <div className="club-tabs-bar" role="tablist" aria-label="Portail Membre">
            <button
              type="button"
              role="tab"
              aria-selected={authMode === "signin"}
              className={`club-tab-btn btn-icon ${authMode === "signin" ? "active" : ""}`}
              onClick={() => {
                setAuthMode("signin");
                setLoginError(null);
              }}
            >
              <LogIn size={15} />
              <span>Connexion</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authMode === "signup"}
              className={`club-tab-btn btn-icon ${authMode === "signup" ? "active" : ""}`}
              onClick={() => {
                setAuthMode("signup");
                setLoginError(null);
              }}
            >
              <UserPlus size={15} />
              <span>Créer un compte</span>
            </button>
          </div>

          {authMode === "signin" ? (
            <form onSubmit={handleMemberSignIn} className="stack" style={{ gap: 16 }}>
              <div className="row">
                <span className="gallery-tag">Portail Membre Officiel</span>
                <ShieldCheck size={20} strokeWidth={1.8} className="luxury-svg-icon" />
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: 24 }}>Connexion à l&apos;Espace Membre</h2>
                <p className="muted small" style={{ margin: "6px 0 0", lineHeight: 1.5 }}>
                  Connectez-vous pour retrouver votre historique persistant de parties, vos départs,
                  vos tournois et l&apos;ensemble des services Hôtel &amp; Boutique.
                </p>
              </div>

              {loginError && <div className="notice">{loginError}</div>}

              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="login-id">Identifiant Membre ou E-mail</label>
                <input
                  id="login-id"
                  type="text"
                  placeholder="PGMC-1979-042"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  required
                />
              </div>

              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="login-pin">Code d&apos;accès / Mot de passe</label>
                <input
                  id="login-pin"
                  type="password"
                  placeholder="••••"
                  value={loginPin}
                  onChange={(e) => setLoginPin(e.target.value)}
                  required
                />
              </div>

              <div className="stack" style={{ gap: 10, marginTop: 4 }}>
                <button
                  type="submit"
                  className="btn btn-primary btn-icon"
                  style={{ justifyContent: "center" }}
                >
                  <LogIn size={16} strokeWidth={2} />
                  <span>Accéder à mon Espace Membre</span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleCustomerSignup} className="stack" style={{ gap: 14 }}>
              <div className="row">
                <span className="gallery-tag">Nouvelle Adhésion Client</span>
                <UserPlus size={20} strokeWidth={1.8} className="luxury-svg-icon" />
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: 22 }}>Créer un compte Membre</h2>
                <p className="muted small" style={{ margin: "6px 0 0", lineHeight: 1.5 }}>
                  Votre demande est placée en attente de confirmation par e-mail (délai de 3
                  heures) et notifiée au secrétariat du Club.
                </p>
              </div>

              {pendingSignup && (
                <div className="notice stack" style={{ gap: 6 }}>
                  <div className="row" style={{ justifyContent: "flex-start", gap: 8 }}>
                    <MailCheck size={16} />
                    <strong>
                      Compte créé ({pendingSignup.id}) · En attente (3 heures)
                    </strong>
                  </div>
                  <span className="small">
                    Un e-mail de confirmation est requis pour{" "}
                    <strong>{pendingSignup.email}</strong> avant{" "}
                    <strong>
                      {pendingSignup.signupExpiresAt
                        ? new Date(pendingSignup.signupExpiresAt).toLocaleTimeString("fr-FR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : ""}
                    </strong>
                    . Le back-office a été notifié.
                  </span>
                </div>
              )}

              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="signup-name">Nom complet</label>
                <input
                  id="signup-name"
                  type="text"
                  placeholder="Ex : Kouamé Yao"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  required
                />
              </div>

              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="signup-email">Adresse E-mail</label>
                <input
                  id="signup-email"
                  type="email"
                  placeholder="k.yao@exemple.ci"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  required
                />
              </div>

              <div className="grid-2">
                <div className="field" style={{ margin: 0 }}>
                  <label htmlFor="signup-hcp">Index WHS</label>
                  <input
                    id="signup-hcp"
                    type="number"
                    step="0.1"
                    min="-5"
                    max="54"
                    value={signupHandicap}
                    onChange={(e) => setSignupHandicap(parseFloat(e.target.value) || 18)}
                  />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label htmlFor="signup-tee">Repère habituel</label>
                  <select
                    id="signup-tee"
                    value={signupHomeTee}
                    onChange={(e) =>
                      setSignupHomeTee(e.target.value as MemberProfile["homeTee"])
                    }
                  >
                    <option value="Blancs">Blancs</option>
                    <option value="Jaunes">Jaunes</option>
                    <option value="Bleus">Bleus</option>
                    <option value="Rouges">Rouges</option>
                  </select>
                </div>
              </div>

              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="signup-pin">Mot de passe / Code d&apos;accès souhaité</label>
                <input
                  id="signup-pin"
                  type="password"
                  minLength={4}
                  placeholder="Minimum 4 caractères"
                  value={signupPin}
                  onChange={(e) => setSignupPin(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-gold btn-icon"
                style={{ justifyContent: "center" }}
              >
                <UserPlus size={16} />
                <span>Créer mon compte (confirmation 3h)</span>
              </button>
            </form>
          )}
        </div>

        {/* Luxury Preview Card of Members' Space */}
        <div className="member-digital-card" style={{ justifyContent: "space-between" }}>
          <div className="stack" style={{ gap: 14 }}>
            <div className="member-card-top">
              <div>
                <div className="member-card-eyebrow">PRESIDENT GOLF MEMBERS CLUB</div>
                <div className="member-card-tier">Écosystème Complet &amp; Historique Persistant</div>
              </div>
              <span className="member-status-pill">Accès Privé</span>
            </div>

            <div className="stack" style={{ gap: 10, marginTop: 4 }}>
              <div className="portal-perk-row">
                <UserCheck size={18} strokeWidth={1.8} className="nav-gold-icon" />
                <div>
                  <strong>Carte, Profil &amp; Historique</strong>
                  <div className="small" style={{ color: "#b7cbbf" }}>
                    Carte digitale, Index WHS et historique de vos parties enregistrées
                  </div>
                </div>
              </div>
              <div className="portal-perk-row">
                <CalendarClock size={18} strokeWidth={1.8} className="nav-gold-icon" />
                <div>
                  <strong>Départs &amp; Tournois</strong>
                  <div className="small" style={{ color: "#b7cbbf" }}>
                    Réservations de tee-times, inscriptions aux tournois et Ordre du Mérite
                  </div>
                </div>
              </div>
              <div className="portal-perk-row">
                <Building2 size={18} strokeWidth={1.8} className="nav-gold-icon" />
                <div>
                  <strong>Hôtel &amp; Boutique Pro-Shop</strong>
                  <div className="small" style={{ color: "#b7cbbf" }}>
                    Visite des chambres, réservations Hôtel Président, boutique et partenaires
                  </div>
                </div>
              </div>
              <div className="portal-perk-row">
                <Newspaper size={18} strokeWidth={1.8} className="nav-gold-icon" />
                <div>
                  <strong>Actualités du Club</strong>
                  <div className="small" style={{ color: "#b7cbbf" }}>
                    Annonces du Club House et événements de la saison
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="row" style={{ flexWrap: "wrap", paddingTop: 10 }}>
            <Link href="/round/new" className="btn btn-gold small btn-icon">
              <Flag size={14} strokeWidth={2} />
              <span>Continuer en Visiteur (Scorecard)</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="stack" style={{ gap: 24 }}>
      {/* Signed-in Member Bar */}
      <div className="panel row" style={{ flexWrap: "wrap", padding: "12px 18px", background: "#f7faf8" }}>
        <div className="row" style={{ gap: 10 }}>
          <ShieldCheck size={18} strokeWidth={2} className="luxury-svg-icon" />
          <div>
            <strong>{profile.fullName}</strong>{" "}
            <span className="muted small">· {profile.id} · {profile.tier}</span>
          </div>
        </div>
        <button type="button" className="btn btn-outline small btn-icon" onClick={handleSignOut}>
          <LogOut size={14} strokeWidth={2} />
          <span>Se déconnecter</span>
        </button>
      </div>

      {/* Unified Ecosystem Tab Navigation */}
      <div className="club-tabs-bar" role="tablist" aria-label="Sections Espace Membre">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "profile"}
          className={`club-tab-btn btn-icon ${activeTab === "profile" ? "active" : ""}`}
          onClick={() => {
            refreshMemberHistory();
            setActiveTab("profile");
          }}
        >
          <UserCheck size={16} strokeWidth={1.8} />
          <span>Profil &amp; Historique</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "teetimes"}
          className={`club-tab-btn btn-icon ${activeTab === "teetimes" ? "active" : ""}`}
          onClick={() => setActiveTab("teetimes")}
        >
          <CalendarClock size={16} strokeWidth={1.8} />
          <span>Départs</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "tournaments"}
          className={`club-tab-btn btn-icon ${activeTab === "tournaments" ? "active" : ""}`}
          onClick={() => setActiveTab("tournaments")}
        >
          <Trophy size={16} strokeWidth={1.8} />
          <span>Tournois &amp; Classement</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "services"}
          className={`club-tab-btn btn-icon ${activeTab === "services" ? "active" : ""}`}
          onClick={() => setActiveTab("services")}
        >
          <Building2 size={16} strokeWidth={1.8} />
          <span>Hôtel &amp; Boutique</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "news"}
          className={`club-tab-btn btn-icon ${activeTab === "news" ? "active" : ""}`}
          onClick={() => setActiveTab("news")}
        >
          <Newspaper size={16} strokeWidth={1.8} />
          <span>Actualités</span>
        </button>
      </div>

      {/* TAB 1: MEMBER PROFILE, DIGITAL CARD & PERSISTENT HISTORY */}
      {activeTab === "profile" && (
        <div className="stack" style={{ gap: 24 }}>
          <div className="grid-2" style={{ alignItems: "start" }}>
            {/* Digital Membership Card */}
            <div className="member-digital-card">
              <div className="member-card-top">
                <div>
                  <div className="member-card-eyebrow">PRESIDENT GOLF MEMBERS CLUB</div>
                  <div className="member-card-tier">{profile.tier}</div>
                </div>
                <span className="member-status-pill">● Membre Actif</span>
              </div>

              <div className="member-card-body row" style={{ justifyContent: "flex-start", gap: 16 }}>
                <div
                  style={{
                    width: 62,
                    height: 62,
                    borderRadius: "50%",
                    border: "2px solid rgba(231, 207, 152, 0.75)",
                    background: "rgba(231, 207, 152, 0.14)",
                    overflow: "hidden",
                    position: "relative",
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                    color: "#e7cf98",
                    fontWeight: 800,
                    fontSize: 20,
                  }}
                >
                  {profile.avatarUrl ? (
                    <Image
                      src={profile.avatarUrl}
                      alt={profile.fullName}
                      fill
                      sizes="62px"
                      style={{ objectFit: "cover" }}
                      unoptimized={profile.avatarUrl.startsWith("/uploads/")}
                    />
                  ) : (
                    <span>
                      {profile.fullName
                        .split(" ")
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <div className="member-card-name">{profile.fullName}</div>
                  <div className="member-card-id">ID : {profile.id}</div>
                </div>
              </div>

              <div className="member-card-metrics">
                <div className="member-metric">
                  <span>Index WHS</span>
                  <strong>{profile.handicapIndex.toFixed(1)}</strong>
                </div>
                <div className="member-metric">
                  <span>Départ Habituel</span>
                  <strong>{profile.homeTee}</strong>
                </div>
                <div className="member-metric">
                  <span>Membre Depuis</span>
                  <strong>{profile.memberSince}</strong>
                </div>
                <div className="member-metric">
                  <span>Validité</span>
                  <strong>{profile.validThru}</strong>
                </div>
              </div>

              <div className="member-card-actions">
                <button
                  type="button"
                  className="btn btn-gold small btn-icon"
                  onClick={() => setEditingProfile(!editingProfile)}
                >
                  <Pencil size={14} strokeWidth={2} />
                  <span>{editingProfile ? "Fermer l'édition" : "Modifier le profil"}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-outline-white small btn-icon"
                  onClick={handleSignOut}
                >
                  <LogOut size={14} strokeWidth={2} />
                  <span>Déconnexion</span>
                </button>
              </div>
            </div>

            {/* Profile Settings / Persistent Activity Summary */}
            <div className="panel stack">
              {editingProfile ? (
                <form onSubmit={handleSaveProfile} className="stack">
                  <h3 style={{ margin: 0 }}>Paramètres du Profil Membre</h3>
                  <div className="row" style={{ justifyContent: "flex-start", gap: 12, flexWrap: "wrap" }}>
                    <label className="btn btn-outline small btn-icon" style={{ cursor: "pointer" }}>
                      <Camera size={14} />
                      <span>
                        {uploadingAvatar ? "Téléversement..." : "Téléverser une photo de profil"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (f) await handleUploadAvatar(f);
                        }}
                      />
                    </label>
                    {profile.avatarUrl && (
                      <button
                        type="button"
                        className="btn btn-outline small"
                        onClick={() => {
                          const updated = { ...profile, avatarUrl: undefined, signedIn: true };
                          setProfile(updated);
                          saveMemberProfile(updated);
                          syncMemberProfileToAdminRegistry(updated);
                        }}
                      >
                        Retirer la photo
                      </button>
                    )}
                  </div>
                  <div className="field">
                    <label htmlFor="member-name">Nom complet</label>
                    <input
                      id="member-name"
                      type="text"
                      value={profile.fullName}
                      onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="member-email">Email membre</label>
                    <input
                      id="member-email"
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid-2">
                    <div className="field">
                      <label htmlFor="member-hcp">Index Handicap (WHS)</label>
                      <input
                        id="member-hcp"
                        type="number"
                        step="0.1"
                        min="-5"
                        max="54"
                        value={profile.handicapIndex}
                        onChange={(e) =>
                          setProfile({ ...profile, handicapIndex: parseFloat(e.target.value) || 0 })
                        }
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="member-tee">Repère de départ</label>
                      <select
                        id="member-tee"
                        value={profile.homeTee}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            homeTee: e.target.value as MemberProfile["homeTee"],
                          })
                        }
                      >
                        <option value="Blancs">Blancs (6 015 m)</option>
                        <option value="Jaunes">Jaunes (5 680 m)</option>
                        <option value="Bleus">Bleus (5 221 m)</option>
                        <option value="Rouges">Rouges (5 107 m)</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary">
                    Enregistrer les modifications
                  </button>
                </form>
              ) : (
                <>
                  <div className="row">
                    <h3 style={{ margin: 0 }}>Synthèse &amp; Historique Persistant</h3>
                    <Award size={20} strokeWidth={1.8} className="luxury-svg-icon" />
                  </div>
                  <p className="muted" style={{ margin: 0 }}>
                    Toutes vos parties, réservations de départs, inscriptions aux tournois, demandes
                    Hôtel Président et commandes Pro-Shop sont sauvegardées pour votre profil.
                  </p>
                  {profileSavedMsg && <div className="notice">{profileSavedMsg}</div>}
                  <div className="stat-grid">
                    <div className="stat">
                      <span className="muted small">Parties jouées</span>
                      <strong>{savedRounds.length}</strong>
                    </div>
                    <div className="stat">
                      <span className="muted small">Départs / Tournois</span>
                      <strong>
                        {bookings.length} / {registeredIds.length}
                      </strong>
                    </div>
                    <div className="stat">
                      <span className="muted small">Hôtel / Boutique</span>
                      <strong>
                        {hotelReqCount} / {boutiqueOrders.length}
                      </strong>
                    </div>
                  </div>
                  <div className="row" style={{ flexWrap: "wrap", marginTop: 6 }}>
                    <Link href="/round/new" className="btn btn-primary btn-icon">
                      <Flag size={15} strokeWidth={2} />
                      <span>Nouvelle carte de score</span>
                    </Link>
                    <button
                      type="button"
                      className="btn btn-outline btn-icon"
                      onClick={() => setActiveTab("services")}
                    >
                      <Building2 size={15} strokeWidth={2} />
                      <span>Ouvrir Hôtel &amp; Boutique</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Persistent Golf Round History */}
          <div className="panel stack">
            <div className="row" style={{ flexWrap: "wrap" }}>
              <div className="row" style={{ gap: 8 }}>
                <ClipboardList size={18} strokeWidth={1.9} className="luxury-svg-icon" />
                <h3 style={{ margin: 0 }}>Historique de mes Parties ({savedRounds.length})</h3>
              </div>
              <Link href="/round" className="btn btn-outline small">
                Gérer toutes mes cartes
              </Link>
            </div>

            {savedRounds.length === 0 ? (
              <p className="muted" style={{ margin: 0 }}>
                Aucune carte de score enregistrée sur cet appareil pour le moment. Démarrez une
                partie pour alimenter automatiquement votre historique membre.
              </p>
            ) : (
              <div className="grid-2">
                {savedRounds.slice(0, 6).map((r) => (
                  <div key={r.id} className="booking-item-card row" style={{ flexWrap: "wrap" }}>
                    <div>
                      <strong>
                        Départs {r.teeCode === "WHITE" ? "Blancs" : r.teeCode === "YELLOW" ? "Jaunes" : r.teeCode === "BLUE" ? "Bleus" : "Rouges"} · {r.players.length} joueur
                        {r.players.length > 1 ? "s" : ""}
                      </strong>
                      <div className="muted small">
                        {new Date(r.createdAt).toLocaleDateString("fr-FR")} ·{" "}
                        {r.status === "SUBMITTED" ? "Validée" : "En cours"}
                      </div>
                    </div>
                    <Link
                      href={r.status === "SUBMITTED" ? `/round/${r.id}/summary` : `/round/${r.id}`}
                      className="btn btn-outline small"
                    >
                      {r.status === "SUBMITTED" ? "Voir résumé" : "Reprendre"}
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Account Purchase History & Branded PDF Invoices */}
          <div className="panel stack">
            <div className="row" style={{ flexWrap: "wrap" }}>
              <div className="row" style={{ gap: 8 }}>
                <ShoppingBag size={18} strokeWidth={1.9} className="luxury-svg-icon" />
                <h3 style={{ margin: 0 }}>
                  Historique des Achats &amp; Factures ({boutiqueOrders.length})
                </h3>
              </div>
              <button
                type="button"
                className="btn btn-outline small"
                onClick={() => setActiveTab("services")}
              >
                Commander au Pro-Shop
              </button>
            </div>

            {boutiqueOrders.length === 0 ? (
              <p className="muted" style={{ margin: 0 }}>
                Aucun achat Pro-Shop ou Partenaire enregistré pour le moment. Vos factures PDF et
                suivis de retrait apparaîtront ici.
              </p>
            ) : (
              <div className="order-history-grid">
                {boutiqueOrders.map((ord) => (
                  <div key={ord.id} className="order-history-card">
                    <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
                      <div className="row" style={{ gap: 8 }}>
                        <span className="gallery-tag">{ord.invoiceNumber}</span>
                        <span className="badge-verified">{ord.pickup.status}</span>
                      </div>
                      <span className="muted small">
                        {new Date(ord.createdAt).toLocaleDateString("fr-FR")}
                      </span>
                    </div>
                    <strong style={{ fontSize: 13, color: "#eae4d7", lineHeight: 1.45 }}>
                      {ord.items.map((i) => `${i.qty}× ${i.name}`).join(" · ")}
                    </strong>
                    <div className="muted small">
                      Retrait : {ord.pickup.location} · {ord.pickup.date} ({ord.pickup.timeSlot}) ·{" "}
                      {ord.billing.paymentMethod}
                    </div>
                    <div className="order-history-footer">
                      <strong style={{ color: "var(--gold)", fontSize: 15 }}>
                        {formatFcfa(ord.totalFcfa)}
                      </strong>
                      <button
                        type="button"
                        className="btn btn-gold small btn-icon"
                        onClick={() => openBrandedInvoicePdf(ord)}
                      >
                        <FileText size={14} strokeWidth={2} />
                        <span>Facture PDF</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Club Internal Messaging & Newsletters Inbox */}
          <div className="panel stack">
            <div className="row" style={{ flexWrap: "wrap" }}>
              <div className="row" style={{ gap: 8 }}>
                <Mail size={18} strokeWidth={1.9} className="luxury-svg-icon" />
                <h3 style={{ margin: 0 }}>
                  Messagerie &amp; Newsletters du Club ({clubMessages.length})
                </h3>
              </div>
              <span className="badge-verified">
                {clubMessages.filter((m) => !m.readBy.includes(profile.id)).length} non lu(s)
              </span>
            </div>

            {clubMessages.length === 0 ? (
              <p className="muted" style={{ margin: 0 }}>
                Aucun message ou newsletter pour votre profil pour le moment.
              </p>
            ) : (
              <div className="stack">
                {clubMessages.map((msg) => {
                  const isRead = msg.readBy.includes(profile.id);
                  return (
                    <div key={msg.id} className="order-history-card">
                      <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
                        <div className="row" style={{ gap: 8 }}>
                          <span className="gallery-tag">{msg.channel}</span>
                          {!isRead && <span className="badge-verified">Nouveau</span>}
                        </div>
                        <span className="muted small">
                          {new Date(msg.sentAt).toLocaleDateString("fr-FR")}
                        </span>
                      </div>
                      <strong style={{ color: "#e7cf98" }}>{msg.subject}</strong>
                      <p className="muted small" style={{ margin: 0, lineHeight: 1.55 }}>
                        {msg.body}
                      </p>
                      {msg.mediaUrl && isVideoMediaUrl(msg.mediaUrl) && (
                        <video
                          src={msg.mediaUrl}
                          controls
                          muted
                          playsInline
                          style={{ width: "100%", maxHeight: 240, borderRadius: 10 }}
                        />
                      )}
                      {!isRead && (
                        <div className="order-history-footer">
                          <span className="muted small">Message officiel Club House</span>
                          <button
                            type="button"
                            className="btn btn-outline small"
                            onClick={() => {
                              markClubMessageRead(msg.id, profile.id);
                              setClubMessages(loadMessagesForMember(profile));
                            }}
                          >
                            Marquer comme lu
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: TEE-TIME BOOKING */}
      {activeTab === "teetimes" && (
        <div className="grid-2" style={{ alignItems: "start" }}>
          <form onSubmit={handleCreateBooking} className="panel stack">
            <h3 style={{ margin: 0 }}>Réserver un Créneau de Départ (Tee-Time)</h3>
            <p className="muted small" style={{ margin: 0 }}>
              Départs depuis le Trou n°1 · Club House Roger Taillibert.
            </p>

            {bookingMsg && <div className="notice">{bookingMsg}</div>}

            <div className="grid-2">
              <div className="field">
                <label htmlFor="tt-date">Date souhaitée</label>
                <input
                  id="tt-date"
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="tt-players">Nombre de joueurs</label>
                <select
                  id="tt-players"
                  value={bookingPlayers}
                  onChange={(e) => setBookingPlayers(Number(e.target.value))}
                >
                  <option value={1}>1 joueur</option>
                  <option value={2}>2 joueurs</option>
                  <option value={3}>3 joueurs</option>
                  <option value={4}>4 joueurs (Partie complète)</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label>Horaire disponible</label>
              <div className="slot-grid">
                {TEE_TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`slot-chip ${bookingTime === slot ? "active" : ""}`}
                    onClick={() => setBookingTime(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label htmlFor="tt-equip">Équipement &amp; Accompagnement</label>
              <select
                id="tt-equip"
                value={bookingEquipment}
                onChange={(e) =>
                  setBookingEquipment(e.target.value as TeeTimeBooking["equipment"])
                }
              >
                <option value="Voiturette">Voiturette électrique</option>
                <option value="Caddie">Caddie officiel du club</option>
                <option value="À pied">Parcours à pied (chariot)</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="tt-notes">Précisions (invités, location de clubs…)</label>
              <input
                id="tt-notes"
                type="text"
                placeholder="Ex : 1 invité externe, départ des Blancs"
                value={bookingNotes}
                onChange={(e) => setBookingNotes(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary">
              Confirmer la réservation
            </button>
          </form>

          <div className="panel stack">
            <h3 style={{ margin: 0 }}>Mes Départs Réservés ({bookings.length})</h3>
            {bookings.length === 0 ? (
              <p className="muted" style={{ margin: 0 }}>
                Aucun départ enregistré pour le moment. Sélectionnez un horaire à gauche pour
                réserver votre partie.
              </p>
            ) : (
              <div className="stack">
                {bookings.map((b) => (
                  <div key={b.id} className="booking-item-card">
                    <div className="row">
                      <div>
                        <strong>
                          {b.date} · {b.time}
                        </strong>
                        <div className="muted small">
                          {b.players} joueur{b.players > 1 ? "s" : ""} · {b.equipment}
                        </div>
                        {b.notes && <div className="muted small">{b.notes}</div>}
                      </div>
                      <button
                        type="button"
                        className="btn btn-outline small"
                        onClick={() => handleCancelBooking(b.id)}
                      >
                        Annuler
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Account Purchase History & Branded PDF Invoices */}
          <div className="panel stack">
            <div className="row" style={{ flexWrap: "wrap" }}>
              <div className="row" style={{ gap: 8 }}>
                <ShoppingBag size={18} strokeWidth={1.9} className="luxury-svg-icon" />
                <h3 style={{ margin: 0 }}>
                  Historique des Achats &amp; Factures ({boutiqueOrders.length})
                </h3>
              </div>
              <button
                type="button"
                className="btn btn-outline small"
                onClick={() => setActiveTab("services")}
              >
                Commander au Pro-Shop
              </button>
            </div>

            {boutiqueOrders.length === 0 ? (
              <p className="muted" style={{ margin: 0 }}>
                Aucun achat Pro-Shop ou Partenaire enregistré pour le moment. Vos factures PDF et
                suivis de retrait apparaîtront ici.
              </p>
            ) : (
              <div className="order-history-grid">
                {boutiqueOrders.map((ord) => (
                  <div key={ord.id} className="order-history-card">
                    <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
                      <div className="row" style={{ gap: 8 }}>
                        <span className="gallery-tag">{ord.invoiceNumber}</span>
                        <span className="badge-verified">{ord.pickup.status}</span>
                      </div>
                      <span className="muted small">
                        {new Date(ord.createdAt).toLocaleDateString("fr-FR")}
                      </span>
                    </div>
                    <strong style={{ fontSize: 13, color: "#eae4d7", lineHeight: 1.45 }}>
                      {ord.items.map((i) => `${i.qty}× ${i.name}`).join(" · ")}
                    </strong>
                    <div className="muted small">
                      Retrait : {ord.pickup.location} · {ord.pickup.date} ({ord.pickup.timeSlot}) ·{" "}
                      {ord.billing.paymentMethod}
                    </div>
                    <div className="order-history-footer">
                      <strong style={{ color: "var(--gold)", fontSize: 15 }}>
                        {formatFcfa(ord.totalFcfa)}
                      </strong>
                      <button
                        type="button"
                        className="btn btn-gold small btn-icon"
                        onClick={() => openBrandedInvoicePdf(ord)}
                      >
                        <FileText size={14} strokeWidth={2} />
                        <span>Facture PDF</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Club Internal Messaging & Newsletters Inbox */}
          <div className="panel stack">
            <div className="row" style={{ flexWrap: "wrap" }}>
              <div className="row" style={{ gap: 8 }}>
                <Mail size={18} strokeWidth={1.9} className="luxury-svg-icon" />
                <h3 style={{ margin: 0 }}>
                  Messagerie &amp; Newsletters du Club ({clubMessages.length})
                </h3>
              </div>
              <span className="badge-verified">
                {clubMessages.filter((m) => !m.readBy.includes(profile.id)).length} non lu(s)
              </span>
            </div>

            {clubMessages.length === 0 ? (
              <p className="muted" style={{ margin: 0 }}>
                Aucun message ou newsletter pour votre profil pour le moment.
              </p>
            ) : (
              <div className="stack">
                {clubMessages.map((msg) => {
                  const isRead = msg.readBy.includes(profile.id);
                  return (
                    <div key={msg.id} className="order-history-card">
                      <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
                        <div className="row" style={{ gap: 8 }}>
                          <span className="gallery-tag">{msg.channel}</span>
                          {!isRead && <span className="badge-verified">Nouveau</span>}
                        </div>
                        <span className="muted small">
                          {new Date(msg.sentAt).toLocaleDateString("fr-FR")}
                        </span>
                      </div>
                      <strong style={{ color: "#e7cf98" }}>{msg.subject}</strong>
                      <p className="muted small" style={{ margin: 0, lineHeight: 1.55 }}>
                        {msg.body}
                      </p>
                      {msg.mediaUrl && isVideoMediaUrl(msg.mediaUrl) && (
                        <video
                          src={msg.mediaUrl}
                          controls
                          muted
                          playsInline
                          style={{ width: "100%", maxHeight: 240, borderRadius: 10 }}
                        />
                      )}
                      {!isRead && (
                        <div className="order-history-footer">
                          <span className="muted small">Message officiel Club House</span>
                          <button
                            type="button"
                            className="btn btn-outline small"
                            onClick={() => {
                              markClubMessageRead(msg.id, profile.id);
                              setClubMessages(loadMessagesForMember(profile));
                            }}
                          >
                            Marquer comme lu
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: LEADERBOARD & TOURNAMENTS */}
      {activeTab === "tournaments" && (
        <div className="stack" style={{ gap: 24 }}>
          {/* Upcoming Tournaments */}
          <div className="panel stack">
            <div className="row" style={{ flexWrap: "wrap" }}>
              <div>
                <h3 style={{ margin: 0 }}>Calendrier des Tournois Officiels</h3>
                <p className="muted small" style={{ margin: "4px 0 0" }}>
                  Inscrivez-vous en un clic avec votre numéro de membre {profile.id}.
                </p>
              </div>
              <span className="badge-verified">{registeredIds.length} inscription(s)</span>
            </div>

            <div className="grid-3">
              {UPCOMING_TOURNAMENTS.map((t) => {
                const isRegistered = registeredIds.includes(t.id);
                return (
                  <div key={t.id} className="tournament-card">
                    <span className="gallery-tag">{t.sponsor}</span>
                    <h4 style={{ margin: "6px 0 4px" }}>{t.title}</h4>
                    <div className="muted small">{t.date}</div>
                    <div className="small" style={{ marginTop: 8 }}>
                      <strong>Format :</strong> {t.format}
                    </div>
                    <div className="small">
                      <strong>Catégorie :</strong> {t.category}
                    </div>
                    <div className="small muted" style={{ marginBottom: 12 }}>
                      Places restantes : {isRegistered ? Math.max(0, t.spotsLeft - 1) : t.spotsLeft}
                    </div>
                    <button
                      type="button"
                      className={`btn small ${isRegistered ? "btn-outline" : "btn-primary"}`}
                      onClick={() => handleToggleTournament(t.id)}
                    >
                      {isRegistered ? "✓ Inscrit (Annuler)" : "S'inscrire au tournoi"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Club Leaderboard */}
          <div className="panel stack">
            <div className="row" style={{ flexWrap: "wrap" }}>
              <div>
                <h3 style={{ margin: 0 }}>Classement Officiel du Club (Ordre du Mérite)</h3>
                <p className="muted small" style={{ margin: "4px 0 0" }}>
                  Saison en cours · Parcours 18 Trous PAR 72
                </p>
              </div>
              <Link href="/round" className="btn btn-outline small">
                Voir mes cartes
              </Link>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table className="score-table">
                <thead>
                  <tr>
                    <th align="left">Rang</th>
                    <th align="left">Joueur</th>
                    <th align="left">ID Membre</th>
                    <th align="center">Index</th>
                    <th align="center">Meilleur Brut</th>
                    <th align="center">Net</th>
                    <th align="right">Points</th>
                  </tr>
                </thead>
                <tbody>
                  {CLUB_LEADERBOARD.map((row) => (
                    <tr key={row.memberId}>
                      <td>
                        <strong>#{row.rank}</strong>
                      </td>
                      <td>
                        <strong>{row.playerName}</strong>
                      </td>
                      <td className="muted">{row.memberId}</td>
                      <td align="center">{row.handicap.toFixed(1)}</td>
                      <td align="center">{row.bestGross}</td>
                      <td align="center">{row.netScore}</td>
                      <td align="right">
                        <strong>{row.points} pts</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: UNIFIED HÔTEL & BOUTIQUE ECOSYSTEM */}
      {activeTab === "services" && <HotelBoutiqueHub />}

      {/* TAB 5: CLUBHOUSE NEWS & EVENTS (WITH THUMBNAILS & VIDEO FEATURES) */}
      {activeTab === "news" && (
        <div className="grid-3">
          {clubNews.map((item) => {
            const isPlayingVideo = activeNewsVideoId === item.id && item.videoEmbedUrl;
            return (
              <article key={item.id} className="panel stack">
                {isPlayingVideo ? (
                  <div className="stack" style={{ gap: 8 }}>
                    <div className="news-video-frame">
                      {isVideoMediaUrl(item.videoEmbedUrl) ? (
                        <video
                          src={item.videoEmbedUrl}
                          controls
                          autoPlay
                          playsInline
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        <iframe
                          src={item.videoEmbedUrl}
                          title={item.videoLabel || item.title}
                          allow="autoplay; fullscreen; xr-spatial-tracking"
                          allowFullScreen
                          loading="lazy"
                        />
                      )}
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline small btn-icon"
                      onClick={() => setActiveNewsVideoId(null)}
                    >
                      <X size={14} strokeWidth={2} />
                      <span>Fermer la vidéo</span>
                    </button>
                  </div>
                ) : (
                  <div className="news-media-wrap">
                    <Image
                      src={item.thumbnail}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="gallery-img"
                    />
                    {item.videoEmbedUrl && (
                      <button
                        type="button"
                        className="news-video-pill"
                        onClick={() => setActiveNewsVideoId(item.id)}
                      >
                        <PlayCircle size={14} strokeWidth={2} />
                        <span>
                          {item.videoLabel || "Voir la vidéo"}
                          {item.videoDuration ? ` · ${item.videoDuration}` : ""}
                        </span>
                      </button>
                    )}
                  </div>
                )}

                <div className="row">
                  <span className="gallery-tag">{item.tag}</span>
                  <span className="muted small">{item.date}</span>
                </div>
                <h3 style={{ margin: 0, fontSize: 18 }}>{item.title}</h3>
                <p className="muted" style={{ margin: 0, lineHeight: 1.6, fontSize: 14 }}>
                  {item.summary}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
