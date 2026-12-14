const http = require("node:http");
const { URL } = require("node:url");

const PORT = Number(process.env.PORT || 4173);

const ACCOUNTS = [
  { id: "USD-NOSTRO-01", currency: "USD", balance: 12500000.0, region: "NA" },
  { id: "EUR-NOSTRO-02", currency: "EUR", balance: 8400000.0, region: "EMEA" },
];

const payments = [
  {
    id: "PAY-1001",
    sourceAccount: "USD-NOSTRO-01",
    beneficiary: "Acme Treasury Corp",
    amount: 25000.0,
    currency: "USD",
    status: "SETTLED",
  },
];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function isAuthenticated(req) {
  const cookie = req.headers.cookie || "";
  return cookie.split(";").some((part) => part.trim() === "cm_session=active");
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    ...extraHeaders,
  });
  res.end(JSON.stringify(payload));
}

function sendHtml(res, statusCode, html) {
  res.writeHead(statusCode, { "Content-Type": "text/html; charset=utf-8" });
  res.end(html);
}

const loginHtml = () => `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Cash Management Portal - Sign In</title></head>
<body>
  <main>
    <h1>CIB Cash Management Portal</h1>
    <p>Synthetic test application for Selenium-to-Playwright migration.</p>
    <form id="login-form">
      <label for="operator-id">Operator ID</label>
      <input id="operator-id" name="operatorId" data-testid="username-input" type="text" required />
      <label for="passcode">Passcode</label>
      <input id="passcode" name="passcode" data-testid="password-input" type="password" required />
      <button type="submit" data-testid="login-submit">Sign In</button>
    </form>
    <p id="login-error" role="alert" data-testid="login-error" hidden></p>
  </main>
  <script>
    document.getElementById("login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const operatorId = document.getElementById("operator-id").value;
      const passcode = document.getElementById("passcode").value;
      const errEl = document.getElementById("login-error");
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operatorId, passcode })
      });
      if (res.ok) {
        window.location.href = "/dashboard";
      } else {
        const body = await res.json();
        errEl.textContent = body.error || "Authentication failed";
        errEl.hidden = false;
      }
    });
  </script>
</body>
</html>`;

const dashboardHtml = () => {
  const rows = payments
    .map(
      (p) =>
        `<tr data-testid="payment-row-${escapeHtml(p.id)}"><td>${escapeHtml(p.id)}</td><td>${escapeHtml(
          p.sourceAccount
        )}</td><td>${escapeHtml(p.beneficiary)}</td><td>${p.amount.toFixed(2)} ${escapeHtml(
          p.currency
        )}</td><td>${escapeHtml(p.status)}</td></tr>`
    )
    .join("");

  const accountCards = ACCOUNTS.map(
    (a) =>
      `<li data-testid="account-card-${escapeHtml(a.id)}"><strong>${escapeHtml(
        a.id
      )}</strong> (${escapeHtml(a.region)}): ${a.balance.toLocaleString("en-US", {
        minimumFractionDigits: 2,
      })} ${escapeHtml(a.currency)}</li>`
  ).join("");

  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Cash Management Dashboard</title></head>
<body>
  <header>
    <h1>Liquidity &amp; Payments Dashboard</h1>
    <nav>
      <a href="/payments/new" data-testid="new-wire-link">New Wire Payment</a>
    </nav>
  </header>
  <section aria-labelledby="accounts-heading">
    <h2 id="accounts-heading">Nostro Accounts</h2>
    <ul>${accountCards}</ul>
  </section>
  <section aria-labelledby="payments-heading">
    <h2 id="payments-heading">Recent Wire Transfers</h2>
    <table>
      <thead><tr><th>ID</th><th>Source</th><th>Beneficiary</th><th>Amount</th><th>Status</th></tr></thead>
      <tbody id="payments-table-body">${rows}</tbody>
    </table>
  </section>
</body>
</html>`;
};

const newPaymentHtml = () => `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>New Wire Payment</title></head>
<body>
  <main>
    <h1>Initiate Wire Payment</h1>
    <form id="wire-form">
      <label for="source-account">Source Account</label>
      <select id="source-account" name="sourceAccount" data-testid="source-account">
        <option value="USD-NOSTRO-01">USD-NOSTRO-01</option>
        <option value="EUR-NOSTRO-02">EUR-NOSTRO-02</option>
      </select>
      <label for="beneficiary">Beneficiary</label>
      <input id="beneficiary" name="beneficiary" data-testid="beneficiary-input" type="text" required />
      <label for="amount">Amount</label>
      <input id="amount" name="amount" data-testid="amount-input" type="number" step="0.01" required />
      <button type="submit" data-testid="submit-wire">Submit Wire</button>
    </form>
    <p id="wire-status" role="status" data-testid="wire-status" hidden></p>
    <p id="wire-error" role="alert" data-testid="wire-error" hidden></p>
    <a href="/dashboard" data-testid="back-to-dashboard">Back to Dashboard</a>
  </main>
  <script>
    document.getElementById("wire-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = document.getElementById("wire-error");
      const statusEl = document.getElementById("wire-status");
      errEl.hidden = true;
      statusEl.hidden = true;
      const payload = {
        sourceAccount: document.getElementById("source-account").value,
        beneficiary: document.getElementById("beneficiary").value,
        amount: Number(document.getElementById("amount").value)
      };
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const body = await res.json();
      if (res.ok) {
        statusEl.textContent = "Submitted " + body.id + " (" + body.status + ")";
        statusEl.hidden = false;
      } else {
        errEl.textContent = body.error || "Payment rejected";
        errEl.hidden = false;
      }
    });
  </script>
</body>
</html>`;

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const path = url.pathname;

  if (req.method === "GET" && path === "/health") {
    return sendJson(res, 200, { status: "ok" });
  }
  if (req.method === "GET" && (path === "/" || path === "/login")) {
    return sendHtml(res, 200, loginHtml());
  }
  if (req.method === "POST" && path === "/api/login") {
    const body = await readJsonBody(req);
    if (body.operatorId === "operator01" && body.passcode === "CashOps!2026") {
      return sendJson(
        res,
        200,
        { ok: true, operator: body.operatorId },
        { "Set-Cookie": "cm_session=active; Path=/; HttpOnly; SameSite=Lax" }
      );
    }
    return sendJson(res, 401, { error: "Invalid operator credentials" });
  }
  if (req.method === "GET" && path === "/dashboard") {
    if (!isAuthenticated(req)) {
      res.writeHead(302, { Location: "/login" });
      return res.end();
    }
    return sendHtml(res, 200, dashboardHtml());
  }
  if (req.method === "GET" && path === "/payments/new") {
    if (!isAuthenticated(req)) {
      res.writeHead(302, { Location: "/login" });
      return res.end();
    }
    return sendHtml(res, 200, newPaymentHtml());
  }
  if (req.method === "GET" && path === "/api/accounts") {
    return sendJson(res, 200, { accounts: ACCOUNTS });
  }
  if (req.method === "GET" && path === "/api/payments") {
    return sendJson(res, 200, { payments });
  }
  if (req.method === "POST" && path === "/api/payments") {
    const body = await readJsonBody(req);
    const amount = Number(body.amount);
    if (!body.beneficiary || !Number.isFinite(amount) || amount <= 0) {
      return sendJson(res, 400, { error: "Amount must be greater than zero and beneficiary is required" });
    }
    if (amount > 5000000) {
      return sendJson(res, 422, { error: "Amount exceeds single-wire limit of 5,000,000" });
    }
    const account = ACCOUNTS.find((a) => a.id === body.sourceAccount);
    if (!account) {
      return sendJson(res, 400, { error: "Unknown source account" });
    }
    // Simulate realistic async settlement check delay to showcase auto-waiting vs sleep
    await new Promise((resolve) => setTimeout(resolve, 120));
    const created = {
      id: `PAY-${1000 + payments.length + 1}`,
      sourceAccount: account.id,
      beneficiary: String(body.beneficiary).trim(),
      amount,
      currency: account.currency,
      status: "PENDING_RELEASE",
    };
    payments.push(created);
    return sendJson(res, 201, created);
  }

  return sendJson(res, 404, { error: "Not found" });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Cash Management Portal listening on http://127.0.0.1:${PORT}`);
});
