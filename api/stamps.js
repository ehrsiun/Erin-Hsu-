// Saved stamps: visitors' smileys & frowns, stored in Upstash Redis (Vercel → Storage).
//   POST /api/stamps  {p, l, k, x, y}        anyone; saves one stamp (no personal data kept)
//   GET  /api/stamps?p=/about  + X-Stamps-Key  only Erin (key = STAMPS_KEY env var)
// Until a Redis store is connected the endpoint answers 503 and the site carries on as before.
const crypto = require("crypto");

const PAGES = new Set(["/", "/about", "/play", "/resume", "/work/gotgt", "/work/wild-font-finder", "/work/school-of-fish"]);
const KINDS = new Set(["smile", "frown"]);
const MAX_PER_PAGE = 5000;
const MAX_PER_MINUTE = 150; // per visitor (a drag prints a trail of stamps)

// Vercel names these after the prefix chosen when the store was connected (Erin's is "STAMPS_KEY").
const env = (...names) => names.map((n) => process.env[n]).find(Boolean);
const URL_ = env("STAMPS_KEY_KV_REST_API_URL", "KV_REST_API_URL", "UPSTASH_REDIS_REST_URL");
const TOKEN = env("STAMPS_KEY_KV_REST_API_TOKEN", "KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_TOKEN");

async function redis(cmds) {
  const r = await fetch(URL_.replace(/\/$/, "") + "/pipeline", {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmds),
  });
  if (!r.ok) throw new Error("redis " + r.status);
  return r.json(); // [{ result }, ...]
}

function body(req) {
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = null; } }
  return b && typeof b === "object" ? b : {};
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!URL_ || !TOKEN) return res.status(503).json({ error: "storage not connected" });
  try {
    if (req.method === "POST") {
      const b = body(req);
      const p = String(b.p || ""), k = String(b.k || ""), l = b.l === "m" ? "m" : "d";
      const x = Number(b.x), y = Number(b.y);
      if (!PAGES.has(p) || !KINDS.has(k) || !Number.isFinite(x) || !Number.isFinite(y) ||
          x < -500 || x > 2500 || y < -500 || y > 40000) return res.status(400).json({ error: "bad stamp" });

      const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "?";
      const rl = "rl:" + crypto.createHash("sha256").update(ip + ":" + Math.floor(Date.now() / 60000)).digest("hex").slice(0, 20);
      const [count] = await redis([["INCR", rl], ["EXPIRE", rl, "120"]]);
      if (count.result > MAX_PER_MINUTE) return res.status(429).json({ error: "slow down" });

      const rec = JSON.stringify({ k, l, x: Math.round(x), y: Math.round(y), t: Date.now() });
      await redis([["LPUSH", "stamps:" + p, rec], ["LTRIM", "stamps:" + p, "0", String(MAX_PER_PAGE - 1)]]);
      return res.status(204).end();
    }
    if (req.method === "GET") {
      const key = process.env.STAMPS_KEY;
      const given = String(req.headers["x-stamps-key"] || "");
      const ok = key && given.length === key.length && crypto.timingSafeEqual(Buffer.from(given), Buffer.from(key));
      if (!ok) return res.status(401).json({ error: "not allowed" });
      const p = String((req.query && req.query.p) || "");
      if (!PAGES.has(p)) return res.status(400).json({ error: "unknown page" });
      const [list] = await redis([["LRANGE", "stamps:" + p, "0", "-1"]]);
      const stamps = (list.result || []).map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean);
      return res.status(200).json({ stamps });
    }
    res.setHeader("Allow", "GET, POST");
    return res.status(405).end();
  } catch (e) {
    return res.status(502).json({ error: "storage error" });
  }
};
