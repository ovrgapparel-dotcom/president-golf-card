"use client";

import { useEffect, useState } from "react";
import {
  BOUTIQUE_PRODUCTS,
  HOTEL_SERVICES,
  formatFcfa,
  loadBoutiqueCart,
  loadHotelRequests,
  saveBoutiqueCart,
  saveHotelRequests,
  type HotelBookingRequest,
} from "@/lib/members-club";

export function HotelBoutiqueHub() {
  const [selectedServiceId, setSelectedServiceId] = useState(HOTEL_SERVICES[0].id);
  const [requestDate, setRequestDate] = useState("2026-12-19");
  const [guests, setGuests] = useState(2);
  const [notes, setNotes] = useState("");
  const [hotelRequests, setHotelRequests] = useState<HotelBookingRequest[]>([]);
  const [hotelMsg, setHotelMsg] = useState<string | null>(null);

  const [cart, setCart] = useState<Record<string, number>>({});
  const [orderMsg, setOrderMsg] = useState<string | null>(null);

  useEffect(() => {
    setHotelRequests(loadHotelRequests());
    setCart(loadBoutiqueCart());
  }, []);

  function handleSubmitHotelRequest(e: React.FormEvent) {
    e.preventDefault();
    const svc = HOTEL_SERVICES.find((s) => s.id === selectedServiceId) ?? HOTEL_SERVICES[0];
    const req: HotelBookingRequest = {
      id: `hr-${Date.now()}`,
      serviceId: svc.id,
      serviceTitle: svc.title,
      date: requestDate,
      guests,
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    const updated = [req, ...hotelRequests];
    setHotelRequests(updated);
    saveHotelRequests(updated);
    setNotes("");
    setHotelMsg(`Demande transmise à la conciergerie SONAPIE pour le ${requestDate}.`);
    setTimeout(() => setHotelMsg(null), 4000);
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
    setCart({});
    saveBoutiqueCart({});
    setOrderMsg(
      "Réservation Pro-Shop enregistrée ! Vos articles sont mis de côté à l'accueil du Club House."
    );
    setTimeout(() => setOrderMsg(null), 5000);
  }

  return (
    <div className="stack" style={{ gap: 40 }}>
      {/* SECTION 1: HÔTEL PRÉSIDENT · SONAPIE SERVICES */}
      <section className="stack" style={{ gap: 18 }}>
        <div className="section-header-luxury" style={{ textAlign: "left", margin: 0 }}>
          <span className="eyebrow-gold">Hôtellerie 5 Étoiles · Gestion SONAPIE</span>
          <h2 className="section-title-luxury">
            Services <span className="gold-gradient-text">Hôtel Président &amp; Conciergerie</span>
          </h2>
          <p className="section-desc-luxury" style={{ margin: "6px 0 0" }}>
            Avantages exclusifs pour les membres du President Golf Members Club à Yamoussoukro.
          </p>
        </div>

        <div className="grid-2">
          {HOTEL_SERVICES.map((svc) => (
            <div key={svc.id} className="panel stack">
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
                  onClick={() => setSelectedServiceId(svc.id)}
                >
                  Sélectionner
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="grid-2" style={{ alignItems: "start" }}>
          <form onSubmit={handleSubmitHotelRequest} className="panel stack">
            <h3 style={{ margin: 0 }}>Demande Conciergerie Hôtel Président (SONAPIE)</h3>
            {hotelMsg && <div className="notice">{hotelMsg}</div>}

            <div className="field">
              <label htmlFor="hotel-service">Service souhaité</label>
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
              Envoyer la demande à la conciergerie
            </button>
          </form>

          <div className="panel stack">
            <h3 style={{ margin: 0 }}>Mes Demandes Hôtelières ({hotelRequests.length})</h3>
            {hotelRequests.length === 0 ? (
              <p className="muted" style={{ margin: 0 }}>
                Aucune demande enregistrée. Utilisez le formulaire pour réserver une suite, la
                table du golf ou une navette SONAPIE.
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
      </section>

      {/* SECTION 2: BOUTIQUE OFFICIELLE PRO-SHOP */}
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
            <strong>Panier Pro-Shop ({cartCount} article{cartCount > 1 ? "s" : ""})</strong>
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
      </section>
    </div>
  );
}
