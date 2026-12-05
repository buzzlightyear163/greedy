// /api/cmc — CoinMarketCap Fear & Greed, probe version (debug only for now)
const H = {
  "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  accept: "application/json, text/plain, */*", origin: "https://coinmarketcap.com", referer: "https://coinmarketcap.com/",
};
module.exports = async (req, res) => {
  const now = Math.floor(Date.now() / 1000), start = now - 60 * 86400;
  const urls = [
    `https://api.coinmarketcap.com/data-api/v3/fear-greed/chart?start=${start}&end=${now}`,
    `https://api.coinmarketcap.com/data-api/v3/fear-greed/latest`,
    `https://api.coinmarketcap.com/data-api/v3/fear-greed/historical?start=1&limit=5`,
  ];
  const out = [];
  for (const u of urls) {
    try { const r = await fetch(u, { headers: H }); const t = await r.text(); out.push({ u, s: r.status, t: t.slice(0, 2500) }); }
    catch (e) { out.push({ u, e: String(e) }); }
  }
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json(out);
};
