// /api/cmc — CoinMarketCap Fear & Greed from the official API (free Basic plan).
// Needs the env var CMC_API_KEY in Vercel. Without it this answers 503 and the site falls back to alternative.me.
const BASE = "https://pro-api.coinmarketcap.com/v3/fear-and-greed";
module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  const key = process.env.CMC_API_KEY;
  if (!key) { res.setHeader("Cache-Control", "no-store"); return res.status(503).json({ error: "CMC_API_KEY not set" }); }
  const H = { "X-CMC_PRO_API_KEY": key, accept: "application/json" };
  try {
    const [l, h] = await Promise.all([fetch(BASE + "/latest", { headers: H }), fetch(BASE + "/historical?limit=60", { headers: H })]);
    if (!l.ok || !h.ok) throw new Error(`status ${l.status}/${h.status}`);
    const lj = await l.json(), hj = await h.json();
    const now = { v: Math.round(+lj.data.value), cls: lj.data.value_classification, ts: Date.parse(lj.data.update_time) };
    const days = hj.data.map(d => [+d.timestamp * 1000, Math.round(+d.value)]).sort((a, b) => b[0] - a[0]);
    if (!Number.isFinite(now.v) || !days.length) throw new Error("empty");
    res.setHeader("Cache-Control", "s-maxage=900, stale-while-revalidate=3600");   // ~6k calls a month, inside the free plan
    res.status(200).json({ src: "coinmarketcap", now, days });
  } catch (e) { res.setHeader("Cache-Control", "no-store"); res.status(502).json({ error: String(e) }); }
};
