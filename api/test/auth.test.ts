import { test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { createClient } from "@supabase/supabase-js";
import { createApp } from "../src/app.js";

function fakeSupabase(role: string | null) {
  const client = createClient("http://localhost:9", "x");
  (client.auth as unknown as { getUser: unknown }).getUser = async (token: string) =>
    token === "good"
      ? { data: { user: { id: "11111111-1111-1111-1111-111111111111" } }, error: null }
      : { data: { user: null }, error: new Error("bad") };
  (client as unknown as { from: unknown }).from = () => ({
    select: () => ({
      eq: () => ({
        single: async () => ({ data: role ? { role, status: "verified" } : null }),
      }),
      order: async () => ({ data: [], error: null }),
    }),
  });
  return client;
}

async function request(role: string | null, path: string, init: RequestInit = {}) {
  const server = createApp(fakeSupabase(role), "http://localhost:3000").listen(0);
  const { port } = server.address() as AddressInfo;
  try {
    return await fetch(`http://localhost:${port}${path}`, init);
  } finally {
    server.close();
  }
}

test("health est public", async () => {
  const res = await request(null, "/health");
  assert.equal(res.status, 200);
});

test("sans token -> 401", async () => {
  const res = await request("admin", "/admin/users");
  assert.equal(res.status, 401);
});

test("token invalide -> 401", async () => {
  const res = await request("admin", "/admin/users", { headers: { Authorization: "Bearer nope" } });
  assert.equal(res.status, 401);
});

test("élève (non admin) -> 403", async () => {
  const res = await request("student", "/admin/users", { headers: { Authorization: "Bearer good" } });
  assert.equal(res.status, 403);
});

test("admin -> 200", async () => {
  const res = await request("admin", "/admin/users", { headers: { Authorization: "Bearer good" } });
  assert.equal(res.status, 200);
});

test("statut invalide -> 400", async () => {
  const res = await request("admin", "/admin/users/22222222-2222-2222-2222-222222222222", {
    method: "PATCH",
    headers: { Authorization: "Bearer good", "Content-Type": "application/json" },
    body: JSON.stringify({ status: "hacker" }),
  });
  assert.equal(res.status, 400);
});
