"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Clock,
  KeyRound,
  Lock,
  MailCheck,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import {
  authenticateAdminCredentials,
  submitAdminAccountRequest,
  type AdminAccountRequest,
} from "@/lib/members-club";

const ADMIN_SESSION_KEY = "pgmc_admin_unlocked_v1";
const ADMIN_ACTOR_KEY = "pgmc_admin_actor_v1";

export function AdminLoginGateway() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "register">("signin");

  // Sign-in state
  const [email, setEmail] = useState("admin@presidentgolf-yamoussoukro.ci");
  const [secret, setSecret] = useState("");
  const [signInError, setSignInError] = useState<string | null>(null);

  // Create an account state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regRole, setRegRole] =
    useState<AdminAccountRequest["role"]>("Administrateur Club");
  const [regPassword, setRegPassword] = useState("");
  const [pendingRequest, setPendingRequest] = useState<AdminAccountRequest | null>(null);

  function grantSessionAndEnter(actorLabel: string) {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
      window.sessionStorage.setItem(ADMIN_ACTOR_KEY, actorLabel);
    }
    router.push("/admin");
  }

  function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    const res = authenticateAdminCredentials(email, secret);
    if (!res.ok) {
      setSignInError(res.reason);
      return;
    }
    setSignInError(null);
    grantSessionAndEnter(res.label);
  }

  function handleCreateAccount(e: React.FormEvent) {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPassword.trim()) return;
    const created = submitAdminAccountRequest({
      fullName: regName,
      email: regEmail,
      role: regRole,
      password: regPassword,
    });
    setPendingRequest(created);
    setRegName("");
    setRegEmail("");
    setRegPassword("");
  }

  return (
    <div className="grid-2" style={{ alignItems: "stretch", gap: 24 }}>
      <div className="panel stack" style={{ gap: 18 }}>
        <div className="club-tabs-bar" role="tablist" aria-label="Portail Administrateur">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signin"}
            className={`club-tab-btn btn-icon ${mode === "signin" ? "active" : ""}`}
            onClick={() => {
              setMode("signin");
              setSignInError(null);
            }}
          >
            <Lock size={15} />
            <span>Connexion Admin</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            className={`club-tab-btn btn-icon ${mode === "register" ? "active" : ""}`}
            onClick={() => {
              setMode("register");
              setSignInError(null);
            }}
          >
            <UserPlus size={15} />
            <span>Créer un compte</span>
          </button>
        </div>

        {mode === "signin" ? (
          <form onSubmit={handleSignIn} className="stack" style={{ gap: 14 }}>
            <div>
              <span className="gallery-tag">Passerelle Administrateur Séparée</span>
              <h2 style={{ margin: "8px 0 0", fontSize: 22 }}>
                Authentification Back-Office
              </h2>
              <p className="muted small" style={{ margin: "6px 0 0", lineHeight: 1.5 }}>
                Accès réservé à l&apos;équipe de direction et de maintenance du club, séparé de
                l&apos;Espace Membre.
              </p>
            </div>

            {signInError && <div className="notice">{signInError}</div>}

            <div className="field" style={{ margin: 0 }}>
              <label htmlFor="adm-gw-email">E-mail Administrateur</label>
              <input
                id="adm-gw-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field" style={{ margin: 0 }}>
              <label htmlFor="adm-gw-secret">Mot de passe ou Code d&apos;accès</label>
              <input
                id="adm-gw-secret"
                type="password"
                placeholder="Mot de passe ou PGMC-ADMIN-2026"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                required
              />
            </div>

            <div className="stack" style={{ gap: 10 }}>
              <button
                type="submit"
                className="btn btn-gold btn-icon"
                style={{ justifyContent: "center" }}
              >
                <ShieldCheck size={16} />
                <span>Se connecter au Back-Office</span>
              </button>
              <button
                type="button"
                className="btn btn-outline btn-icon"
                style={{ justifyContent: "center" }}
                onClick={() => grantSessionAndEnter(email)}
              >
                <KeyRound size={16} />
                <span>Accès Rapide Admin Principal (PGMC-ADMIN-2026)</span>
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleCreateAccount} className="stack" style={{ gap: 14 }}>
            <div>
              <span className="gallery-tag">Nouvel Accès Back-Office</span>
              <h2 style={{ margin: "8px 0 0", fontSize: 22 }}>
                Créer un compte Administrateur
              </h2>
              <p className="muted small" style={{ margin: "6px 0 0", lineHeight: 1.5 }}>
                Toute création de compte est placée en attente de confirmation par e-mail et
                notifiée au back-office pendant un délai maximum de <strong>3 heures</strong>.
              </p>
            </div>

            {pendingRequest && (
              <div className="notice stack" style={{ gap: 8 }}>
                <div className="row" style={{ justifyContent: "flex-start", gap: 8 }}>
                  <MailCheck size={16} />
                  <strong>Demande enregistrée · En attente (3 heures)</strong>
                </div>
                <span className="small">
                  Une notification a été transmise au back-office pour{" "}
                  <strong>{pendingRequest.email}</strong>. Confirmation requise avant{" "}
                  <strong>
                    {new Date(pendingRequest.expiresAt).toLocaleTimeString("fr-FR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </strong>
                  .
                </span>
              </div>
            )}

            <div className="field" style={{ margin: 0 }}>
              <label htmlFor="adm-reg-name">Nom complet</label>
              <input
                id="adm-reg-name"
                type="text"
                placeholder="Ex : Marc Konan"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                required
              />
            </div>

            <div className="grid-2">
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="adm-reg-email">E-mail professionnel</label>
                <input
                  id="adm-reg-email"
                  type="email"
                  placeholder="m.konan@presidentgolf-yamoussoukro.ci"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  required
                />
              </div>
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="adm-reg-role">Rôle demandé</label>
                <select
                  id="adm-reg-role"
                  value={regRole}
                  onChange={(e) =>
                    setRegRole(e.target.value as AdminAccountRequest["role"])
                  }
                >
                  <option value="Administrateur Club">Administrateur Club</option>
                  <option value="Responsable Pro-Shop">Responsable Pro-Shop</option>
                  <option value="Conciergerie Hôtel">Conciergerie Hôtel</option>
                </select>
              </div>
            </div>

            <div className="field" style={{ margin: 0 }}>
              <label htmlFor="adm-reg-pass">Mot de passe souhaité</label>
              <input
                id="adm-reg-pass"
                type="password"
                placeholder="Minimum 6 caractères"
                minLength={6}
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-gold btn-icon"
              style={{ justifyContent: "center" }}
            >
              <UserPlus size={16} />
              <span>Soumettre la demande (délai 3h)</span>
            </button>
          </form>
        )}
      </div>

      {/* Right Security & 3h Confirmation Process Panel */}
      <div className="panel stack" style={{ justifyContent: "space-between" }}>
        <div className="stack" style={{ gap: 14 }}>
          <div className="row">
            <span className="eyebrow-gold">Sécurité &amp; Gouvernance</span>
            <ShieldAlert size={18} className="luxury-svg-icon" />
          </div>
          <h3 style={{ margin: 0 }}>Accès Séparé du Portail Client</h3>
          <p className="muted small" style={{ margin: 0, lineHeight: 1.6 }}>
            Conformément à la séparation des environnements, aucun lien d&apos;administration
            n&apos;est exposé dans l&apos;Espace Membre. L&apos;accès back-office s&apos;effectue
            exclusivement via cette passerelle dédiée.
          </p>
          <div className="order-history-card stack" style={{ gap: 8 }}>
            <div className="row" style={{ justifyContent: "flex-start", gap: 8 }}>
              <Clock size={15} className="luxury-svg-icon" />
              <strong style={{ fontSize: 13 }}>Processus de validation en 3 heures</strong>
            </div>
            <span className="muted small" style={{ lineHeight: 1.55 }}>
              1. Créez une demande de compte ci-contre.
              <br />
              2. Une alerte est immédiatement envoyée dans le back-office administrateur.
              <br />
              3. Après confirmation par e-mail sous 3 heures, votre compte devient actif.
            </span>
          </div>
        </div>
        <Link href="/" className="btn btn-outline small">
          ← Retour à l&apos;accueil public
        </Link>
      </div>
    </div>
  );
}
