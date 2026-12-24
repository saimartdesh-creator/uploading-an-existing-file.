import { getStore } from "@netlify/blobs";
export const config = { path: "/api/settings" };
const keys = ["name","theme","message","offer","whatsapp","facebook","instagram","website","tiktok"];
export default async (req) => {
  const store = getStore({ name: "saimart", consistency: "strong" });
  if (req.method === "GET")
    return Response.json((await store.get("settings", { type: "json" })) || {}, { headers: { "cache-control": "no-store" } });
  if (req.method !== "POST") return new Response("Not allowed", { status: 405 });
  const pass = Netlify.env.get("ADMIN_PASSWORD");
  if (!pass || req.headers.get("x-password") !== encodeURIComponent(pass)) {
    await new Promise(r => setTimeout(r, 1500));
    return new Response("Wrong password", { status: 401 });
  }
  let body;
  try { body = await req.json(); } catch { return new Response("Bad data", { status: 400 }); }
  const clean = {};
  for (const k of keys) clean[k] = String(body?.[k] ?? "").trim().slice(0, 300);
  clean.whatsapp = clean.whatsapp.replace(/\D/g, "");
  for (const k of ["facebook","instagram","website","tiktok"])
    if (clean[k] && !clean[k].startsWith("https://")) return new Response(k + " link must start with https://", { status: 400 });
  await store.setJSON("settings", clean);
  return Response.json(clean);
};
