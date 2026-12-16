// Dépenses partagées du séjour, gardées dans une base Redis (Upstash, via le Marketplace de Vercel).
// Variables posées automatiquement par Vercel quand la base est reliée au projet.
const PEOPLE = ["Laurent", "Nathalie", "Elia", "Pauline", "Théo", "Lina", "Mathis"];
const KEY = "ski2026:depenses";

const redis = async (cmd) => {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw Object.assign(new Error("base absente"), { status: 503 });
  const r = await fetch(url, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(cmd) });
  if (!r.ok) throw Object.assign(new Error("base indisponible"), { status: 502 });
  return (await r.json()).result;
};

const clean = (x) => {
  if (!x || typeof x !== "object") return null;
  const id = String(x.id || "");
  const titre = String(x.titre || "").trim().slice(0, 60);
  const montant = Number(x.montant);
  const pour = Array.isArray(x.pour) ? [...new Set(x.pour.filter((p) => PEOPLE.includes(p)))] : [];
  const date = String(x.date || "");
  if (!/^[a-z0-9]{6,24}$/.test(id) || !titre || !Number.isInteger(montant) || montant <= 0 || montant >= 1e7) return null;
  if (!PEOPLE.includes(x.paye) || !pour.length || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  return { id, titre, montant, paye: x.paye, pour, date, cree: String(x.cree || "").slice(0, 30) };
};

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET") {
      const flat = (await redis(["HGETALL", KEY])) || [];
      const depenses = [];
      for (let i = 1; i < flat.length; i += 2) { try { depenses.push(JSON.parse(flat[i])); } catch (e) {} }
      return res.status(200).json({ depenses });
    }
    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      const x = clean(body);
      if (!x) return res.status(400).json({ error: "dépense invalide" });
      await redis(["HSET", KEY, x.id, JSON.stringify(x)]);
      return res.status(200).json({ ok: true });
    }
    if (req.method === "DELETE") {
      const id = String(req.query.id || "");
      if (!/^[a-z0-9]{6,24}$/.test(id)) return res.status(400).json({ error: "id invalide" });
      await redis(["HDEL", KEY, id]);
      return res.status(200).json({ ok: true });
    }
    res.setHeader("Allow", "GET, POST, DELETE");
    return res.status(405).json({ error: "méthode non permise" });
  } catch (e) {
    return res.status(e.status || 500).json({ error: e.message });
  }
};
