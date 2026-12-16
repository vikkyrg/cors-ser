const assert = require("node:assert/strict");
const { once } = require("node:events");
const { after, before, test } = require("node:test");
const createApp = require("../app");

const app = createApp({
  CLIENT_URL: "https://custom-client.example",
  ADMIN_URL: "https://custom-admin.example",
});

let server;
let baseUrl;

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) {
    server.close();
    await once(server, "close");
  }
});

test("allows local, deployed, and configured frontend origins", async () => {
  const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "https://cors-cli.vercel.app",
    "https://cors-ad.vercel.app",
    "https://custom-client.example",
    "https://custom-admin.example",
  ];

  for (const origin of allowedOrigins) {
    const response = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: origin },
    });

    assert.equal(response.status, 200, origin);
    assert.equal(response.headers.get("access-control-allow-origin"), origin);
    assert.equal(response.headers.get("access-control-allow-credentials"), "true");
  }
});

test("allows credentialed preflight requests from the deployed admin", async () => {
  const response = await fetch(`${baseUrl}/api/products`, {
    method: "OPTIONS",
    headers: {
      Origin: "https://cors-ad.vercel.app",
      "Access-Control-Request-Method": "POST",
      "Access-Control-Request-Headers": "content-type",
    },
  });

  assert.equal(response.status, 204);
  assert.equal(
    response.headers.get("access-control-allow-origin"),
    "https://cors-ad.vercel.app"
  );
  assert.equal(response.headers.get("access-control-allow-credentials"), "true");
  assert.match(response.headers.get("access-control-allow-methods"), /POST/);
  assert.match(response.headers.get("access-control-allow-headers"), /Content-Type/i);
});

test("does not grant CORS access to unknown origins", async () => {
  const response = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: "https://untrusted.example" },
  });

  assert.equal(response.status, 200);
  assert.equal(response.headers.get("access-control-allow-origin"), null);
});
