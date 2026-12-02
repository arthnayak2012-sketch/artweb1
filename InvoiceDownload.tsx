'use client';

import { CartItem } from '@/lib/cartStore';

interface InvoiceData {
  orderId: string;
  patientName: string;
  phone: string;
  tests: CartItem[];
  subtotal: number;
  collectionCharge: number;
  total: number;
  date: string;
  timeSlot: string;
  collectionType: 'lab' | 'home';
  detectedZone: string;
}

function esc(v: unknown): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function downloadInvoice(data: InvoiceData) {
  const rupee = (n: number) => '₹' + (Number(n) || 0).toLocaleString('en-IN');

  const printDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const collectionDate = new Date(data.date + 'T00:00:00').toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const tests = Array.isArray(data.tests) ? data.tests : [];

  const testsRows = tests
    .map(
      (item, idx) => `
      <div class="item">
        <div class="item-left">
          <span class="item-num">${idx + 1}</span>
          <span class="item-name">${esc(item.name)}</span>
        </div>
        <div class="item-price">${rupee(item.price)}</div>
      </div>`
    )
    .join('');

  const whereText =
    data.collectionType === 'home'
      ? `Home${data.detectedZone ? ' · ' + esc(data.detectedZone) : ''}`
      : 'At the Lab';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Bill ${esc(data.orderId)} - ARTH Medical Centre</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html { -webkit-text-size-adjust: 100%; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
      background: #eef2f7;
      color: #1e293b;
      font-size: 15px;
      line-height: 1.5;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .page {
      width: 100%;
      max-width: 520px;
      margin: 0 auto;
      background: #fff;
      min-height: 100vh;
    }
    .head {
      background: linear-gradient(135deg, #0f766e 0%, #0891b2 60%, #1d4ed8 100%);
      color: #fff;
      padding: 20px 16px;
    }
    .head h1 { font-size: 20px; font-weight: 800; line-height: 1.2; }
    .head p { font-size: 12px; opacity: .85; margin-top: 4px; }
    .bill-row {
      display: flex; justify-content: space-between; align-items: center;
      margin-top: 14px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,.3);
      font-size: 13px; gap: 8px; flex-wrap: wrap;
    }
    .bill-row strong { font-size: 16px; }
    .ok {
      background: #f0fdf4; color: #15803d; font-weight: 700; font-size: 13px;
      padding: 10px 16px; border-bottom: 1px solid #bbf7d0;
    }
    .body { padding: 16px; }
    .box {
      background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px;
      padding: 12px 14px; margin-bottom: 14px;
    }
    .box h2 {
      font-size: 12px; text-transform: uppercase; letter-spacing: .8px;
      color: #64748b; margin-bottom: 8px;
    }
    .row {
      display: flex; justify-content: space-between; gap: 12px;
      padding: 6px 0; border-bottom: 1px dashed #e2e8f0; font-size: 14px;
    }
    .row:last-child { border-bottom: none; }
    .row span:first-child { color: #64748b; flex-shrink: 0; }
    .row span:last-child { font-weight: 600; text-align: right; word-break: break-word; }
    .item {
      display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;
      padding: 10px 0; border-bottom: 1px solid #f1f5f9;
    }
    .item:last-child { border-bottom: none; }
    .item-left { display: flex; gap: 10px; min-width: 0; }
    .item-num { color: #94a3b8; font-weight: 700; font-size: 13px; }
    .item-name { font-weight: 600; font-size: 14px; word-break: break-word; }
    .item-price { font-weight: 700; white-space: nowrap; font-size: 14px; }
    .total-box {
      background: linear-gradient(90deg, #0f766e, #0891b2); color: #fff;
      border-radius: 10px; padding: 14px; margin-bottom: 14px;
    }
    .total-row { display: flex; justify-content: space-between; font-size: 14px; padding: 4px 0; }
    .total-row.big {
      border-top: 1px solid rgba(255,255,255,.35); margin-top: 6px; padding-top: 10px;
      font-size: 18px; font-weight: 800;
    }
    .pay {
      background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px;
      padding: 12px 14px; margin-bottom: 14px; font-size: 14px; color: #92400e;
    }
    .pay strong { display: block; margin-bottom: 2px; }
    .notes { font-size: 13px; color: #334155; padding-left: 18px; }
    .notes li { margin-bottom: 6px; }
    .foot {
      text-align: center; padding: 16px; font-size: 12px; color: #64748b;
      border-top: 1px solid #e2e8f0; background: #f8fafc;
    }
    .foot b { color: #0f766e; display: block; font-size: 14px; margin-bottom: 2px; }
    .print-btn {
      display: block; width: calc(100% - 32px); margin: 0 16px 16px; padding: 14px;
      background: #0f766e; color: #fff; border: 0; border-radius: 10px;
      font-size: 16px; font-weight: 700;
    }
    @media print {
      body { background: #fff; }
      .print-btn { display: none; }
      .page { max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="page">
    <div class="head">
      <h1>ARTH Medical Centre</h1>
      <p>Karwar, Karnataka · Phone: 7777873333</p>
      <div class="bill-row">
        <span>Bill</span>
        <strong>#${esc(data.orderId)}</strong>
        <span>${printDate}</span>
      </div>
    </div>

    <div class="ok">Booking confirmed · Pay in cash</div>

    <div class="body">
      <div class="box">
        <h2>Patient</h2>
        <div class="row"><span>Name</span><span>${esc(data.patientName)}</span></div>
        <div class="row"><span>Phone</span><span>${esc(data.phone)}</span></div>
        <div class="row"><span>Sample taken</span><span>${whereText}</span></div>
      </div>

      <div class="box">
        <h2>Visit</h2>
        <div class="row"><span>Date</span><span>${collectionDate}</span></div>
        <div class="row"><span>Time</span><span>${esc(data.timeSlot)}</span></div>
        <div class="row"><span>Payment</span><span>Cash</span></div>
      </div>

      <div class="box">
        <h2>Tests (${tests.length})</h2>
        ${testsRows}
      </div>

      <div class="total-box">
        <div class="total-row"><span>Tests total</span><span>${rupee(data.subtotal)}</span></div>
        <div class="total-row"><span>Home visit charge</span><span>${data.collectionCharge === 0 ? 'FREE' : rupee(data.collectionCharge)}</span></div>
        <div class="total-row"><span>Tax</span><span>None</span></div>
        <div class="total-row big"><span>Total to pay</span><span>${rupee(data.total)}</span></div>
      </div>

      <div class="pay">
        <strong>Pay ${rupee(data.total)} in cash</strong>
        Please keep this money ready when our person comes to take your sample.
      </div>

      <div class="box">
        <h2>Please note</h2>
        <ul class="notes">
          <li>This bill is made by computer. No sign is needed.</li>
          <li>Some tests need an empty stomach for 8 to 12 hours. Do not eat before the test.</li>
          <li>To change your time, call 7777873333 at least 2 hours before.</li>
          <li>Your reports will come on WhatsApp or email.</li>
        </ul>
      </div>
    </div>

    <button class="print-btn" onClick="window.print()">Save / Print Bill</button>

    <div class="foot">
      <b>Thank you 🙏</b>
      ARTH Medical Centre · Karwar · 7777873333
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank');
  if (!win) {
    const link = document.createElement('a');
    link.href = url;
    link.download = `ARTH_Bill_${data.orderId}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
