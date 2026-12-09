"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ArrowUpDown, Award, Medal, Trophy } from "lucide-react";
import {
  CLUB_LEADERBOARD,
  loadAdminRegistry,
  type AdminMemberRecord,
  type LeaderboardEntry,
} from "@/lib/members-club";

type RankingMode = "points" | "net" | "gross" | "handicap";

type EnrichedEntry = LeaderboardEntry & {
  avatarUrl?: string;
  tier?: string;
};

export function MembersRankingBoard() {
  const [sortBy, setSortBy] = useState<RankingMode>("points");
  const [tierFilter, setTierFilter] = useState<string>("Tous");
  const [adminMembers, setAdminMembers] = useState<AdminMemberRecord[]>([]);

  useEffect(() => {
    setAdminMembers(loadAdminRegistry().members);
  }, []);

  const enrichedEntries: EnrichedEntry[] = useMemo(() => {
    return CLUB_LEADERBOARD.map((entry) => {
      const matched = adminMembers.find(
        (m) =>
          m.id.toUpperCase().endsWith(entry.memberId.replace("PGMC-", "")) ||
          m.id.toUpperCase() === entry.memberId.toUpperCase()
      );
      return {
        ...entry,
        playerName: matched ? matched.fullName : entry.playerName,
        handicap: matched ? matched.handicapIndex : entry.handicap,
        avatarUrl: matched?.avatarUrl,
        tier: matched?.tier ?? "Membre Club",
      };
    });
  }, [adminMembers]);

  const arranged = useMemo(() => {
    const filtered =
      tierFilter === "Tous"
        ? enrichedEntries
        : enrichedEntries.filter((e) => e.tier === tierFilter);

    return [...filtered].sort((a, b) => {
      if (sortBy === "points") return b.points - a.points;
      if (sortBy === "net") return a.netScore - b.netScore || a.bestGross - b.bestGross;
      if (sortBy === "gross") return a.bestGross - b.bestGross || a.netScore - b.netScore;
      return a.handicap - b.handicap || b.points - a.points;
    });
  }, [enrichedEntries, sortBy, tierFilter]);

  function getRankBadge(idx: number) {
    if (idx === 0) return { label: "1er · Or", bg: "rgba(200,159,83,0.22)", color: "#a46d14" };
    if (idx === 1) return { label: "2e · Argent", bg: "rgba(148,163,184,0.22)", color: "#475569" };
    if (idx === 2) return { label: "3e · Bronze", bg: "rgba(180,83,9,0.16)", color: "#92400e" };
    return null;
  }

  return (
    <div className="panel luxury-panel stack" style={{ gap: 18 }}>
      <div className="row" style={{ flexWrap: "wrap", gap: 12 }}>
        <div className="row" style={{ gap: 10 }}>
          <Trophy size={20} strokeWidth={1.9} className="luxury-svg-icon" />
          <div>
            <span className="eyebrow-gold" style={{ fontSize: 10 }}>
              Tableau Officiel des Membres
            </span>
            <h3 style={{ margin: 0, fontSize: 20 }}>
              Classement &amp; Ordre du Mérite
            </h3>
          </div>
        </div>

        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          <ArrowUpDown size={14} className="luxury-svg-icon" />
          <select
            aria-label="Disposition du classement"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as RankingMode)}
            style={{
              border: "1px solid var(--line)",
              borderRadius: 10,
              padding: "7px 12px",
              fontSize: 13,
              fontWeight: 600,
              background: "white",
            }}
          >
            <option value="points">Classer par : Points (Ordre du Mérite)</option>
            <option value="net">Classer par : Score Net (meilleur)</option>
            <option value="gross">Classer par : Meilleur Brut</option>
            <option value="handicap">Classer par : Index WHS</option>
          </select>

          <select
            aria-label="Filtrer par catégorie"
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            style={{
              border: "1px solid var(--line)",
              borderRadius: 10,
              padding: "7px 12px",
              fontSize: 13,
              fontWeight: 600,
              background: "white",
            }}
          >
            <option value="Tous">Toutes catégories</option>
            <option value="Membre Fondateur · Or">Membre Fondateur · Or</option>
            <option value="Membre Privilège">Membre Privilège</option>
            <option value="Membre Résident">Membre Résident</option>
          </select>
        </div>
      </div>

      {/* Quick Ranking Arrangement Pills */}
      <div className="tee-filter-pills">
        {(
          [
            ["points", "Points Mérite"],
            ["net", "Score Net"],
            ["gross", "Score Brut"],
            ["handicap", "Index WHS"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`tee-filter-pill ${sortBy === key ? "active" : ""}`}
            onClick={() => setSortBy(key)}
          >
            {sortBy === key && <Award size={13} />}
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div style={{ overflowX: "auto" }}>
        <table className="score-table">
          <thead>
            <tr>
              <th align="left">Rang</th>
              <th align="left">Membre</th>
              <th align="left">Catégorie</th>
              <th align="center">Index WHS</th>
              <th align="center">Brut</th>
              <th align="center">Net</th>
              <th align="right">Points</th>
            </tr>
          </thead>
          <tbody>
            {arranged.map((row, index) => {
              const podium = getRankBadge(index);
              const initials = row.playerName
                .split(" ")
                .map((n) => n[0])
                .slice(0, 2)
                .join("")
                .toUpperCase();
              return (
                <tr key={row.memberId}>
                  <td>
                    {podium ? (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          background: podium.bg,
                          color: podium.color,
                          padding: "3px 9px",
                          borderRadius: 999,
                          fontSize: 11,
                          fontWeight: 800,
                          whiteSpace: "nowrap",
                        }}
                      >
                        <Medal size={12} />
                        {podium.label}
                      </span>
                    ) : (
                      <strong>#{index + 1}</strong>
                    )}
                  </td>
                  <td>
                    <div className="row" style={{ justifyContent: "flex-start", gap: 10 }}>
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: "50%",
                          overflow: "hidden",
                          position: "relative",
                          background: "#0a271d",
                          color: "#e7cf98",
                          display: "grid",
                          placeItems: "center",
                          fontSize: 11,
                          fontWeight: 800,
                          flexShrink: 0,
                          border: "1px solid rgba(200,159,83,0.55)",
                        }}
                      >
                        {row.avatarUrl ? (
                          <Image
                            src={row.avatarUrl}
                            alt={row.playerName}
                            fill
                            sizes="32px"
                            style={{ objectFit: "cover" }}
                            unoptimized={row.avatarUrl.startsWith("/uploads/")}
                          />
                        ) : (
                          <span>{initials}</span>
                        )}
                      </div>
                      <div>
                        <strong>{row.playerName}</strong>
                        <div className="muted small">{row.memberId}</div>
                      </div>
                    </div>
                  </td>
                  <td className="muted small">{row.tier}</td>
                  <td align="center">{row.handicap.toFixed(1)}</td>
                  <td align="center">{row.bestGross}</td>
                  <td align="center">{row.netScore}</td>
                  <td align="right">
                    <strong style={{ color: "var(--green)" }}>{row.points} pts</strong>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
