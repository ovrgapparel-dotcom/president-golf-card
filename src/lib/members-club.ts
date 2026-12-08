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
};

export type BoutiqueProduct = {
  id: string;
  category: "Textile" | "Équipement" | "Accessoires";
  name: string;
  description: string;
  priceFcfa: number;
  badge?: string;
  image: string;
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
    image: "/images/products/balles-tour-12.svg",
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
    image: "/images/products/serviette-sac.svg",
  },
  {
    id: "parapluie-golf",
    category: "Accessoires",
    name: "Parapluie Double-Toile 68\"",
    description: "Protection solaire et pluie grand format aux couleurs officielles du club.",
    priceFcfa: 28000,
    image: "/images/products/parapluie-golf.svg",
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
    title: "Fer de démonstration",
    activation: "Essai gratuit au practice",
    icon: "🏌️",
    image: "/images/partners/demo-fer.jpg",
  },
  {
    id: "demo-montre",
    category: "Montres et accessoires",
    title: "Montre chronographe",
    activation: "Trophée du trou n° 18",
    icon: "⌚",
    image: "/images/partners/demo-montre.jpg",
  },
  {
    id: "demo-polo",
    category: "Mode golf",
    title: "Polo de club",
    activation: "Offre exclusive membres",
    icon: "👕",
    image: "/images/partners/demo-polo.jpg",
  },
  {
    id: "demo-berline",
    category: "Automobile et mobilité",
    title: "Berline de prestige",
    activation: "Essai routier & trou sponsorisé",
    icon: "🚘",
    image: "/images/partners/demo-berline.jpg",
  },
  {
    id: "demo-gastronomie",
    category: "Gastronomie et boissons premium",
    title: "Sélection signature",
    activation: "Dégustation au clubhouse",
    icon: "🍷",
    image: "/images/partners/demo-gastronomie.jpg",
  },
  {
    id: "demo-telecom",
    category: "Télécoms et technologie",
    title: "Smartphone connecté",
    activation: "Zone Wi-Fi & démonstration",
    icon: "📱",
    image: "/images/partners/demo-telecom.jpg",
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

export type MemberOrderRecord = {
  id: string;
  items: { name: string; qty: number; priceFcfa: number }[];
  totalFcfa: number;
  createdAt: string;
};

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

export function loadBoutiqueOrders(): MemberOrderRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(scopedKey("pgmc_boutique_orders_v1"));
    return raw ? (JSON.parse(raw) as MemberOrderRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveBoutiqueOrders(orders: MemberOrderRecord[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(scopedKey("pgmc_boutique_orders_v1"), JSON.stringify(orders));
}
