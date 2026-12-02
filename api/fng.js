// /api/fng?limit=60 — Fear & Greed from alternative.me, for browsers that can't reach it directly
module.exports = async (req, res) => {
  const limit = Math.min(4000, Math.max(0, parseInt(req.query.limit ?? "60", 10) || 0));
  try {
    const r = await fetch(`https://api.alternative.me/fng/?limit=${limit}`);
    if (!r.ok) throw new Error("status " + r.status);
    const j = await r.json();
    res.setHeader("Cache-Control", "s-maxage=600, stale-while-revalidate=3600");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.status(200).json(j);
  } catch (e) { res.status(502).json({ error: String(e) }); }
};
