"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Building2,
  ClipboardList,
  ExternalLink,
  FileText,
  Globe,
  MapPin,
  Receipt,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";
import {
  BOUTIQUE_PRODUCTS,
  HOTEL_RESERVATION_INFO,
  HOTEL_ROOM_TOURS,
  HOTEL_SERVICES,
  PARTNER_BRANDS,
  PARTNER_PRODUCT_DEMOS,
  PARTNER_SECTORS,
  formatFcfa,
  generateInvoiceNumber,
  getAllCatalogProducts,
  loadAdminRegistry,
  loadBoutiqueCart,
  loadBoutiqueOrders,
  loadHotelRequests,
  loadMemberProfile,
  saveBoutiqueCart,
  saveBoutiqueOrders,
  saveHotelRequests,
  type HotelBookingRequest,
  type MemberOrderRecord,
  type OrderBillingInfo,
  type OrderPickupInfo,
  type PartnerBrand,
} from "@/lib/members-club";
import { openBrandedInvoicePdf } from "@/lib/invoice-pdf";

const PICKUP_SLOTS = [
  "08:00 - 10:00",
  "10:00 - 12:00",
  "14:00 - 16:00",
  "16:00 - 18:00",
] as const;

export function HotelBoutiqueHub() {
  const [selectedRoomTourId, setSelectedRoomTourId] = useState(HOTEL_ROOM_TOURS[0].id);
  const [bookingMode, setBookingMode] = useState<"concierge" | "official">("concierge");

  const [selectedServiceId, setSelectedServiceId] = useState(HOTEL_SERVICES[0].id);
  const [requestDate, setRequestDate] = useState("2026-12-19");
  const [guests, setGuests] = useState(2);
  const [notes, setNotes] = useState("");
  const [hotelRequests, setHotelRequests] = useState<HotelBookingRequest[]>([]);
  const [hotelMsg, setHotelMsg] = useState<string | null>(null);

  const [cart, setCart] = useState<Record<string, number>>({});
  const [boutiqueOrders, setBoutiqueOrders] = useState<MemberOrderRecord[]>([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [lastConfirmedOrder, setLastConfirmedOrder] = useState<MemberOrderRecord | null>(null);
  const [partnerBrands, setPartnerBrands] = useState<PartnerBrand[]>(PARTNER_BRANDS);

  // Billing & Pickup Checkout state
  const [billingName, setBillingName] = useState("");
  const [billingEmail, setBillingEmail] = useState("");
  const [billingPhone, setBillingPhone] = useState("+225 07 00 00 00 00");
  const [paymentMethod, setPaymentMethod] =
    useState<OrderBillingInfo["paymentMethod"]>("Compte Membre");
  const [pickupLocation, setPickupLocation] =
    useState<OrderPickupInfo["location"]>("Pro-Shop · Club House");
  const [pickupDate, setPickupDate] = useState("2026-12-19");
  const [pickupSlot, setPickupSlot] = useState<string>(PICKUP_SLOTS[1]);

  useEffect(() => {
    setHotelRequests(loadHotelRequests());
    setCart(loadBoutiqueCart());
    setBoutiqueOrders(loadBoutiqueOrders());
    const profile = loadMemberProfile();
    setBillingName(profile.fullName);
    setBillingEmail(profile.email);
    const registry = loadAdminRegistry();
    setPartnerBrands(registry.partners.filter((p) => p.active));
  }, []);

  const activeRoomTour =
    HOTEL_ROOM_TOURS.find((r) => r.id === selectedRoomTourId) ?? HOTEL_ROOM_TOURS[0];

  const allCatalog = useMemo(() => getAllCatalogProducts(), []);
  const cartItems = allCatalog.filter((p) => (cart[p.id] || 0) > 0);
  const cartTotal = cartItems.reduce((sum, p) => sum + p.priceFcfa * (cart[p.id] || 0), 0);
  const cartCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  function handleSelectServiceNextStep(serviceId: string) {
    setSelectedServiceId(serviceId);
    setBookingMode("concierge");
    const target = document.getElementById("hotel-reservation-form");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleSubmitHotelRequest(e: React.FormEvent) {
    e.preventDefault();
    const svc = HOTEL_SERVICES.find((s) => s.id === selectedServiceId) ?? HOTEL_SERVICES[0];
    const req: HotelBookingRequest = {
      id: `hr-${Date.now()}`,
      serviceId: svc.id,
      serviceTitle: `${svc.title} (${activeRoomTour.title})`,
      date: requestDate,
      guests,
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    const updated = [req, ...hotelRequests];
    setHotelRequests(updated);
    saveHotelRequests(updated);
    setNotes("");
    setHotelMsg(
      `Demande transmise pour le ${requestDate}. ${HOTEL_RESERVATION_INFO.disclaimer}`
    );
    setTimeout(() => setHotelMsg(null), 6000);
  }

  function updateCart(productId: string, delta: number) {
    const current = cart[productId] || 0;
    const nextQty = Math.max(0, current + delta);
    const nextCart = { ...cart };
    if (nextQty === 0) {
      delete nextCart[productId];
    } else {
      nextCart[productId] = nextQty;
    }
    setCart(nextCart);
    saveBoutiqueCart(nextCart);
    if (Object.keys(nextCart).length === 0) {
      setCheckoutOpen(false);
    }
  }

  function handleCompleteBillingCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (cartCount === 0) return;

    const profile = loadMemberProfile();
    const record: MemberOrderRecord = {
      id: `ord-${Date.now()}`,
      invoiceNumber: generateInvoiceNumber(boutiqueOrders.length + 1),
      memberId: profile.id,
      memberName: profile.fullName,
      items: cartItems.map((p) => ({
        id: p.id,
        name: p.name,
        qty: cart[p.id] || 1,
        priceFcfa: p.priceFcfa,
      })),
      totalFcfa: cartTotal,
      billing: {
        fullName: billingName.trim() || profile.fullName,
        email: billingEmail.trim() || profile.email,
        phone: billingPhone.trim() || "+225 07 00 00 00 00",
        paymentMethod,
      },
      pickup: {
        location: pickupLocation,
        date: pickupDate,
        timeSlot: pickupSlot,
        status: "En préparation",
      },
      createdAt: new Date().toISOString(),
    };

    const updatedOrders = [record, ...boutiqueOrders];
    setBoutiqueOrders(updatedOrders);
    saveBoutiqueOrders(updatedOrders);
    setCart({});
    saveBoutiqueCart({});
    setCheckoutOpen(false);
    setLastConfirmedOrder(record);
  }

  return (
    <div className="stack" style={{ gap: 44 }}>
      {/* SECTION 1: VISITE IMMERSIVE DES CHAMBRES */}
      <section id="visite-chambres" className="stack" style={{ gap: 18 }}>
        <div className="section-header-luxury" style={{ textAlign: "left", margin: 0 }}>
          <span className="eyebrow-gold">Hospitalité 5 Étoiles · Hôtel Président</span>
          <h2 className="section-title-luxury">
            Visite <span className="gold-gradient-text">des Chambres &amp; Suites</span>
          </h2>
          <p className="section-desc-luxury" style={{ margin: "6px 0 0" }}>
            Explorez les chambres de l&apos;Hôtel Président en visite immersive avant de finaliser
            votre demande de réservation.
          </p>
        </div>

        <div className="panel stack" style={{ gap: 16 }}>
          <div className="club-tabs-bar" role="tablist" aria-label="Visites des chambres">
            {HOTEL_ROOM_TOURS.map((tour) => (
              <button
                key={tour.id}
                type="button"
                role="tab"
                aria-selected={selectedRoomTourId === tour.id}
                className={`club-tab-btn btn-icon ${selectedRoomTourId === tour.id ? "active" : ""}`}
                onClick={() => setSelectedRoomTourId(tour.id)}
              >
                <Building2 size={15} strokeWidth={1.8} />
                <span>{tour.title}</span>
              </button>
            ))}
          </div>

          <div className="row" style={{ flexWrap: "wrap" }}>
            <div>
              <strong>{activeRoomTour.title}</strong>
              <div className="muted small">{activeRoomTour.subtitle}</div>
            </div>
            <a
              href={activeRoomTour.matterportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline small btn-icon"
            >
              <ExternalLink size={14} strokeWidth={2} />
              <span>Ouvrir en plein écran</span>
            </a>
          </div>

          <div className="matterport-frame">
            <iframe
              key={activeRoomTour.id}
              src={activeRoomTour.matterportUrl}
              title={activeRoomTour.title}
              allow="autoplay; fullscreen; vr; xr-spatial-tracking"
              allowFullScreen
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* SECTION 2: RÉSERVATION HÔTEL PRÉSIDENT (PORTAIL OFFICIEL & CONCIERGERIE) */}
      <section className="stack" style={{ gap: 18 }}>
        <div className="section-header-luxury" style={{ textAlign: "left", margin: 0 }}>
          <span className="eyebrow-gold">Réservations · Hôtel Président</span>
          <h2 className="section-title-luxury">
            Services Hôteliers &amp; <span className="gold-gradient-text">Réservation en Ligne</span>
          </h2>
        </div>

        <div className="grid-2">
          {HOTEL_SERVICES.map((svc) => (
            <div key={svc.id} className="panel stack">
              <div className="listing-img-wrap">
                <Image
                  src={svc.image}
                  alt={svc.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="gallery-img"
                />
              </div>
              <div className="row">
                <span className="gallery-tag">{svc.category}</span>
                <span className="badge-verified">{svc.privilege}</span>
              </div>
              <h3 style={{ margin: 0, fontSize: 18 }}>{svc.title}</h3>
              <p className="muted" style={{ margin: 0, fontSize: 14, lineHeight: 1.55 }}>
                {svc.description}
              </p>
              <div className="row" style={{ marginTop: "auto", paddingTop: 8 }}>
                <strong style={{ color: "var(--gold)" }}>{svc.priceLabel}</strong>
                <button
                  type="button"
                  className="btn btn-gold small btn-icon"
                  onClick={() => handleSelectServiceNextStep(svc.id)}
                >
                  <span>Étape suivante</span>
                  <ArrowRight size={14} strokeWidth={2} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Switch between Concierge Request & Official Hôtel Président Reservation Embed */}
        <div id="hotel-reservation-form" className="club-tabs-bar">
          <button
            type="button"
            className={`club-tab-btn btn-icon ${bookingMode === "concierge" ? "active" : ""}`}
            onClick={() => setBookingMode("concierge")}
          >
            <ClipboardList size={15} strokeWidth={1.8} />
            <span>Demande de Réservation Membre</span>
          </button>
          <button
            type="button"
            className={`club-tab-btn btn-icon ${bookingMode === "official" ? "active" : ""}`}
            onClick={() => setBookingMode("official")}
          >
            <Globe size={15} strokeWidth={1.8} />
            <span>Portail Officiel Hôtel Président (hotelpresident.ci)</span>
          </button>
        </div>

        {bookingMode === "official" ? (
          <div className="panel stack" style={{ gap: 16 }}>
            <div className="row" style={{ flexWrap: "wrap" }}>
              <div>
                <span className="gallery-tag">Portail Officiel</span>
                <h3 style={{ margin: "6px 0 0" }}>Hôtel Président · hotelpresident.ci/reservation</h3>
                <p className="muted small" style={{ margin: "4px 0 0" }}>
                  {HOTEL_RESERVATION_INFO.disclaimer}
                </p>
              </div>
              <a
                href={HOTEL_RESERVATION_INFO.officialBookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-gold"
              >
                ↗ Ouvrir hotelpresident.ci/reservation
              </a>
            </div>

            <div className="notice">
              Pour des raisons de sécurité du site hôtelier (<code>hotelpresident.ci</code>), le
              portail officiel de réservation s&apos;ouvre dans une fenêtre dédiée. Vous pouvez
              également soumettre votre demande directement depuis l&apos;onglet{" "}
              <strong>Demande de Réservation Membre</strong>.
            </div>

            <div className="hole-info-details-table">
              <div className="detail-row">
                <span className="detail-label">Réservations</span>
                <span className="detail-val">{HOTEL_RESERVATION_INFO.phones.join(" · ")}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">E-mail</span>
                <span className="detail-val">{HOTEL_RESERVATION_INFO.email}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Adresse</span>
                <span className="detail-val">{HOTEL_RESERVATION_INFO.address}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid-2" style={{ alignItems: "start" }}>
            <form onSubmit={handleSubmitHotelRequest} className="panel stack">
              <h3 style={{ margin: 0 }}>Demande de Réservation · Hôtel Président</h3>
              <div className="notice">{HOTEL_RESERVATION_INFO.disclaimer}</div>
              {hotelMsg && <div className="notice">{hotelMsg}</div>}

              <div className="field">
                <label htmlFor="hotel-room-tour">Chambre / Suite sélectionnée</label>
                <select
                  id="hotel-room-tour"
                  value={selectedRoomTourId}
                  onChange={(e) => setSelectedRoomTourId(e.target.value)}
                >
                  {HOTEL_ROOM_TOURS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="hotel-service">Prestation souhaitée</label>
                <select
                  id="hotel-service"
                  value={selectedServiceId}
                  onChange={(e) => setSelectedServiceId(e.target.value)}
                >
                  {HOTEL_SERVICES.map((svc) => (
                    <option key={svc.id} value={svc.id}>
                      {svc.category} — {svc.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid-2">
                <div className="field">
                  <label htmlFor="hotel-date">Date</label>
                  <input
                    id="hotel-date"
                    type="date"
                    value={requestDate}
                    onChange={(e) => setRequestDate(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="hotel-guests">Personnes</label>
                  <input
                    id="hotel-guests"
                    type="number"
                    min={1}
                    max={12}
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value) || 1)}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="hotel-notes">Précisions (vol, préférences suite, horaire…)</label>
                <input
                  id="hotel-notes"
                  type="text"
                  placeholder="Ex : Suite vue golf ou table terrasse 13h00"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-icon" style={{ justifyContent: "center" }}>
                <span>Envoyer la demande de réservation</span>
                <ArrowRight size={15} strokeWidth={2} />
              </button>
            </form>

            <div className="stack">
              {/* Official Hotel Contacts */}
              <div className="panel stack">
                <span className="gallery-tag">Contact Officiel</span>
                <h3 style={{ margin: 0 }}>Réservations Hôtel Président</h3>
                <p className="muted small" style={{ margin: 0 }}>
                  {HOTEL_RESERVATION_INFO.disclaimer}
                </p>
                <div className="hole-info-details-table">
                  <div className="detail-row">
                    <span className="detail-label">Réservations</span>
                    <span className="detail-val">
                      {HOTEL_RESERVATION_INFO.phones.join(" · ")}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">E-mail</span>
                    <span className="detail-val">{HOTEL_RESERVATION_INFO.email}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Adresse</span>
                    <span className="detail-val">{HOTEL_RESERVATION_INFO.address}</span>
                  </div>
                </div>
              </div>

              <div className="panel stack">
                <h3 style={{ margin: 0 }}>Mes Demandes Hôtelières ({hotelRequests.length})</h3>
                {hotelRequests.length === 0 ? (
                  <p className="muted" style={{ margin: 0 }}>
                    Aucune demande enregistrée pour le moment.
                  </p>
                ) : (
                  <div className="stack">
                    {hotelRequests.map((req) => (
                      <div key={req.id} className="booking-item-card">
                        <strong>{req.serviceTitle}</strong>
                        <div className="muted small">
                          {req.date} · {req.guests} personne{req.guests > 1 ? "s" : ""}
                        </div>
                        {req.notes && <div className="muted small">{req.notes}</div>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* SECTION 3: BOUTIQUE OFFICIELLE PRO-SHOP */}
      <section id="boutique" className="stack" style={{ gap: 18 }}>
        <div className="section-header-luxury" style={{ textAlign: "left", margin: 0 }}>
          <span className="eyebrow-gold">Pro-Shop Officiel · Club House</span>
          <h2 className="section-title-luxury">
            Boutique <span className="gold-gradient-text">President Golf Members Club</span>
          </h2>
          <p className="section-desc-luxury" style={{ margin: "6px 0 0" }}>
            Ajoutez vos équipements et tenues officielles au panier, finalisez la facturation et
            retirez votre commande au Pro-Shop ou à la réception de l&apos;Hôtel Président.
          </p>
        </div>

        <div className="grid-3">
          {BOUTIQUE_PRODUCTS.map((product) => {
            const qty = cart[product.id] || 0;
            return (
              <div key={product.id} className="panel stack">
                <div className="listing-img-wrap">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="gallery-img"
                    unoptimized={product.image.endsWith(".svg")}
                  />
                </div>
                <div className="row">
                  <span className="gallery-tag">{product.category}</span>
                  {product.badge && <span className="badge-verified">{product.badge}</span>}
                </div>
                <h3 style={{ margin: 0, fontSize: 17 }}>{product.name}</h3>
                <p className="muted" style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>
                  {product.description}
                </p>
                <div className="row" style={{ marginTop: "auto", paddingTop: 10 }}>
                  <strong style={{ fontSize: 15, color: "var(--gold)" }}>
                    {formatFcfa(product.priceFcfa)}
                  </strong>
                  {qty === 0 ? (
                    <button
                      type="button"
                      className="btn btn-primary small btn-icon"
                      onClick={() => updateCart(product.id, 1)}
                    >
                      <ShoppingCart size={14} strokeWidth={2} />
                      <span>Ajouter au panier</span>
                    </button>
                  ) : (
                    <div className="row" style={{ gap: 8 }}>
                      <button
                        type="button"
                        className="btn btn-outline small"
                        onClick={() => updateCart(product.id, -1)}
                      >
                        −
                      </button>
                      <strong>{qty}</strong>
                      <button
                        type="button"
                        className="btn btn-outline small"
                        onClick={() => updateCart(product.id, 1)}
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Cart Summary Bar */}
        <div className="panel row" style={{ flexWrap: "wrap" }}>
          <div className="row" style={{ gap: 12 }}>
            <ShoppingBag size={20} strokeWidth={1.8} className="luxury-svg-icon" />
            <div>
              <strong>
                Panier Pro-Shop &amp; Partenaires ({cartCount} article{cartCount > 1 ? "s" : ""})
              </strong>
              <div className="muted small">
                Facturation détaillée · Retrait au Club House ou à l&apos;Hôtel Président
              </div>
            </div>
          </div>
          <div className="row" style={{ gap: 14, flexWrap: "wrap" }}>
            <strong style={{ fontSize: 18, color: "var(--gold)" }}>{formatFcfa(cartTotal)}</strong>
            <button
              type="button"
              className="btn btn-gold btn-icon"
              disabled={cartCount === 0}
              onClick={() => setCheckoutOpen((prev) => !prev)}
            >
              <span>{checkoutOpen ? "Masquer la facturation" : "Facturation & Retrait"}</span>
              <ArrowRight size={15} strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Billing & Pickup Checkout Form */}
        {checkoutOpen && cartCount > 0 && (
          <form onSubmit={handleCompleteBillingCheckout} className="panel stack" style={{ gap: 18 }}>
            <div className="row" style={{ flexWrap: "wrap" }}>
              <div>
                <span className="gallery-tag">Finalisation de Commande</span>
                <h3 style={{ margin: "6px 0 0" }}>Facturation &amp; Retrait au Club</h3>
              </div>
              <strong style={{ fontSize: 18, color: "var(--gold)" }}>
                Total : {formatFcfa(cartTotal)}
              </strong>
            </div>

            <div className="booking-item-card stack" style={{ gap: 6 }}>
              <span className="muted small">Récapitulatif des articles</span>
              {cartItems.map((item) => (
                <div key={item.id} className="row" style={{ fontSize: 13 }}>
                  <span>
                    {cart[item.id]}× {item.name}
                  </span>
                  <strong>{formatFcfa(item.priceFcfa * (cart[item.id] || 1))}</strong>
                </div>
              ))}
            </div>

            <div className="grid-2">
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="bill-name">Nom de facturation</label>
                <input
                  id="bill-name"
                  type="text"
                  value={billingName}
                  onChange={(e) => setBillingName(e.target.value)}
                  required
                />
              </div>
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="bill-email">E-mail de facturation</label>
                <input
                  id="bill-email"
                  type="email"
                  value={billingEmail}
                  onChange={(e) => setBillingEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="bill-phone">Téléphone</label>
                <input
                  id="bill-phone"
                  type="tel"
                  value={billingPhone}
                  onChange={(e) => setBillingPhone(e.target.value)}
                  required
                />
              </div>
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="bill-payment">Mode de règlement</label>
                <select
                  id="bill-payment"
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as OrderBillingInfo["paymentMethod"])
                  }
                >
                  <option value="Compte Membre">Compte Membre (Facturation mensuelle)</option>
                  <option value="Paiement au Club House">Paiement au Club House (CB / Espèces)</option>
                  <option value="Mobile Money">Mobile Money (Orange / MTN / Wave)</option>
                </select>
              </div>
            </div>

            <div className="grid-3">
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="pickup-location">Point de retrait</label>
                <select
                  id="pickup-location"
                  value={pickupLocation}
                  onChange={(e) =>
                    setPickupLocation(e.target.value as OrderPickupInfo["location"])
                  }
                >
                  <option value="Pro-Shop · Club House">Pro-Shop · Club House</option>
                  <option value="Réception Hôtel Président">Réception Hôtel Président</option>
                </select>
              </div>
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="pickup-date">Date de retrait</label>
                <input
                  id="pickup-date"
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  required
                />
              </div>
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="pickup-slot">Créneau horaire</label>
                <select
                  id="pickup-slot"
                  value={pickupSlot}
                  onChange={(e) => setPickupSlot(e.target.value)}
                >
                  {PICKUP_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="row" style={{ flexWrap: "wrap", justifyContent: "flex-end", gap: 10 }}>
              <button
                type="button"
                className="btn btn-outline small"
                onClick={() => setCheckoutOpen(false)}
              >
                Annuler
              </button>
              <button type="submit" className="btn btn-gold btn-icon">
                <Receipt size={16} strokeWidth={2} />
                <span>Confirmer &amp; Générer Facture PDF</span>
              </button>
            </div>
          </form>
        )}

        {/* Confirmed Order + Branded PDF Invoice Action */}
        {lastConfirmedOrder && (
          <div className="notice row" style={{ flexWrap: "wrap", gap: 12 }}>
            <div>
              <strong>
                Commande {lastConfirmedOrder.invoiceNumber} confirmée !
              </strong>{" "}
              Retrait prévu le {lastConfirmedOrder.pickup.date} ({lastConfirmedOrder.pickup.timeSlot}) à{" "}
              <strong>{lastConfirmedOrder.pickup.location}</strong>.
            </div>
            <button
              type="button"
              className="btn btn-gold small btn-icon"
              onClick={() => openBrandedInvoicePdf(lastConfirmedOrder)}
            >
              <FileText size={14} strokeWidth={2} />
              <span>Télécharger Facture PDF</span>
            </button>
          </div>
        )}

        {/* Account Purchase History */}
        {boutiqueOrders.length > 0 && (
          <div className="panel stack">
            <div className="row" style={{ flexWrap: "wrap" }}>
              <h3 style={{ margin: 0 }}>Historique des Achats &amp; Factures ({boutiqueOrders.length})</h3>
              <span className="muted small">Factures officielles imprimables en PDF</span>
            </div>
            <div className="stack">
              {boutiqueOrders.map((ord) => (
                <div key={ord.id} className="booking-item-card row" style={{ flexWrap: "wrap", gap: 12 }}>
                  <div className="stack" style={{ gap: 4 }}>
                    <div className="row" style={{ justifyContent: "flex-start", gap: 8, flexWrap: "wrap" }}>
                      <span className="gallery-tag">{ord.invoiceNumber}</span>
                      <span className="badge-verified">{ord.pickup.status}</span>
                    </div>
                    <strong>{ord.items.map((i) => `${i.qty}× ${i.name}`).join(" · ")}</strong>
                    <div className="muted small" style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <MapPin size={12} />
                      <span>
                        {ord.pickup.location} · {ord.pickup.date} ({ord.pickup.timeSlot}) ·{" "}
                        {ord.billing.paymentMethod}
                      </span>
                    </div>
                  </div>
                  <div className="row" style={{ gap: 12 }}>
                    <strong style={{ color: "var(--gold)" }}>{formatFcfa(ord.totalFcfa)}</strong>
                    <button
                      type="button"
                      className="btn btn-outline small btn-icon"
                      onClick={() => openBrandedInvoicePdf(ord)}
                    >
                      <FileText size={14} strokeWidth={2} />
                      <span>Facture PDF</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* SECTION 4: ÉCOSYSTÈME PARTENAIRES & ACTIVATIONS (EN BAS DE PAGE) */}
      <section id="partenaires" className="stack" style={{ gap: 18 }}>
        <div className="section-header-luxury" style={{ textAlign: "left", margin: 0 }}>
          <span className="eyebrow-gold">Écosystème Business &amp; Activation de Marques</span>
          <h2 className="section-title-luxury">
            Partenaires &amp; <span className="gold-gradient-text">Expériences sur le Parcours</span>
          </h2>
          <p className="section-desc-luxury" style={{ margin: "6px 0 0" }}>
            Sélection de produits partenaires disponibles à la commande et marques officielles du
            President Golf Members Club.
          </p>
        </div>

        {/* Listed Partner Products — all with Add to Cart buttons */}
        <div className="grid-3">
          {PARTNER_PRODUCT_DEMOS.map((item) => {
            const qty = cart[item.id] || 0;
            return (
              <div key={item.id} className="panel stack">
                <div className="listing-img-wrap">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="gallery-img"
                    unoptimized={item.image.endsWith(".svg")}
                  />
                </div>
                <div className="row">
                  <span className="gallery-tag">{item.category}</span>
                  {item.badge && <span className="badge-verified">{item.badge}</span>}
                </div>
                <h3 style={{ margin: 0, fontSize: 17 }}>{item.title}</h3>
                <p className="muted small" style={{ margin: 0 }}>
                  {item.activation}
                </p>
                <div className="row" style={{ marginTop: "auto", paddingTop: 10 }}>
                  <strong style={{ fontSize: 15, color: "var(--gold)" }}>
                    {formatFcfa(item.priceFcfa)}
                  </strong>
                  {qty === 0 ? (
                    <button
                      type="button"
                      className="btn btn-primary small btn-icon"
                      onClick={() => updateCart(item.id, 1)}
                    >
                      <ShoppingCart size={14} strokeWidth={2} />
                      <span>Ajouter au panier</span>
                    </button>
                  ) : (
                    <div className="row" style={{ gap: 8 }}>
                      <button
                        type="button"
                        className="btn btn-outline small"
                        onClick={() => updateCart(item.id, -1)}
                      >
                        −
                      </button>
                      <strong>{qty}</strong>
                      <button
                        type="button"
                        className="btn btn-outline small"
                        onClick={() => updateCart(item.id, 1)}
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Clickable Partner Logos with External Redirect Options */}
        <div className="panel stack" style={{ gap: 14 }}>
          <div className="row" style={{ flexWrap: "wrap" }}>
            <strong>Partenaires Officiels · Accès Direct</strong>
            <span className="muted small">Cliquez sur un logo partenaire pour ouvrir son portail</span>
          </div>
          <div className="grid-3">
            {partnerBrands.map((brand) => (
              <a
                key={brand.id}
                href={brand.redirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="partner-logo-card"
              >
                <div className="partner-logo-monogram" aria-hidden="true">
                  {brand.monogram}
                </div>
                <div className="stack" style={{ gap: 3, minWidth: 0, flex: 1 }}>
                  <div className="row" style={{ gap: 6 }}>
                    <strong style={{ fontSize: 14, color: "#e7cf98" }}>{brand.name}</strong>
                    <ExternalLink size={13} className="luxury-svg-icon" />
                  </div>
                  <span className="muted small">{brand.sector}</span>
                  <span className="small" style={{ color: "#b6af9e", lineHeight: 1.35 }}>
                    {brand.tagline}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>

        <div className="panel stack">
          <strong>Secteurs partenaires ciblés</strong>
          <div className="partner-pills-wrap">
            {PARTNER_SECTORS.map((sector) => (
              <span key={sector} className="partner-pill">
                {sector}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
