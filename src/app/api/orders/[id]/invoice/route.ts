import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/orders/[id]/invoice — returns a self-contained HTML invoice
// (Content-Type: text/html) suitable for printing via the browser's
// print-to-PDF dialog. No external CSS or PDF library is used.
type Ctx = { params: Promise<{ id: string }> };

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatToman(n: number): string {
  // Render plain digits with thousands separators; the client's
  // toFa() helper is RTL-aware but here we just need a readable
  // Latin-formatted number for the printable invoice.
  return n.toLocaleString("en-US");
}

function firstImage(imagesJson: string | null | undefined): string {
  if (!imagesJson) return "";
  try {
    const arr = JSON.parse(imagesJson) as unknown;
    if (Array.isArray(arr) && arr.length > 0 && typeof arr[0] === "string") {
      return arr[0] as string;
    }
  } catch {
    // ignore
  }
  return "";
}

export async function GET(_req: NextRequest, ctx: Ctx) {
  try {
    const { id } = await ctx.params;

    const order = await db.order.findUnique({
      where: { id },
      include: {
        items: { include: { product: true } },
        user: true,
      },
    });

    if (!order) {
      return new NextResponse("<h1>Invoice not found</h1>", {
        status: 404,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    const invoiceNo = `AP-${order.id.slice(-8).toUpperCase()}`;
    const dateStr = order.createdAt.toLocaleDateString("en-GB", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const rowsHtml = order.items
      .map((it, idx) => {
        const name = it.product?.name ?? "Product";
        const img = firstImage(it.product?.images);
        const lineTotal = it.price * it.quantity;
        return `
          <tr>
            <td>${idx + 1}</td>
            <td>
              ${
                img
                  ? `<img src="${escapeHtml(img)}" alt="" width="40" height="40" style="object-fit:contain;vertical-align:middle;border-radius:6px;background:#f3f4f6;" /> `
                  : ""
              }
              ${escapeHtml(name)}
            </td>
            <td style="text-align:center;">${it.quantity}</td>
            <td style="text-align:right;">${formatToman(it.price)}</td>
            <td style="text-align:right;font-weight:600;">${formatToman(
              lineTotal
            )}</td>
          </tr>`;
      })
      .join("");

    const customerName =
      order.user?.name ??
      (order.phone ? escapeHtml(order.phone) : "Customer");
    const customerEmail = order.user?.email ?? "";
    const customerPhone = order.phone ?? "";
    const address = order.address ?? "";

    const html = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Invoice ${invoiceNo} — ApplePlus</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, "Vazirmatn", "Segoe UI", Tahoma, Arial, sans-serif;
      color: #1d1d1f;
      background: #ffffff;
      margin: 0;
      padding: 32px;
      line-height: 1.6;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 2px solid #0071e3;
      padding-bottom: 16px;
      margin-bottom: 24px;
    }
    .brand {
      font-size: 26px;
      font-weight: 700;
      color: #0071e3;
      letter-spacing: -0.5px;
    }
    .brand small {
      display: block;
      font-size: 12px;
      color: #6e6e73;
      font-weight: 400;
      margin-top: 2px;
    }
    .invoice-meta { text-align: left; }
    .invoice-meta .label { color: #6e6e73; font-size: 12px; }
    .invoice-meta .value { font-weight: 600; }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-bottom: 24px;
    }
    .box {
      background: #f5f5f7;
      border-radius: 12px;
      padding: 16px 20px;
    }
    .box h3 {
      margin: 0 0 8px 0;
      font-size: 12px;
      color: #6e6e73;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      font-weight: 600;
    }
    .box p { margin: 2px 0; font-size: 14px; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 24px;
      font-size: 14px;
    }
    th {
      background: #f5f5f7;
      color: #6e6e73;
      text-align: right;
      padding: 10px 12px;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      font-weight: 600;
      border-bottom: 1px solid #e5e5ea;
    }
    th:first-child { width: 32px; }
    th:nth-child(3),
    th:nth-child(4),
    th:nth-child(5) { text-align: center; }
    th:nth-child(4),
    th:nth-child(5) { text-align: right; }
    td {
      padding: 10px 12px;
      border-bottom: 1px solid #e5e5ea;
      vertical-align: middle;
    }
    .total-row {
      background: #f5f5f7;
      font-size: 16px;
    }
    .total-row td { font-weight: 700; border-top: 2px solid #0071e3; }
    .footer {
      margin-top: 32px;
      padding-top: 16px;
      border-top: 1px solid #e5e5ea;
      text-align: center;
      color: #6e6e73;
      font-size: 12px;
    }
    .status-badge {
      display: inline-block;
      padding: 3px 10px;
      background: #0071e3;
      color: #fff;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    @media print {
      body { padding: 0; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">
      ApplePlus
      <small>مرجع موبایل اورجینال اصفهان</small>
    </div>
    <div class="invoice-meta">
      <div><span class="label">Invoice #</span> <span class="value">${escapeHtml(
        invoiceNo
      )}</span></div>
      <div><span class="label">Date</span> <span class="value">${escapeHtml(
        dateStr
      )}</span></div>
      <div style="margin-top:6px;"><span class="status-badge">${escapeHtml(
        order.status
      )}</span></div>
    </div>
  </div>

  <div class="grid">
    <div class="box">
      <h3>Bill To</h3>
      <p><strong>${escapeHtml(customerName)}</strong></p>
      ${customerEmail ? `<p>${escapeHtml(customerEmail)}</p>` : ""}
      ${customerPhone ? `<p>${escapeHtml(customerPhone)}</p>` : ""}
      ${
        address
          ? `<p>${escapeHtml(address)}</p>`
          : ""
      }
    </div>
    <div class="box">
      <h3>From</h3>
      <p><strong>ApplePlus</strong></p>
      <p>اصفهان، خیابان فردوسی، بازار موبایل، پلاک ۱۵</p>
      <p>+98 31 6677 1234</p>
      <p>https://appleplus.ir</p>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>#</th>
        <th>Product</th>
        <th>Qty</th>
        <th>Unit Price (Toman)</th>
        <th>Total (Toman)</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
      <tr class="total-row">
        <td colspan="4" style="text-align:right;">Grand Total</td>
        <td style="text-align:right;">${formatToman(order.total)}</td>
      </tr>
    </tbody>
  </table>

  <div class="footer">
    <p>Thanks for your purchase from ApplePlus — گارانتی اورجینال ۱۸ ماهه روی تمام محصولات.</p>
    <p>This is a computer-generated invoice and does not require a signature.</p>
  </div>
</body>
</html>`;

    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[orders/invoice GET]", err);
    const message = err instanceof Error ? err.message : "render-failed";
    return new NextResponse(
      `<!DOCTYPE html><html><body><h1>Invoice error</h1><pre>${escapeHtml(
        message
      )}</pre></body></html>`,
      {
        status: 500,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      }
    );
  }
}
