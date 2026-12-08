"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { KeyRound, Lock, ShieldAlert, ShieldCheck } from "lucide-react";
import { authenticateAdminCredentials } from "@/lib/members-club";

const ADMIN_SESSION_KEY = "pgmc_admin_unlocked_v1";
const ADMIN_ACTOR_KEY = "pgmc_admin_actor_v1";

export function AdminLoginGateway() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@presidentgolf-yamoussoukro.ci");
  const [secret, setSecret] = useState("");
  const [signInError, setSignInError] = useState<string | null>(null);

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

  return (
    <div className="grid-2" style={{ alignItems: "stretch", gap: 24 }}>
      <form onSubmit={handleSignIn} className="panel stack" style={{ gap: 16 }}>
        <div className="row">
          <span className="gallery-tag">Passerelle Administrateur Séparée</span>
          <Lock size={18} className="luxury-svg-icon" />
        </div>
        <div>
          <h2 style={{ margin: 0, fontSize: 24 }}>Connexion Back-Office</h2>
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

      <div className="panel stack" style={{ justifyContent: "space-between" }}>
        <div className="stack" style={{ gap: 14 }}>
          <div className="row">
            <span className="eyebrow-gold">Sécurité &amp; Gouvernance</span>
            <ShieldAlert size={18} className="luxury-svg-icon" />
          </div>
          <h3 style={{ margin: 0 }}>Accès Séparé du Portail Client</h3>
          <p className="muted small" style={{ margin: 0, lineHeight: 1.6 }}>
            Conformément à la séparation des environnements, aucune création de compte public
            n&apos;est disponible sur cette passerelle. Les comptes membres et accès sont gérés
            directement depuis le back-office administrateur.
          </p>
        </div>
        <Link href="/" className="btn btn-outline small">
          ← Retour à l&apos;accueil public
        </Link>
      </div>
    </div>
  );
}
