import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import app from "../src/app.js";

// These tests exercise the real Express stack over HTTP for routes that do not
// need PostgreSQL (health, 404, body limits, security headers, compression, rate limit).
let server: Server;
let baseUrl = "";

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => server.once("listening", () => resolve()));
  const { port } = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
});

describe("health", () => {
  it("returns 200 with status ok", async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    assert.equal(response.status, 200);
    const body = (await response.json()) as { status: string; service: string };
    assert.equal(body.status, "ok");
    assert.equal(body.service, "niyo-arts-backend");
  });
});

describe("unknown routes", () => {
  it("returns a JSON 404 with the requested route", async () => {
    const response = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(response.status, 404);
    const body = (await response.json()) as { message: string };
    assert.equal(body.message, "Route not found: GET /api/does-not-exist");
  });
});

describe("request safety", () => {
  it("rejects bodies over the 1 MB limit without crashing", async () => {
    const oversized = JSON.stringify({ message: "x".repeat(1_100_000) });
    const response = await fetch(`${baseUrl}/api/contact`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: oversized,
    });
    assert.equal(response.status, 413);
  });

  it("returns 400 for malformed JSON instead of a 500", async () => {
    const response = await fetch(`${baseUrl}/api/contact`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{not json",
    });
    assert.equal(response.status, 400);
  });

  it("hides the framework header and sets helmet security headers", async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    assert.equal(response.headers.get("x-powered-by"), null);
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  });

  it("sends a rate limit header", async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    assert.ok(response.headers.get("ratelimit"), "expected a RateLimit header");
  });
});

describe("compression", () => {
  it("gzips large responses when the client accepts it", async () => {
    const longPath = `/api/${"a".repeat(2_000)}`;
    const response = await fetch(`${baseUrl}${longPath}`, {
      headers: { "accept-encoding": "gzip" },
    });
    assert.equal(response.status, 404);
    assert.equal(response.headers.get("content-encoding"), "gzip");
  });
});
