export type MemberProfile = {
  id: string;
  fullName: string;
  email: string;
  handicapIndex: number;
  tier: "Membre Fondateur · Or" | "Membre Privilège" | "Membre Résident";
  homeTee: "Blancs" | "Jaunes" | "Bleus" | "Rouges";
  memberSince: string;
  validThru: string;
  signedIn: boolean;
  avatarUrl?: string;
};

export type TeeTimeBooking = {
  id: string;
  date: string;
  time: string;
  players: number;
  equipment: "Voiturette" | "Caddie" | "À pied";
  notes?: string;
  createdAt: string;
};

export type TournamentItem = {
  id: string;
  title: string;
  date: string;
  format: string;
  category: string;
  spotsLeft: number;
  sponsor: string;
};

export type LeaderboardEntry = {
  rank: number;
  playerName: string;
  memberId: string;
  handicap: number;
  bestGross: number;
  netScore: number;
  points: number;
};

export type ClubNewsItem = {
  id: string;
  tag: string;
  date: string;
  title: string;
  summary: string;
  thumbnail: string;
  videoLabel?: string;
  videoDuration?: string;
  videoEmbedUrl?: string;
};

export type HotelServiceItem = {
  id: string;
  category: "Hébergement" | "Bien-être" | "Gastronomie" | "Transfert";
  title: string;
  description: string;
  privilege: string;
  priceLabel: string;
  image: string;
  videoUrl?: string;
  active?: boolean;
};

export type BoutiqueProduct = {
  id: string;
  category: "Textile" | "Équipement" | "Accessoires";
  name: string;
  description: string;
  priceFcfa: number;
  badge?: string;
  image: string;
  videoUrl?: string;
  active?: boolean;
};

export type HotelRoomTour = {
  id: string;
  title: string;
  subtitle: string;
  matterportUrl: string;
};

export type PartnerDemoItem = {
  id: string;
  category: string;
  title: string;
  activation: string;
  icon: string;
  image: string;
  videoUrl?: string;
  priceFcfa: number;
  badge?: string;
  active?: boolean;
};

export type PartnerBrand = {
  id: string;
  name: string;
  sector: string;
  tagline: string;
  monogram: string;
  logo: string;
  redirectUrl: string;
  active: boolean;
};

export type HotelBookingRequest = {
  id: string;
  serviceId: string;
  serviceTitle: string;
  date: string;
  guests: number;
  notes?: string;
  createdAt: string;
};

export const DEFAULT_MEMBER_PROFILE: MemberProfile = {
  id: "PGMC-1979-042",
  fullName: "Koffi Kouassi",
  email: "k.kouassi@presidentgolf-yamoussoukro.ci",
  handicapIndex: 11.4,
  tier: "Membre Fondateur · Or",
  homeTee: "Blancs",
  memberSince: "2019",
  validThru: "12/2027",
  signedIn: false,
};

export const TEE_TIME_SLOTS = [
  "07:15",
  "08:00",
  "08:45",
  "09:30",
  "10:30",
  "14:00",
  "15:00",
  "16:00",
] as const;

export const UPCOMING_TOURNAMENTS: TournamentItem[] = [
  {
    id: "coupe-sonapie-2026",
    title: "Coupe du Président · Trophée SONAPIE",
    date: "Samedi 19 Décembre 2026",
    format: "Stroke Play & Stableford · 18 Trous",
    category: "1ère & 2ème Séries",
    spotsLeft: 14,
    sponsor: "SONAPIE · Hôtel Président",
  },
  {
    id: "trophee-mille-lacs",
    title: "Trophée des Mille Lacs",
    date: "Dimanche 10 Janvier 2027",
    format: "Scramble à 2 · Shotgun 08h30",
    category: "Membres & Invités",
    spotsLeft: 22,
    sponsor: "President Golf Members Club",
  },
  {
    id: "mensuelle-janvier",
    title: "Compétition Mensuelle des Membres",
    date: "Samedi 24 Janvier 2027",
    format: "Stableford Individuel · Index Officiel",
    category: "Toutes Séries",
    spotsLeft: 28,
    sponsor: "Club House Yamoussoukro",
  },
];

export const CLUB_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, playerName: "A. Ouattara", memberId: "PGMC-011", handicap: 4.2, bestGross: 71, netScore: 67, points: 420 },
  { rank: 2, playerName: "M. Bamba", memberId: "PGMC-019", handicap: 7.8, bestGross: 76, netScore: 68, points: 395 },
  { rank: 3, playerName: "S. Koné", memberId: "PGMC-027", handicap: 9.5, bestGross: 78, netScore: 69, points: 370 },
  { rank: 4, playerName: "K. Kouassi", memberId: "PGMC-042", handicap: 11.4, bestGross: 81, netScore: 70, points: 345 },
  { rank: 5, playerName: "E. Diallo", memberId: "PGMC-058", handicap: 13.0, bestGross: 84, netScore: 71, points: 318 },
  { rank: 6, playerName: "N. Traoré", memberId: "PGMC-064", handicap: 15.6, bestGross: 87, netScore: 71, points: 295 },
];

export const CLUB_NEWS: ClubNewsItem[] = [
  {
    id: "news-sonapie",
    tag: "Partenariat Hôtelier",
    date: "Décembre 2026",
    title: "Hôtel Président sous gestion SONAPIE : nouveaux privilèges membres",
    summary: "Les détenteurs de la carte President Golf Members Club bénéficient désormais d'un accès préférentiel aux suites, au spa et à la table gastronomique de l'Hôtel Président.",
    thumbnail: "/images/hotel-president.jpg",
    videoLabel: "Visite vidéo · Suites & Privilèges",
    videoDuration: "02:15",
    videoEmbedUrl: "https://my.matterport.com/show/?m=Kv5DKrMH2Yy",
  },
  {
    id: "news-greens",
    tag: "Entretien Parcours",
    date: "Décembre 2026",
    title: "Conditionnement hivernal des greens & Trou n°12",
    summary: "Vitesse de roule optimisée à 10,5 pieds sur l'ensemble du tracé 18 trous, avec aménagement paysager renforcé autour du Lac aux Crocodiles.",
    thumbnail: "/images/fairway-lake.jpg",
    videoLabel: "Survol du Trou Signature n°12",
    videoDuration: "01:40",
    videoEmbedUrl: "https://sketchfab.com/models/619e57981a444a7e975290f6c292dd39/embed?autostart=1",
  },
  {
    id: "news-gala",
    tag: "Vie du Club",
    date: "Janvier 2027",
    title: "Dîner de Gala & Remise des Prix de fin de saison",
    summary: "Réservez votre table au Club House Roger Taillibert pour la soirée annuelle des membres et la remise du classement annuel.",
    thumbnail: "/images/clubhouse-aerial.jpg",
    videoLabel: "Ambiance Club House & Piscine",
    videoDuration: "03:05",
    videoEmbedUrl: "https://my.matterport.com/show/?m=K1x7NtZcWGu",
  },
];

export const HOTEL_SERVICES: HotelServiceItem[] = [
  {
    id: "suite-presidentielle",
    category: "Hébergement",
    title: "Suites & Chambres Vue Parcours — Hôtel Président",
    description: "Séjour 5 étoiles face au parcours avec accès direct au Club House et petit-déjeuner inclus.",
    privilege: "Tarif Membre -25% · Départ tardif 16h00",
    priceLabel: "À partir de 115 000 FCFA / nuit",
    image: "/images/hotel-president.jpg",
  },
  {
    id: "piscine-spa",
    category: "Bien-être",
    title: "Espace Piscine & Récupération Sportive",
    description: "Accès à la piscine du Club House, serviettes fraîches, espace détente et massages après-parcours.",
    privilege: "Accès offert pour les Membres Or",
    priceLabel: "Inclus Membre · Invité 15 000 FCFA",
    image: "/images/clubhouse-aerial.jpg",
  },
  {
    id: "table-clubhouse",
    category: "Gastronomie",
    title: "La Table du Golf & Salon Panoramic",
    description: "Cuisine ivoirienne raffinée et grillades face au green du 18, service continu de 07h00 à 22h30.",
    privilege: "Table prioritaire · -15% sur la carte",
    priceLabel: "Menu Membre 22 000 FCFA",
    image: "/images/fairway-lake.jpg",
  },
  {
    id: "navette-vip",
    category: "Transfert",
    title: "Navette Privée Hôtel ↔ Club House / Aéroport",
    description: "Transfert climatisé avec prise en charge des sacs de golf entre l'Hôtel Président et le départ du Trou 1.",
    privilege: "Sur réservation · Service dédié",
    priceLabel: "Offert entre Hôtel & Golf",
    image: "/images/golf-lake-green.jpg",
  },
];

export const BOUTIQUE_PRODUCTS: BoutiqueProduct[] = [
  {
    id: "polo-blason-or",
    category: "Textile",
    name: "Polo Officiel Blason President Golf",
    description: "Maille piquée respirante vert forêt, blason brodé haute définition et finitions or.",
    priceFcfa: 45000,
    badge: "Édition Club",
    image: "/images/products/polo-blason-or.jpg",
  },
  {
    id: "casquette-tour",
    category: "Textile",
    name: "Casquette Tour Yamoussoukro",
    description: "Coton technique anti-UV avec écusson officiel et réglage arrière métallique.",
    priceFcfa: 18000,
    badge: "Best-seller",
    image: "/images/products/casquette-tour.jpg",
  },
  {
    id: "balles-tour-12",
    category: "Équipement",
    name: "Coffret 12 Balles Tour · Logo Club",
    description: "Balles 3 pièces uréthane à contrôle élevé, marquées President Golf Members Club.",
    priceFcfa: 35000,
    image: "/images/products/balles-tour-12.jpg",
  },
  {
    id: "gant-cabretta",
    category: "Équipement",
    name: "Gant Cuir Cabretta Premium",
    description: "Cuir souple pleine fleur pour un grip optimal sous climat tropical.",
    priceFcfa: 16500,
    image: "/images/products/gant-cabretta.jpg",
  },
  {
    id: "serviette-sac",
    category: "Accessoires",
    name: "Serviette Microfibre & Relève-Pitch Or",
    description: "Ensemble pratique avec mousqueton pour sac de golf et relève-pitch gravé 1979.",
    priceFcfa: 22000,
    image: "/images/products/serviette-sac.jpg",
  },
  {
    id: "parapluie-golf",
    category: "Accessoires",
    name: "Parapluie Double-Toile 68\"",
    description: "Protection solaire et pluie grand format aux couleurs officielles du club.",
    priceFcfa: 28000,
    image: "/images/products/parapluie-golf.jpg",
  },
];

export const HOTEL_ROOM_TOURS: HotelRoomTour[] = [
  {
    id: "room-tour-1",
    title: "Chambre & Suite Exécutive",
    subtitle: "Immersion panoramique — Aménagement & vue sur le domaine",
    matterportUrl: "https://my.matterport.com/show/?m=K1x7NtZcWGu",
  },
  {
    id: "room-tour-2",
    title: "Suite Privilège",
    subtitle: "Immersion panoramique — Espace salon & confort 5 étoiles",
    matterportUrl: "https://my.matterport.com/show/?m=C6wsQTJyfU6",
  },
  {
    id: "room-tour-3",
    title: "Suite Présidentielle",
    subtitle: "Immersion panoramique — Prestations haut de gamme",
    matterportUrl: "https://my.matterport.com/show/?m=Kv5DKrMH2Yy",
  },
];

export const HOTEL_RESERVATION_INFO = {
  officialBookingUrl: "https://www.hotelpresident.ci/reservation",
  disclaimer:
    "Cette demande ne constitue pas une confirmation. Notre équipe vous recontacte pour finaliser votre réservation.",
  phones: ["(+225) 27 30 64 64 64", "(+225) 07 87 52 82 82", "(+225) 05 01 37 80 80"],
  email: "reservation.hotelpresident@sonapie.ci",
  address: "Quartier administratif, BP 1024 Yamoussoukro, Côte d'Ivoire",
} as const;

export const PARTNER_SECTORS = [
  "Banque et services financiers",
  "Automobile et mobilité",
  "Télécoms et technologie",
  "Mode et équipement golf",
  "Montres et accessoires",
  "Gastronomie et boissons premium",
  "Tourisme et voyages",
  "Bien-être et lifestyle",
] as const;

export const PARTNER_PRODUCT_DEMOS: PartnerDemoItem[] = [
  {
    id: "demo-fer",
    category: "Mode et équipement golf",
    title: "Fer Forgé Edition Privilège",
    activation: "Essai gratuit au practice · Remise membre",
    icon: "🏌️",
    image: "/images/partners/demo-fer.jpg",
    priceFcfa: 145000,
    badge: "Pro-Fitting",
  },
  {
    id: "demo-montre",
    category: "Montres et accessoires",
    title: "Montre Chronographe Heritage",
    activation: "Trophée du trou n° 18 · Série numérotée",
    icon: "⌚",
    image: "/images/partners/demo-montre.jpg",
    priceFcfa: 385000,
    badge: "Édition Limitée",
  },
  {
    id: "demo-polo",
    category: "Mode golf",
    title: "Polo Signature Ivoire & Or",
    activation: "Offre exclusive membres · Coton technique",
    icon: "👕",
    image: "/images/partners/demo-polo.jpg",
    priceFcfa: 52000,
    badge: "Nouvelle Collection",
  },
  {
    id: "demo-berline",
    category: "Automobile et mobilité",
    title: "Pack Expérience Berline VIP",
    activation: "Essai routier privé & journée chauffeur au Club",
    icon: "🚘",
    image: "/images/partners/demo-berline.jpg",
    priceFcfa: 195000,
    badge: "Expérience VIP",
  },
  {
    id: "demo-gastronomie",
    category: "Gastronomie et boissons premium",
    title: "Coffret Dégustation Signature",
    activation: "Retrait cave du Club House · Accord mets",
    icon: "🍷",
    image: "/images/partners/demo-gastronomie.jpg",
    priceFcfa: 68000,
  },
  {
    id: "demo-telecom",
    category: "Télécoms et technologie",
    title: "Pack Golf Connecté & Télémétrie",
    activation: "Zone Wi-Fi & application parcours incluse",
    icon: "📱",
    image: "/images/partners/demo-telecom.jpg",
    priceFcfa: 115000,
  },
];

export const PARTNER_BRANDS: PartnerBrand[] = [
  {
    id: "partner-sonapie",
    name: "SONAPIE · Hôtel Président",
    sector: "Gestion Immobilière & Hospitalité 5★",
    tagline: "Société Nationale de gestion du Patrimoine Immobilier de l'État",
    monogram: "SN",
    logo: "/images/partners/logo-sonapie.png",
    redirectUrl: "https://sonapie.ci/",
    active: true,
  },
  {
    id: "partner-banque",
    name: "Banque Privée Éburnie",
    sector: "Banque & Services Financiers",
    tagline: "Gestion patrimoniale & sponsoring Coupe du Président",
    monogram: "BPE",
    logo: "/images/partners/logo-banque.jpg",
    redirectUrl: "https://www.presidentgolf-yamoussoukro.ci/#partenaires",
    active: true,
  },
  {
    id: "partner-auto",
    name: "Prestige Motors CI",
    sector: "Automobile & Mobilité",
    tagline: "Flotte berlines VIP & navettes aéroport Yamoussoukro",
    monogram: "PM",
    logo: "/images/partners/logo-auto.jpg",
    redirectUrl: "https://www.presidentgolf-yamoussoukro.ci/#partenaires",
    active: true,
  },
  {
    id: "partner-horlogerie",
    name: "Maison Chronos Abidjan",
    sector: "Montres & Accessoires",
    tagline: "Chronographes officiels & trophée du Trou n° 18",
    monogram: "MC",
    logo: "/images/partners/logo-horlogerie.jpg",
    redirectUrl: "https://www.presidentgolf-yamoussoukro.ci/#partenaires",
    active: true,
  },
  {
    id: "partner-telecom",
    name: "Ivoire Fibre & Connect",
    sector: "Télécoms & Technologie",
    tagline: "Couverture fibre haut débit au Club House & télémétrie",
    monogram: "IFC",
    logo: "/images/partners/logo-telecom.jpg",
    redirectUrl: "https://www.presidentgolf-yamoussoukro.ci/#partenaires",
    active: true,
  },
  {
    id: "partner-gastronomie",
    name: "Les Caves du Lac",
    sector: "Gastronomie & Grands Crus",
    tagline: "Dégustations privées & dîners de gala au Salon Panoramic",
    monogram: "CL",
    logo: "/images/partners/logo-caves-du-lac.svg",
    redirectUrl: "https://www.presidentgolf-yamoussoukro.ci/#partenaires",
    active: true,
  },
];

const KEYS = {
  profile: "pgmc_member_profile_v1",
  activeMemberId: "pgmc_active_member_id_v1",
  bookings: "pgmc_tee_bookings_v1",
  tournaments: "pgmc_tournament_regs_v1",
  hotelRequests: "pgmc_hotel_requests_v1",
  boutiqueCart: "pgmc_boutique_cart_v1",
} as const;

export type OrderBillingInfo = {
  fullName: string;
  email: string;
  phone: string;
  paymentMethod: "Compte Membre" | "Paiement au Club House" | "Mobile Money";
};

export type OrderPickupInfo = {
  location: "Pro-Shop · Club House" | "Réception Hôtel Président";
  date: string;
  timeSlot: string;
  status: "En préparation" | "Prêt pour retrait" | "Retiré";
};

export type MemberOrderRecord = {
  id: string;
  invoiceNumber: string;
  memberId: string;
  memberName: string;
  items: { id?: string; name: string; qty: number; priceFcfa: number }[];
  totalFcfa: number;
  billing: OrderBillingInfo;
  pickup: OrderPickupInfo;
  createdAt: string;
};

export type CatalogEntry = {
  id: string;
  name: string;
  category: string;
  priceFcfa: number;
  image: string;
  source: "boutique" | "partenaire";
};

export function getAllCatalogProducts(
  boutiqueList: BoutiqueProduct[] = BOUTIQUE_PRODUCTS,
  partnerList: PartnerDemoItem[] = PARTNER_PRODUCT_DEMOS
): CatalogEntry[] {
  const boutique: CatalogEntry[] = boutiqueList.map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    priceFcfa: p.priceFcfa,
    image: p.image,
    source: "boutique",
  }));
  const partners: CatalogEntry[] = partnerList.map((d) => ({
    id: d.id,
    name: d.title,
    category: d.category,
    priceFcfa: d.priceFcfa,
    image: d.image,
    source: "partenaire",
  }));
  return [...boutique, ...partners];
}

export function generateInvoiceNumber(seqHint?: number): string {
  const year = new Date().getFullYear();
  const suffix = seqHint
    ? String(seqHint).padStart(4, "0")
    : String(Math.floor(1000 + Math.random() * 8999));
  return `FAC-PGMC-${year}-${suffix}`;
}

function scopedKey(baseKey: string): string {
  if (typeof window === "undefined") return baseKey;
  const activeId = window.localStorage.getItem(KEYS.activeMemberId);
  return activeId ? `${baseKey}:${activeId}` : baseKey;
}

export function formatFcfa(amount: number): string {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} FCFA`;
}

export function loadMemberProfile(): MemberProfile {
  if (typeof window === "undefined") return DEFAULT_MEMBER_PROFILE;
  try {
    const raw = window.localStorage.getItem(KEYS.profile);
    if (!raw) return DEFAULT_MEMBER_PROFILE;
    return { ...DEFAULT_MEMBER_PROFILE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_MEMBER_PROFILE;
  }
}

export function saveMemberProfile(profile: MemberProfile): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEYS.profile, JSON.stringify(profile));
  if (profile.signedIn && profile.id) {
    window.localStorage.setItem(KEYS.activeMemberId, profile.id);
  }
  window.dispatchEvent(new Event("pgmc-auth-change"));
}

export function loadTeeBookings(): TeeTimeBooking[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(scopedKey(KEYS.bookings));
    return raw ? (JSON.parse(raw) as TeeTimeBooking[]) : [];
  } catch {
    return [];
  }
}

export function saveTeeBookings(bookings: TeeTimeBooking[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(scopedKey(KEYS.bookings), JSON.stringify(bookings));
}

export function loadTournamentRegs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(scopedKey(KEYS.tournaments));
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function saveTournamentRegs(ids: string[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(scopedKey(KEYS.tournaments), JSON.stringify(ids));
}

export function loadHotelRequests(): HotelBookingRequest[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(scopedKey(KEYS.hotelRequests));
    return raw ? (JSON.parse(raw) as HotelBookingRequest[]) : [];
  } catch {
    return [];
  }
}

export function saveHotelRequests(reqs: HotelBookingRequest[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(scopedKey(KEYS.hotelRequests), JSON.stringify(reqs));
}

export function loadBoutiqueCart(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(scopedKey(KEYS.boutiqueCart));
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function saveBoutiqueCart(cart: Record<string, number>): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(scopedKey(KEYS.boutiqueCart), JSON.stringify(cart));
}

export function normalizeOrderRecord(raw: Partial<MemberOrderRecord> & { id: string; items: { id?: string; name: string; qty: number; priceFcfa: number }[]; totalFcfa: number; createdAt: string }): MemberOrderRecord {
  return {
    id: raw.id,
    invoiceNumber: raw.invoiceNumber || `FAC-PGMC-2026-${raw.id.slice(-4).toUpperCase()}`,
    memberId: raw.memberId || DEFAULT_MEMBER_PROFILE.id,
    memberName: raw.memberName || DEFAULT_MEMBER_PROFILE.fullName,
    items: raw.items || [],
    totalFcfa: raw.totalFcfa || 0,
    billing: raw.billing || {
      fullName: raw.memberName || DEFAULT_MEMBER_PROFILE.fullName,
      email: DEFAULT_MEMBER_PROFILE.email,
      phone: "+225 07 00 00 00 00",
      paymentMethod: "Paiement au Club House",
    },
    pickup: raw.pickup || {
      location: "Pro-Shop · Club House",
      date: new Date(raw.createdAt || Date.now()).toISOString().slice(0, 10),
      timeSlot: "10:00 - 12:00",
      status: "En préparation",
    },
    createdAt: raw.createdAt || new Date().toISOString(),
  };
}

export function loadBoutiqueOrders(): MemberOrderRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(scopedKey("pgmc_boutique_orders_v1"));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<MemberOrderRecord>[];
    return parsed
      .filter((x): x is Partial<MemberOrderRecord> & { id: string; items: { name: string; qty: number; priceFcfa: number }[]; totalFcfa: number; createdAt: string } => Boolean(x && x.id))
      .map(normalizeOrderRecord);
  } catch {
    return [];
  }
}

export function saveBoutiqueOrders(orders: MemberOrderRecord[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(scopedKey("pgmc_boutique_orders_v1"), JSON.stringify(orders));
}

/* ========================================================
   ADMIN BACKEND & PLATFORM MAINTENANCE REGISTRY
   ======================================================== */
export type AdminMemberRecord = {
  id: string;
  fullName: string;
  email: string;
  handicapIndex: number;
  tier: MemberProfile["tier"];
  homeTee: MemberProfile["homeTee"];
  status: "Actif" | "Suspendu" | "En attente";
  memberSince: string;
  validThru: string;
  pin?: string;
  pinUpdatedAt?: string;
  signupExpiresAt?: string;
  avatarUrl?: string;
};

export type ClubMessageRecord = {
  id: string;
  subject: string;
  body: string;
  audience: "Tous les membres" | "Membre Fondateur · Or" | "Membre Privilège" | "Membre Résident" | string;
  channel: "Messagerie Interne + Newsletter E-mail" | "Messagerie Interne" | "Newsletter E-mail";
  mediaUrl?: string;
  sentAt: string;
  readBy: string[];
};

export type AdminAccountRequest = {
  id: string;
  fullName: string;
  email: string;
  role: "Administrateur Club" | "Responsable Pro-Shop" | "Conciergerie Hôtel";
  password: string;
  status: "En attente" | "Approuvé" | "Refusé";
  createdAt: string;
  expiresAt: string;
  confirmedAt?: string;
};

export type AdminBackendNotification = {
  id: string;
  title: string;
  detail: string;
  createdAt: string;
  read: boolean;
  relatedAccountId?: string;
};

export const ADMIN_PENDING_WINDOW_MS = 3 * 60 * 60 * 1000; // 3 hours

export type AdminRegistry = {
  members: AdminMemberRecord[];
  news: ClubNewsItem[];
  partners: PartnerBrand[];
  boutiqueProducts: BoutiqueProduct[];
  partnerProducts: PartnerDemoItem[];
  hotelServices: HotelServiceItem[];
  messages: ClubMessageRecord[];
  adminAccounts: AdminAccountRequest[];
  adminNotifications: AdminBackendNotification[];
};

export function isVideoMediaUrl(url?: string): boolean {
  if (!url) return false;
  const clean = url.split("?")[0].toLowerCase();
  return clean.endsWith(".mp4") || clean.endsWith(".webm") || clean.endsWith(".mov");
}

const DEFAULT_CLUB_MESSAGES: ClubMessageRecord[] = [
  {
    id: "msg-welcome-2026",
    subject: "Saison 2026-2027 · Nouveaux Privilèges Hôtel Président & Pro-Shop",
    body: "Chers membres, retrouvez désormais l'ensemble de nos services Hôtel Président (SONAPIE), la boutique Pro-Shop avec facturation PDF et le suivi de vos commandes directement dans votre Espace Membre.",
    audience: "Tous les membres",
    channel: "Messagerie Interne + Newsletter E-mail",
    sentAt: "2026-12-08T09:00:00.000Z",
    readBy: [],
  },
];

const DEFAULT_ADMIN_MEMBERS: AdminMemberRecord[] = [
  {
    id: DEFAULT_MEMBER_PROFILE.id,
    fullName: DEFAULT_MEMBER_PROFILE.fullName,
    email: DEFAULT_MEMBER_PROFILE.email,
    handicapIndex: DEFAULT_MEMBER_PROFILE.handicapIndex,
    tier: DEFAULT_MEMBER_PROFILE.tier,
    homeTee: DEFAULT_MEMBER_PROFILE.homeTee,
    status: "Actif",
    memberSince: DEFAULT_MEMBER_PROFILE.memberSince,
    validThru: DEFAULT_MEMBER_PROFILE.validThru,
  },
  {
    id: "PGMC-011",
    fullName: "Adama Ouattara",
    email: "a.ouattara@presidentgolf-yamoussoukro.ci",
    handicapIndex: 4.2,
    tier: "Membre Fondateur · Or",
    homeTee: "Blancs",
    status: "Actif",
    memberSince: "2018",
    validThru: "12/2027",
  },
  {
    id: "PGMC-019",
    fullName: "Moussa Bamba",
    email: "m.bamba@presidentgolf-yamoussoukro.ci",
    handicapIndex: 7.8,
    tier: "Membre Privilège",
    homeTee: "Blancs",
    status: "Actif",
    memberSince: "2020",
    validThru: "12/2027",
  },
  {
    id: "PGMC-027",
    fullName: "Salif Koné",
    email: "s.kone@presidentgolf-yamoussoukro.ci",
    handicapIndex: 9.5,
    tier: "Membre Privilège",
    homeTee: "Jaunes",
    status: "Actif",
    memberSince: "2021",
    validThru: "12/2026",
  },
  {
    id: "PGMC-058",
    fullName: "Eliane Diallo",
    email: "e.diallo@presidentgolf-yamoussoukro.ci",
    handicapIndex: 13.0,
    tier: "Membre Résident",
    homeTee: "Bleus",
    status: "Actif",
    memberSince: "2023",
    validThru: "12/2026",
  },
];

const ADMIN_REGISTRY_KEY = "pgmc_admin_registry_v1";

export function loadAdminRegistry(): AdminRegistry {
  const fallback: AdminRegistry = {
    members: DEFAULT_ADMIN_MEMBERS,
    news: CLUB_NEWS,
    partners: PARTNER_BRANDS,
    boutiqueProducts: BOUTIQUE_PRODUCTS,
    partnerProducts: PARTNER_PRODUCT_DEMOS,
    hotelServices: HOTEL_SERVICES,
    messages: DEFAULT_CLUB_MESSAGES,
    adminAccounts: [],
    adminNotifications: [],
  };
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(ADMIN_REGISTRY_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AdminRegistry>;
    const mergedPartners = parsed.partners?.length
      ? parsed.partners.map((p) => {
          const def = PARTNER_BRANDS.find((b) => b.id === p.id);
          if (!def) return p;
          const isOldSonapieUrl =
            p.id === "partner-sonapie" &&
            p.redirectUrl === "https://www.hotelpresident.ci/reservation";
          return {
            ...def,
            ...p,
            logo: p.logo || def.logo,
            redirectUrl: isOldSonapieUrl ? def.redirectUrl : p.redirectUrl || def.redirectUrl,
          };
        })
      : PARTNER_BRANDS;
    return {
      members: parsed.members?.length ? parsed.members : DEFAULT_ADMIN_MEMBERS,
      news: parsed.news?.length ? parsed.news : CLUB_NEWS,
      partners: mergedPartners,
      boutiqueProducts: parsed.boutiqueProducts?.length
        ? parsed.boutiqueProducts
        : BOUTIQUE_PRODUCTS,
      partnerProducts: parsed.partnerProducts?.length
        ? parsed.partnerProducts
        : PARTNER_PRODUCT_DEMOS,
      hotelServices: parsed.hotelServices?.length ? parsed.hotelServices : HOTEL_SERVICES,
      messages: parsed.messages?.length ? parsed.messages : DEFAULT_CLUB_MESSAGES,
      adminAccounts: parsed.adminAccounts ?? [],
      adminNotifications: parsed.adminNotifications ?? [],
    };
  } catch {
    return fallback;
  }
}

export function submitAdminAccountRequest(input: {
  fullName: string;
  email: string;
  role: AdminAccountRequest["role"];
  password: string;
}): AdminAccountRequest {
  const reg = loadAdminRegistry();
  const now = Date.now();
  const createdAt = new Date(now).toISOString();
  const expiresAt = new Date(now + ADMIN_PENDING_WINDOW_MS).toISOString();
  const account: AdminAccountRequest = {
    id: `adm-${now}`,
    fullName: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    role: input.role,
    password: input.password,
    status: "En attente",
    createdAt,
    expiresAt,
  };
  const notification: AdminBackendNotification = {
    id: `notif-${now}`,
    title: `Nouvelle demande de compte admin · ${account.fullName}`,
    detail: `${account.email} (${account.role}) attend une confirmation par e-mail sous 3 heures (expire à ${new Date(
      expiresAt
    ).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}).`,
    createdAt,
    read: false,
    relatedAccountId: account.id,
  };
  saveAdminRegistry({
    ...reg,
    adminAccounts: [account, ...reg.adminAccounts],
    adminNotifications: [notification, ...reg.adminNotifications],
  });
  return account;
}

export function resolveAdminAccountRequest(
  accountId: string,
  decision: "Approuvé" | "Refusé"
): AdminRegistry {
  const reg = loadAdminRegistry();
  const nowIso = new Date().toISOString();
  const updatedAccounts = reg.adminAccounts.map((a) =>
    a.id === accountId
      ? {
          ...a,
          status: decision,
          confirmedAt: decision === "Approuvé" ? nowIso : a.confirmedAt,
        }
      : a
  );
  const updatedNotifications = reg.adminNotifications.map((n) =>
    n.relatedAccountId === accountId ? { ...n, read: true } : n
  );
  const updated: AdminRegistry = {
    ...reg,
    adminAccounts: updatedAccounts,
    adminNotifications: updatedNotifications,
  };
  saveAdminRegistry(updated);
  return updated;
}

export function submitCustomerMemberSignup(input: {
  fullName: string;
  email: string;
  handicapIndex: number;
  homeTee: MemberProfile["homeTee"];
  pin: string;
}): AdminMemberRecord {
  const reg = loadAdminRegistry();
  const now = Date.now();
  const expiresAt = new Date(now + ADMIN_PENDING_WINDOW_MS).toISOString();
  const nextNum = 200 + reg.members.length + 1;
  const member: AdminMemberRecord = {
    id: `PGMC-2026-${nextNum}`,
    fullName: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    handicapIndex: Number(input.handicapIndex) || 18.0,
    tier: "Membre Privilège",
    homeTee: input.homeTee,
    status: "En attente",
    memberSince: String(new Date().getFullYear()),
    validThru: "12/2027",
    pin: input.pin.trim() || "1979",
    pinUpdatedAt: new Date(now).toISOString(),
    signupExpiresAt: expiresAt,
  };
  const notification: AdminBackendNotification = {
    id: `notif-member-${now}`,
    title: `Nouvelle inscription membre · ${member.fullName} (${member.id})`,
    detail: `${member.email} attend une confirmation par e-mail sous 3 heures (expire à ${new Date(
      expiresAt
    ).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}).`,
    createdAt: new Date(now).toISOString(),
    read: false,
    relatedAccountId: member.id,
  };
  saveAdminRegistry({
    ...reg,
    members: [member, ...reg.members],
    adminNotifications: [notification, ...reg.adminNotifications],
  });
  return member;
}

export function syncActiveMemberProfileIfMatching(member: AdminMemberRecord): void {
  if (typeof window === "undefined") return;
  const current = loadMemberProfile();
  if (
    current.id.toUpperCase() === member.id.toUpperCase() ||
    current.email.toLowerCase() === member.email.toLowerCase()
  ) {
    saveMemberProfile({
      ...current,
      id: member.id,
      fullName: member.fullName,
      email: member.email,
      handicapIndex: member.handicapIndex,
      tier: member.tier,
      homeTee: member.homeTee,
      memberSince: member.memberSince,
      validThru: member.validThru,
      avatarUrl: member.avatarUrl ?? current.avatarUrl,
      signedIn: member.status === "Suspendu" ? false : current.signedIn,
    });
  }
}

export function syncMemberProfileToAdminRegistry(profile: MemberProfile): void {
  if (typeof window === "undefined") return;
  const reg = loadAdminRegistry();
  const exists = reg.members.some(
    (m) =>
      m.id.toUpperCase() === profile.id.toUpperCase() ||
      m.email.toLowerCase() === profile.email.toLowerCase()
  );
  if (!exists) return;
  const updatedMembers = reg.members.map((m) =>
    m.id.toUpperCase() === profile.id.toUpperCase() ||
    m.email.toLowerCase() === profile.email.toLowerCase()
      ? {
          ...m,
          fullName: profile.fullName,
          email: profile.email,
          handicapIndex: profile.handicapIndex,
          homeTee: profile.homeTee,
          avatarUrl: profile.avatarUrl,
        }
      : m
  );
  saveAdminRegistry({ ...reg, members: updatedMembers });
}

export function authenticateMemberSignIn(
  identifier: string,
  pin: string
): { ok: true; profile: MemberProfile } | { ok: false; reason: string } {
  const cleanId = identifier.trim();
  const cleanPin = pin.trim();
  const reg = loadAdminRegistry();
  const matched = reg.members.find(
    (m) =>
      m.id.toUpperCase() === cleanId.toUpperCase() ||
      m.email.toLowerCase() === cleanId.toLowerCase()
  );

  if (matched) {
    if (matched.status === "Suspendu") {
      return {
        ok: false,
        reason: "Ce compte membre est suspendu. Veuillez contacter le secrétariat du Club.",
      };
    }
    if (matched.status === "En attente") {
      const expStr = matched.signupExpiresAt
        ? ` (délai de 3h jusqu'à ${new Date(matched.signupExpiresAt).toLocaleTimeString("fr-FR", {
            hour: "2-digit",
            minute: "2-digit",
          })})`
        : "";
      return {
        ok: false,
        reason: `Compte en attente de confirmation par e-mail${expStr}.`,
      };
    }
    const expectedPin = matched.pin || "1979";
    if (cleanPin !== expectedPin) {
      return {
        ok: false,
        reason: "Code d'accès ou mot de passe incorrect pour ce membre.",
      };
    }
    return {
      ok: true,
      profile: {
        id: matched.id,
        fullName: matched.fullName,
        email: matched.email,
        handicapIndex: matched.handicapIndex,
        tier: matched.tier,
        homeTee: matched.homeTee,
        memberSince: matched.memberSince,
        validThru: matched.validThru,
        avatarUrl: matched.avatarUrl,
        signedIn: true,
      },
    };
  }

  // Fallback for custom guest-member demo IDs not in the default list
  const current = loadMemberProfile();
  return {
    ok: true,
    profile: {
      ...current,
      id: cleanId.includes("@") ? current.id : cleanId.toUpperCase(),
      email: cleanId.includes("@") ? cleanId : current.email,
      signedIn: true,
    },
  };
}

export function authenticateAdminCredentials(
  identifier: string,
  secret: string
): { ok: true; label: string } | { ok: false; reason: string } {
  const cleanId = identifier.trim().toLowerCase();
  const cleanSecret = secret.trim();

  // Master club admin access code
  if (cleanSecret.toUpperCase() === "PGMC-ADMIN-2026") {
    return { ok: true, label: cleanId || "admin@presidentgolf-yamoussoukro.ci" };
  }

  // Check approved custom admin accounts
  const reg = loadAdminRegistry();
  const match = reg.adminAccounts.find(
    (a) => a.email.toLowerCase() === cleanId && a.password === cleanSecret
  );
  if (!match) {
    return {
      ok: false,
      reason: "Identifiants administrateur invalides.",
    };
  }
  if (match.status === "En attente") {
    const expired = Date.now() > new Date(match.expiresAt).getTime();
    return {
      ok: false,
      reason: expired
        ? "Le délai de confirmation de 3 heures a expiré. Veuillez soumettre une nouvelle demande."
        : `Compte en attente de confirmation par e-mail (délai de 3h jusqu'à ${new Date(
            match.expiresAt
          ).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}).`,
    };
  }
  if (match.status === "Refusé") {
    return { ok: false, reason: "Cette demande de compte administrateur a été refusée." };
  }
  return { ok: true, label: match.email };
}

export function loadMessagesForMember(member: MemberProfile): ClubMessageRecord[] {
  const reg = loadAdminRegistry();
  return reg.messages.filter(
    (m) =>
      m.audience === "Tous les membres" ||
      m.audience === member.tier ||
      m.audience === member.id
  );
}

export function markClubMessageRead(messageId: string, memberId: string): ClubMessageRecord[] {
  const reg = loadAdminRegistry();
  const updatedMessages = reg.messages.map((m) =>
    m.id === messageId && !m.readBy.includes(memberId)
      ? { ...m, readBy: [...m.readBy, memberId] }
      : m
  );
  saveAdminRegistry({ ...reg, messages: updatedMessages });
  return updatedMessages;
}

export function saveAdminRegistry(registry: AdminRegistry): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ADMIN_REGISTRY_KEY, JSON.stringify(registry));
}

export type AdminScopedOrder = {
  storageKey: string;
  order: MemberOrderRecord;
};

export function loadAllOrdersForAdmin(): AdminScopedOrder[] {
  if (typeof window === "undefined") return [];
  const results: AdminScopedOrder[] = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (k && k.startsWith("pgmc_boutique_orders_v1")) {
      try {
        const raw = window.localStorage.getItem(k);
        if (!raw) continue;
        const parsed = JSON.parse(raw) as Partial<MemberOrderRecord>[];
        for (const item of parsed) {
          if (item && item.id) {
            results.push({
              storageKey: k,
              order: normalizeOrderRecord(
                item as Partial<MemberOrderRecord> & {
                  id: string;
                  items: { name: string; qty: number; priceFcfa: number }[];
                  totalFcfa: number;
                  createdAt: string;
                }
              ),
            });
          }
        }
      } catch {
        // ignore malformed storage entry
      }
    }
  }
  return results.sort((a, b) => b.order.createdAt.localeCompare(a.order.createdAt));
}

export function updateOrderPickupStatusInStorage(
  storageKey: string,
  orderId: string,
  status: OrderPickupInfo["status"]
): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<MemberOrderRecord>[];
    const updated = parsed.map((o) => {
      if (o?.id !== orderId) return o;
      const norm = normalizeOrderRecord(
        o as Partial<MemberOrderRecord> & {
          id: string;
          items: { name: string; qty: number; priceFcfa: number }[];
          totalFcfa: number;
          createdAt: string;
        }
      );
      return { ...norm, pickup: { ...norm.pickup, status } };
    });
    window.localStorage.setItem(storageKey, JSON.stringify(updated));
  } catch {
    // ignore
  }
}

export function loadAllBookingsForAdmin(): { storageKey: string; booking: TeeTimeBooking }[] {
  if (typeof window === "undefined") return [];
  const results: { storageKey: string; booking: TeeTimeBooking }[] = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (k && k.startsWith(KEYS.bookings)) {
      try {
        const raw = window.localStorage.getItem(k);
        if (!raw) continue;
        const parsed = JSON.parse(raw) as TeeTimeBooking[];
        for (const b of parsed) {
          if (b?.id) results.push({ storageKey: k, booking: b });
        }
      } catch {
        // ignore
      }
    }
  }
  return results.sort((a, b) => b.booking.createdAt.localeCompare(a.booking.createdAt));
}

export function loadAllHotelRequestsForAdmin(): { storageKey: string; request: HotelBookingRequest }[] {
  if (typeof window === "undefined") return [];
  const results: { storageKey: string; request: HotelBookingRequest }[] = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (k && k.startsWith(KEYS.hotelRequests)) {
      try {
        const raw = window.localStorage.getItem(k);
        if (!raw) continue;
        const parsed = JSON.parse(raw) as HotelBookingRequest[];
        for (const r of parsed) {
          if (r?.id) results.push({ storageKey: k, request: r });
        }
      } catch {
        // ignore
      }
    }
  }
  return results.sort((a, b) => b.request.createdAt.localeCompare(a.request.createdAt));
}
