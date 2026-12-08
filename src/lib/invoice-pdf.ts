import { formatFcfa, type MemberOrderRecord } from "@/lib/members-club";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function buildBrandedInvoiceHtml(order: MemberOrderRecord, origin = ""): string {
  const issueDate = new Date(order.createdAt).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const logoSrc = origin ? `${origin}/logo.png` : "/logo.png";

  const rowsHtml = order.items
    .map((item) => {
      const lineTotal = item.qty * item.priceFcfa;
      return `
        <tr>
          <td>${escapeHtml(item.name)}</td>
          <td style="text-align:center;">${item.qty}</td>
          <td style="text-align:right;">${escapeHtml(formatFcfa(item.priceFcfa))}</td>
          <td style="text-align:right;font-weight:700;">${escapeHtml(formatFcfa(lineTotal))}</td>
        </tr>
      `;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>Facture ${escapeHtml(order.invoiceNumber)} — President Golf Members Club</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 28px;
      font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
      background: #f4f1ea;
      color: #161817;
    }
    .invoice-sheet {
      max-width: 820px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #d6c396;
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 18px 40px rgba(0, 0, 0, 0.1);
    }
    .invoice-header {
      background: #080909;
      color: #e7cf98;
      padding: 28px 32px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      border-bottom: 3px solid #c89f53;
    }
    .brand-block {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .brand-logo {
      width: 60px;
      height: 60px;
      object-fit: contain;
      background: rgba(255, 255, 255, 0.04);
      border-radius: 12px;
      padding: 4px;
      border: 1px solid rgba(200, 159, 83, 0.45);
    }
    .brand-title {
      font-size: 20px;
      font-weight: 800;
      letter-spacing: 0.02em;
      color: #e7cf98;
    }
    .brand-sub {
      font-size: 12px;
      color: #cfc6b2;
      margin-top: 3px;
    }
    .invoice-meta {
      text-align: right;
    }
    .invoice-label {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: #c89f53;
      font-weight: 700;
    }
    .invoice-num {
      font-size: 18px;
      font-weight: 800;
      color: #ffffff;
      margin-top: 4px;
    }
    .invoice-body {
      padding: 28px 32px;
    }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px;
      margin-bottom: 24px;
    }
    .info-box {
      border: 1px solid #e6dfd0;
      background: #fbfaf7;
      border-radius: 10px;
      padding: 14px 16px;
      font-size: 13px;
      line-height: 1.55;
    }
    .info-box h3 {
      margin: 0 0 8px;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.09em;
      color: #8f6b24;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 8px;
      font-size: 13px;
    }
    th {
      background: #121514;
      color: #e7cf98;
      text-align: left;
      padding: 11px 12px;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    td {
      padding: 12px;
      border-bottom: 1px solid #ece7db;
    }
    .totals-box {
      margin-top: 18px;
      margin-left: auto;
      max-width: 300px;
      border: 1px solid #d6c396;
      background: #fbf7eb;
      border-radius: 10px;
      padding: 14px 16px;
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
      margin-bottom: 6px;
    }
    .total-grand {
      border-top: 1px solid #d6c396;
      padding-top: 8px;
      margin-top: 8px;
      margin-bottom: 0;
      font-size: 16px;
      font-weight: 800;
      color: #080909;
    }
    .invoice-footer {
      border-top: 1px solid #ece7db;
      padding: 18px 32px;
      background: #faf8f3;
      font-size: 12px;
      color: #5c574d;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
    }
    .actions-bar {
      max-width: 820px;
      margin: 0 auto 16px;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }
    .print-btn {
      background: #080909;
      color: #e7cf98;
      border: 1px solid #c89f53;
      border-radius: 999px;
      padding: 10px 18px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .actions-bar { display: none; }
      .invoice-sheet { box-shadow: none; border-radius: 0; }
    }
  </style>
</head>
<body>
  <div class="actions-bar">
    <button class="print-btn" onclick="window.print()">Imprimer / Enregistrer en PDF</button>
  </div>
  <div class="invoice-sheet">
    <div class="invoice-header">
      <div class="brand-block">
        <img src="${escapeHtml(logoSrc)}" alt="President Golf Members Club" class="brand-logo" />
        <div>
          <div class="brand-title">PRESIDENT GOLF MEMBERS CLUB</div>
          <div class="brand-sub">Pro-Shop Officiel &amp; Club House · Yamoussoukro, Côte d&apos;Ivoire</div>
        </div>
      </div>
      <div class="invoice-meta">
        <div class="invoice-label">Facture Officielle</div>
        <div class="invoice-num">${escapeHtml(order.invoiceNumber)}</div>
        <div class="brand-sub">Émise le ${escapeHtml(issueDate)}</div>
      </div>
    </div>

    <div class="invoice-body">
      <div class="info-grid">
        <div class="info-box">
          <h3>Facturation Membre</h3>
          <div><strong>${escapeHtml(order.billing.fullName)}</strong></div>
          <div>ID Membre : ${escapeHtml(order.memberId)}</div>
          <div>E-mail : ${escapeHtml(order.billing.email)}</div>
          <div>Téléphone : ${escapeHtml(order.billing.phone)}</div>
          <div>Mode de règlement : <strong>${escapeHtml(order.billing.paymentMethod)}</strong></div>
        </div>
        <div class="info-box">
          <h3>Modalités de Retrait</h3>
          <div>Lieu : <strong>${escapeHtml(order.pickup.location)}</strong></div>
          <div>Date prévue : <strong>${escapeHtml(order.pickup.date)}</strong></div>
          <div>Créneau : <strong>${escapeHtml(order.pickup.timeSlot)}</strong></div>
          <div>Statut actuel : <strong>${escapeHtml(order.pickup.status)}</strong></div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Article / Prestation</th>
            <th style="text-align:center;">Qté</th>
            <th style="text-align:right;">Prix Unitaire</th>
            <th style="text-align:right;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      <div class="totals-box">
        <div class="total-row">
          <span>Sous-total Pro-Shop</span>
          <span>${escapeHtml(formatFcfa(order.totalFcfa))}</span>
        </div>
        <div class="total-row">
          <span>Privilège Membre</span>
          <span>Inclus</span>
        </div>
        <div class="total-row total-grand">
          <span>Total TTC</span>
          <span>${escapeHtml(formatFcfa(order.totalFcfa))}</span>
        </div>
      </div>
    </div>

    <div class="invoice-footer">
      <span>President Golf Members Club · Quartier administratif, BP 1024 Yamoussoukro</span>
      <span>Pro-Shop &amp; Conciergerie Hôtel Président (SONAPIE)</span>
    </div>
  </div>
  <script>
    window.addEventListener("load", function () {
      setTimeout(function () { window.print(); }, 350);
    });
  </script>
</body>
</html>`;
}

export function openBrandedInvoicePdf(order: MemberOrderRecord): void {
  if (typeof window === "undefined") return;
  const html = buildBrandedInvoiceHtml(order, window.location.origin);
  const popup = window.open("", "_blank", "noopener,noreferrer,width=920,height=780");
  if (popup) {
    popup.document.open();
    popup.document.write(html);
    popup.document.close();
    return;
  }

  // Fallback if popup blocked: download HTML invoice file directly
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${order.invoiceNumber}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
