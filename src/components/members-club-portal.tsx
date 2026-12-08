"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  Building2,
  CalendarClock,
  Flag,
  KeyRound,
  LogIn,
  LogOut,
  Newspaper,
  Pencil,
  ShieldCheck,
  Trophy,
  UserCheck,
} from "lucide-react";
import {
  CLUB_LEADERBOARD,
  CLUB_NEWS,
  DEFAULT_MEMBER_PROFILE,
  TEE_TIME_SLOTS,
  UPCOMING_TOURNAMENTS,
  loadMemberProfile,
  loadTeeBookings,
  loadTournamentRegs,
  saveMemberProfile,
  saveTeeBookings,
  saveTournamentRegs,
  type MemberProfile,
  type TeeTimeBooking,
} from "@/lib/members-club";

type PortalTab = "profile" | "teetimes" | "tournaments" | "news";

export function MembersClubPortal({ initialTab = "profile" }: { initialTab?: PortalTab }) {
  const [activeTab, setActiveTab] = useState<PortalTab>(initialTab);
  const [profile, setProfile] = useState<MemberProfile>(DEFAULT_MEMBER_PROFILE);
  const [hydrated, setHydrated] = useState(false);

  // Sign-in portal form state
  const [loginIdentifier, setLoginIdentifier] = useState(DEFAULT_MEMBER_PROFILE.id);
  const [loginPin, setLoginPin] = useState("1979");
  const [loginError, setLoginError] = useState<string | null>(null);

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState<string | null>(null);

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

  useEffect(() => {
    setProfile(loadMemberProfile());
    setBookings(loadTeeBookings());
    setRegisteredIds(loadTournamentRegs());
    setHydrated(true);
  }, []);

  function handleMemberSignIn(e: React.FormEvent) {
    e.preventDefault();
    if (!loginIdentifier.trim() || !loginPin.trim()) {
      setLoginError("Veuillez renseigner votre identifiant membre et votre code d'accès.");
      return;
    }
    setLoginError(null);
    const updated: MemberProfile = {
      ...profile,
      id: loginIdentifier.includes("@") ? profile.id : loginIdentifier.trim().toUpperCase(),
      email: loginIdentifier.includes("@") ? loginIdentifier.trim() : profile.email,
      signedIn: true,
    };
    setProfile(updated);
    saveMemberProfile(updated);
  }

  function handleDemoSignIn() {
    const updated: MemberProfile = {
      ...DEFAULT_MEMBER_PROFILE,
      signedIn: true,
    };
    setProfile(updated);
    saveMemberProfile(updated);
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
    setEditingProfile(false);
    setProfileSavedMsg("Profil membre mis à jour.");
    setTimeout(() => setProfileSavedMsg(null), 3000);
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

  // SIGN-IN PORTAL GATE (shown before entering the Members' Space)
  if (hydrated && !profile.signedIn) {
    return (
      <div className="grid-2" style={{ alignItems: "stretch", gap: 24 }}>
        <form onSubmit={handleMemberSignIn} className="panel luxury-panel stack" style={{ gap: 16 }}>
          <div className="row">
            <span className="gallery-tag">Portail Membre Officiel</span>
            <ShieldCheck size={20} strokeWidth={1.8} className="luxury-svg-icon" />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: 24 }}>Connexion à l&apos;Espace Membre</h2>
            <p className="muted small" style={{ margin: "6px 0 0", lineHeight: 1.5 }}>
              Identifiez-vous avec votre numéro de membre ou e-mail pour accéder à votre carte
              digitale, vos réservations de départs, vos tournois et les privilèges Hôtel Président
              (SONAPIE).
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
            <label htmlFor="login-pin">Code d&apos;accès Membre</label>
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
            <button type="submit" className="btn btn-primary btn-icon" style={{ justifyContent: "center" }}>
              <LogIn size={16} strokeWidth={2} />
              <span>Accéder à mon Espace Membre</span>
            </button>
            <button
              type="button"
              className="btn btn-outline btn-icon"
              style={{ justifyContent: "center" }}
              onClick={handleDemoSignIn}
            >
              <KeyRound size={16} strokeWidth={1.8} />
              <span>Accès Rapide · Membre Démo ({DEFAULT_MEMBER_PROFILE.id})</span>
            </button>
          </div>
        </form>

        {/* Luxury Preview Card of Members' Space */}
        <div className="member-digital-card" style={{ justifyContent: "space-between" }}>
          <div className="stack" style={{ gap: 14 }}>
            <div className="member-card-top">
              <div>
                <div className="member-card-eyebrow">PRESIDENT GOLF MEMBERS CLUB</div>
                <div className="member-card-tier">Services Réservés aux Membres</div>
              </div>
              <span className="member-status-pill">Accès Privé</span>
            </div>

            <div className="stack" style={{ gap: 12, marginTop: 6 }}>
              <div className="portal-perk-row">
                <UserCheck size={18} strokeWidth={1.8} className="nav-gold-icon" />
                <div>
                  <strong>Carte &amp; Profil Membre</strong>
                  <div className="small" style={{ color: "#b7cbbf" }}>
                    Carte digitale certifiée, Index WHS et repère de départ favori
                  </div>
                </div>
              </div>
              <div className="portal-perk-row">
                <CalendarClock size={18} strokeWidth={1.8} className="nav-gold-icon" />
                <div>
                  <strong>Réservation de Départs (Tee-Times)</strong>
                  <div className="small" style={{ color: "#b7cbbf" }}>
                    Créneaux prioritaires, voiturettes électriques et caddies officiels
                  </div>
                </div>
              </div>
              <div className="portal-perk-row">
                <Trophy size={18} strokeWidth={1.8} className="nav-gold-icon" />
                <div>
                  <strong>Classement &amp; Tournois</strong>
                  <div className="small" style={{ color: "#b7cbbf" }}>
                    Ordre du Mérite du club et inscriptions en un clic
                  </div>
                </div>
              </div>
              <div className="portal-perk-row">
                <Newspaper size={18} strokeWidth={1.8} className="nav-gold-icon" />
                <div>
                  <strong>Actualités &amp; Privilèges Hôtel</strong>
                  <div className="small" style={{ color: "#b7cbbf" }}>
                    Annonces du Club House et avantages exclusifs Hôtel Président
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="row" style={{ flexWrap: "wrap", paddingTop: 10 }}>
            <Link href="/round/new" className="btn btn-gold small btn-icon">
              <Flag size={14} strokeWidth={2} />
              <span>Jouer sans compte (Scorecard)</span>
            </Link>
            <Link href="/services" className="btn btn-outline-white small btn-icon">
              <Building2 size={14} strokeWidth={2} />
              <span>Hôtel &amp; Boutique</span>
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

      {/* Portal Tab Navigation */}
      <div className="club-tabs-bar" role="tablist" aria-label="Sections Espace Membre">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "profile"}
          className={`club-tab-btn btn-icon ${activeTab === "profile" ? "active" : ""}`}
          onClick={() => setActiveTab("profile")}
        >
          <UserCheck size={16} strokeWidth={1.8} />
          <span>Carte &amp; Profil Membre</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "teetimes"}
          className={`club-tab-btn btn-icon ${activeTab === "teetimes" ? "active" : ""}`}
          onClick={() => setActiveTab("teetimes")}
        >
          <CalendarClock size={16} strokeWidth={1.8} />
          <span>Réserver un Départ</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "tournaments"}
          className={`club-tab-btn btn-icon ${activeTab === "tournaments" ? "active" : ""}`}
          onClick={() => setActiveTab("tournaments")}
        >
          <Trophy size={16} strokeWidth={1.8} />
          <span>Classement &amp; Tournois</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "news"}
          className={`club-tab-btn btn-icon ${activeTab === "news" ? "active" : ""}`}
          onClick={() => setActiveTab("news")}
        >
          <Newspaper size={16} strokeWidth={1.8} />
          <span>Actualités du Club</span>
        </button>
      </div>

      {/* TAB 1: MEMBER PROFILE & DIGITAL CARD */}
      {activeTab === "profile" && (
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

            <div className="member-card-body">
              <div className="member-card-name">{profile.fullName}</div>
              <div className="member-card-id">ID : {profile.id}</div>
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

          {/* Profile Settings / Quick Links */}
          <div className="panel stack">
            {editingProfile ? (
              <form onSubmit={handleSaveProfile} className="stack">
                <h3 style={{ margin: 0 }}>Paramètres du Profil Membre</h3>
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
                  <h3 style={{ margin: 0 }}>Privilèges &amp; Accès Rapide</h3>
                  <Award size={20} strokeWidth={1.8} className="luxury-svg-icon" />
                </div>
                <p className="muted" style={{ margin: 0 }}>
                  Votre carte digitale vous identifie au Club House, pour les départs prioritaires et
                  auprès de l&apos;Hôtel Président (gestion SONAPIE).
                </p>
                {profileSavedMsg && <div className="notice">{profileSavedMsg}</div>}
                <div className="stat-grid">
                  <div className="stat">
                    <span className="muted small">Départs réservés</span>
                    <strong>{bookings.length}</strong>
                  </div>
                  <div className="stat">
                    <span className="muted small">Tournois inscrits</span>
                    <strong>{registeredIds.length}</strong>
                  </div>
                  <div className="stat">
                    <span className="muted small">Statut Hôtel</span>
                    <strong>-25% Membre</strong>
                  </div>
                </div>
                <div className="row" style={{ flexWrap: "wrap", marginTop: 6 }}>
                  <Link href="/round/new" className="btn btn-primary btn-icon">
                    <Flag size={15} strokeWidth={2} />
                    <span>Nouvelle carte de score</span>
                  </Link>
                  <Link href="/services" className="btn btn-outline btn-icon">
                    <Building2 size={15} strokeWidth={2} />
                    <span>Hôtel &amp; Boutique</span>
                  </Link>
                </div>
              </>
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

      {/* TAB 4: CLUBHOUSE NEWS & EVENTS */}
      {activeTab === "news" && (
        <div className="grid-3">
          {CLUB_NEWS.map((item) => (
            <article key={item.id} className="panel stack">
              <div className="row">
                <span className="gallery-tag">{item.tag}</span>
                <span className="muted small">{item.date}</span>
              </div>
              <h3 style={{ margin: 0, fontSize: 18 }}>{item.title}</h3>
              <p className="muted" style={{ margin: 0, lineHeight: 1.6, fontSize: 14 }}>
                {item.summary}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
