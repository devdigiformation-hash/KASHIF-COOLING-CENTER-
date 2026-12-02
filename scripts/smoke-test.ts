import assert from "node:assert/strict";

const BASE = process.env.SMOKE_BASE_URL || "http://127.0.0.1:3000";

async function expectOk(path: string, mustContain?: string) {
  const res = await fetch(`${BASE}${path}`);
  assert.equal(res.status, 200, `Expected 200 on ${path}, got ${res.status}`);
  if (mustContain) {
    const html = await res.text();
    assert.ok(
      html.includes(mustContain),
      `Expected ${path} body to contain "${mustContain}"`
    );
  }
  console.log(`PASS GET ${path} -> 200`);
}

async function run() {
  // 1. All public routes
  const routes = [
    ["/", "KASHIF COOLING CENTER"],
    ["/services", "Cooling"],
    ["/services/ac-service", "AC Service"],
    ["/services/ac-repair", "AC Repair"],
    ["/services/ac-installation", "AC Installation"],
    ["/services/fridge-repair", "Fridge Repair"],
    ["/services/freezer-repair", "Freezer Repair"],
    ["/services/oven-repair", "Oven Repair"],
    ["/services/home-appliances", "Home Appliances Service"],
    ["/book-service", "Book a Service Inspection"],
    ["/track-request", "Track Your Service Request"],
    ["/about", "5-Step Service Process"],
    ["/faq", "Frequently Asked Questions"],
    ["/contact", "DigiFormation"],
    ["/privacy", "Privacy Policy"],
    ["/terms", "Terms of Service"],
    ["/admin/login", "Operations Admin Sign-In"],
  ] as const;

  for (const [path, text] of routes) {
    await expectOk(path, text);
  }

  // Verify new WhatsApp number is active and old number is absent on Home & Contact
  for (const p of ["/", "/contact", "/services"]) {
    const html = await (await fetch(`${BASE}${p}`)).text();
    assert.ok(html.includes("923170062959"), `${p} missing 923170062959`);
    assert.ok(!html.includes("5099156"), `${p} still contains old number`);
  }
  console.log("PASS WhatsApp 923170062959 verified across pages");

  // 2. Reject invalid booking
  const badBooking = await fetch(`${BASE}/api/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      serviceSlug: "ac-service",
      applianceType: "Split AC",
      faultDescription: "short",
      customerName: "Test",
      customerPhone: "12345",
      areaName: "Test Area",
      address: "12",
      preferredDate: "2026-12-20",
      preferredWindow: "Morning",
      consentAccepted: false,
    }),
  });
  assert.equal(badBooking.status, 400, "Invalid booking should return 400");
  console.log("PASS invalid booking rejected -> 400");

  // 3. Create valid booking
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const uniquePhone = `0300${String(Date.now()).slice(-7)}`;
  const goodBooking = await fetch(`${BASE}/api/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      serviceSlug: "ac-repair",
      applianceType: "1.5 Ton DC Inverter Split AC",
      applianceBrand: "Sample Brand",
      faultDescription: "Automated smoke test fault description for verification.",
      customerName: "Smoke Test Customer",
      customerPhone: uniquePhone,
      areaName: "Bedian Road & DHA Phase 5–8 (Sample Area)",
      address: "House 99, Smoke Test Lane",
      preferredDate: tomorrow,
      preferredWindow: "Morning (09:00 AM – 12:00 PM)",
      consentAccepted: true,
      websiteTrap: "",
    }),
  });
  assert.equal(goodBooking.status, 201, "Valid booking should return 201");
  const bookingJson = (await goodBooking.json()) as {
    referenceCode: string;
    verificationPin: string;
  };
  assert.ok(bookingJson.referenceCode.startsWith("KCC-"));
  console.log(`PASS booking persisted -> ${bookingJson.referenceCode}`);

  // 4. Track request security & lookup
  const wrongTrack = await fetch(`${BASE}/api/track`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      referenceCode: bookingJson.referenceCode,
      verification: "000000",
    }),
  });
  assert.equal(wrongTrack.status, 404, "Wrong PIN must return 404");

  const goodTrack = await fetch(`${BASE}/api/track`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      referenceCode: bookingJson.referenceCode,
      verification: bookingJson.verificationPin,
    }),
  });
  assert.equal(goodTrack.status, 200, "Valid PIN must return 200");
  console.log("PASS customer tracking lookup verified");

  // 5. Unauthenticated admin boundary
  const unauthAdmin = await fetch(`${BASE}/api/admin/overview`);
  assert.equal(unauthAdmin.status, 401, "Unauthenticated admin must be 401");
  console.log("PASS unauthenticated admin blocked -> 401");

  // 6. Technician role boundary & Owner workflow
  const techLogin = await fetch(`${BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.ADMIN_SEED_TECH_EMAIL || "tech@kashifcooling.demo",
      password: process.env.ADMIN_SEED_TECH_PASSWORD || "KashifTech!2026",
    }),
  });
  assert.equal(techLogin.status, 200);
  const techCookie = techLogin.headers.get("set-cookie")?.split(";")[0] || "";
  const techUsers = await fetch(`${BASE}/api/admin/users`, {
    headers: { Cookie: techCookie },
  });
  assert.equal(techUsers.status, 403, "Technician must get 403 on /users");
  console.log("PASS role boundary (TECHNICIAN -> /users 403)");

  // Owner login
  const ownerLogin = await fetch(`${BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.ADMIN_SEED_OWNER_EMAIL || "owner@kashifcooling.demo",
      password: process.env.ADMIN_SEED_OWNER_PASSWORD || "KashifOwner!2026",
    }),
  });
  assert.equal(ownerLogin.status, 200);
  const ownerCookie = ownerLogin.headers.get("set-cookie")?.split(";")[0] || "";

  // Owner requests list + invoice PDF + report export
  const reqListRes = await fetch(`${BASE}/api/admin/requests`, {
    headers: { Cookie: ownerCookie },
  });
  assert.equal(reqListRes.status, 200);
  const reqListJson = (await reqListRes.json()) as {
    requests: Array<{ id: string; referenceCode: string; invoices: Array<{ id: string }> }>;
  };
  const createdReq = reqListJson.requests.find(
    (r) => r.referenceCode === bookingJson.referenceCode
  );
  assert.ok(createdReq, "Created booking must appear in admin requests");

  // Create invoice for created request
  const invRes = await fetch(`${BASE}/api/admin/invoices`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: ownerCookie },
    body: JSON.stringify({
      requestId: createdReq.id,
      lineItems: [{ description: "Smoke Test Inspection", qty: 1, unitPricePkr: 1500 }],
      taxRatePercent: 0,
      paymentStatus: "SENT",
    }),
  });
  assert.equal(invRes.status, 201);
  const invJson = (await invRes.json()) as { invoice: { id: string; totalPkr: number } };
  assert.equal(invJson.invoice.totalPkr, 1500);

  // Download PDF
  const pdfRes = await fetch(`${BASE}/api/invoices/${invJson.invoice.id}/pdf`, {
    headers: { Cookie: ownerCookie },
  });
  assert.equal(pdfRes.status, 200);
  assert.equal(pdfRes.headers.get("content-type"), "application/pdf");

  // Exports CSV, XLSX, PDF
  for (const fmt of ["csv", "xlsx", "pdf"]) {
    const exp = await fetch(
      `${BASE}/api/admin/reports/export?format=${fmt}&includeDemo=true`,
      { headers: { Cookie: ownerCookie } }
    );
    assert.equal(exp.status, 200, `Export ${fmt} failed`);
  }
  console.log("PASS Owner dispatch, PKR invoice PDF, and CSV/XLSX/PDF exports");
}

run().catch((err) => {
  console.error("SMOKE TEST FAILED:", err);
  process.exit(1);
});
