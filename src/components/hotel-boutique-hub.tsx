"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Building2, ClipboardList, ExternalLink, Globe } from "lucide-react";
import {
  BOUTIQUE_PRODUCTS,
  HOTEL_RESERVATION_INFO,
  HOTEL_ROOM_TOURS,
  HOTEL_SERVICES,
  PARTNER_PRODUCT_DEMOS,
  PARTNER_SECTORS,
  formatFcfa,
  loadBoutiqueCart,
  loadBoutiqueOrders,
  loadHotelRequests,
  saveBoutiqueCart,
  saveBoutiqueOrders,
  saveHotelRequests,
  type HotelBookingRequest,
  type MemberOrderRecord,
} from "@/lib/members-club";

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
  const [orderMsg, setOrderMsg] = useState<string | null>(null);

  useEffect(() => {
    setHotelRequests(loadHotelRequests());
    setCart(loadBoutiqueCart());
    setBoutiqueOrders(loadBoutiqueOrders());
  }, []);

  const activeRoomTour =
    HOTEL_ROOM_TOURS.find((r) => r.id === selectedRoomTourId) ?? HOTEL_ROOM_TOURS[0];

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
  }

  const cartItems = BOUTIQUE_PRODUCTS.filter((p) => (cart[p.id] || 0) > 0);
  const cartTotal = cartItems.reduce((sum, p) => sum + p.priceFcfa * (cart[p.id] || 0), 0);
  const cartCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  function handleConfirmBoutiqueOrder() {
    if (cartCount === 0) return;
    const record: MemberOrderRecord = {
      id: `ord-${Date.now()}`,
      items: cartItems.map((p) => ({
        name: p.name,
        qty: cart[p.id] || 1,
        priceFcfa: p.priceFcfa,
      })),
      totalFcfa: cartTotal,
      createdAt: new Date().toISOString(),
    };
    const updatedOrders = [record, ...boutiqueOrders];
    setBoutiqueOrders(updatedOrders);
    saveBoutiqueOrders(updatedOrders);
    setCart({});
    saveBoutiqueCart({});
    setOrderMsg(
      "Réservation Pro-Shop enregistrée ! Vos articles sont mis de côté à l'accueil du Club House."
    );
    setTimeout(() => setOrderMsg(null), 5000);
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
                <strong style={{ color: "var(--green)" }}>{svc.priceLabel}</strong>
                <button
                  type="button"
                  className="btn btn-outline small"
                  onClick={() => {
                    setSelectedServiceId(svc.id);
                    setBookingMode("concierge");
                  }}
                >
                  Sélectionner
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Switch between Concierge Request & Official Hôtel Président Reservation Embed */}
        <div className="club-tabs-bar">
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
              {hotelMsg && (
                <div className="notice" style={{ borderColor: "var(--green)", background: "#edf6f0" }}>
                  {hotelMsg}
                </div>
              )}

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

              <button type="submit" className="btn btn-primary">
                Envoyer la demande de réservation
              </button>
            </form>

            <div className="stack">
              {/* Official Hotel Contacts */}
              <div className="panel stack" style={{ background: "#f7faf8" }}>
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
            Réservez vos équipements et tenues officielles du club et retirez-les au Pro-Shop avant
            votre départ.
          </p>
        </div>

        {orderMsg && <div className="notice">{orderMsg}</div>}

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
                  <strong style={{ fontSize: 15, color: "var(--green)" }}>
                    {formatFcfa(product.priceFcfa)}
                  </strong>
                  {qty === 0 ? (
                    <button
                      type="button"
                      className="btn btn-primary small"
                      onClick={() => updateCart(product.id, 1)}
                    >
                      + Ajouter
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
        <div className="panel row" style={{ flexWrap: "wrap", background: "#f7faf8" }}>
          <div>
            <strong>
              Panier Pro-Shop ({cartCount} article{cartCount > 1 ? "s" : ""})
            </strong>
            <div className="muted small">
              Retrait &amp; règlement au Club House · Remise membre appliquée sur place
            </div>
          </div>
          <div className="row" style={{ gap: 14 }}>
            <strong style={{ fontSize: 18, color: "var(--green)" }}>{formatFcfa(cartTotal)}</strong>
            <button
              type="button"
              className="btn btn-gold"
              disabled={cartCount === 0}
              onClick={handleConfirmBoutiqueOrder}
            >
              Réserver au Pro-Shop
            </button>
          </div>
        </div>

        {boutiqueOrders.length > 0 && (
          <div className="panel stack">
            <h3 style={{ margin: 0 }}>Historique des Réservations Pro-Shop ({boutiqueOrders.length})</h3>
            <div className="stack">
              {boutiqueOrders.map((ord) => (
                <div key={ord.id} className="booking-item-card row" style={{ flexWrap: "wrap" }}>
                  <div>
                    <strong>{ord.items.map((i) => `${i.qty}× ${i.name}`).join(" · ")}</strong>
                    <div className="muted small">
                      {new Date(ord.createdAt).toLocaleDateString("fr-FR")}
                    </div>
                  </div>
                  <strong style={{ color: "var(--green)" }}>{formatFcfa(ord.totalFcfa)}</strong>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* SECTION 4: ÉCOSYSTÈME PARTENAIRES & ACTIVATIONS (PHASE 3) */}
      <section id="partenaires" className="stack" style={{ gap: 18 }}>
        <div className="section-header-luxury" style={{ textAlign: "left", margin: 0 }}>
          <span className="eyebrow-gold">Écosystème Business &amp; Activation de Marques</span>
          <h2 className="section-title-luxury">
            Partenaires &amp; <span className="gold-gradient-text">Expériences sur le Parcours</span>
          </h2>
          <p className="section-desc-luxury" style={{ margin: "6px 0 0" }}>
            Secteurs partenaires éligibles et formats d&apos;activation lifestyle — toute
            activation physique ou commerciale reste soumise à l&apos;accord du club et de
            l&apos;hôtel.
          </p>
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

        <div className="grid-3">
          {PARTNER_PRODUCT_DEMOS.map((item) => (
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
              </div>
              <h3 style={{ margin: 0, fontSize: 17 }}>{item.title}</h3>
              <p className="muted small" style={{ margin: 0 }}>
                {item.activation}
              </p>
            </div>
          ))}
        </div>

        <p className="muted small" style={{ margin: 0 }}>
          Maquettes de démonstration, à remplacer par les produits et logos des marques
          partenaires, sous réserve de l&apos;accord du club et de l&apos;hôtel.
        </p>
      </section>
    </div>
  );
}
