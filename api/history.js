// /api/history — every daily Fear & Greed reading since 2018 + every SOL daily close since 2020.
// Output: { fng: [[dayMs, value]], sol: [[dayMs, close]], src: {...} } — oldest first. Cached 6h at the edge.
const DAY = 864e5;
const get = async (u, ms = 12000) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(u, { signal: c.signal, headers: { "user-agent": "greedy/1.0" } }); if (!r.ok) throw new Error(u + " " + r.status); return await r.json(); } finally { clearTimeout(t); } };

async function binance(host) {
  let out = [], start = Date.UTC(2020, 7, 11);
  for (let i = 0; i < 6; i++) {
    const k = await get(`${host}/api/v3/klines?symbol=SOLUSDT&interval=1d&limit=1000&startTime=${start}`);
    out = out.concat(k.map(r => [r[0], +(+r[4]).toFixed(4)])); if (k.length < 1000) break; start = k[k.length - 1][0] + DAY;
  }
  return out;
}
async function cryptocompare() {
  let out = [], to = Math.floor(Date.now() / 1000);
  for (let i = 0; i < 3; i++) {
    const j = await get(`https://min-api.cryptocompare.com/data/v2/histoday?fsym=SOL&tsym=USD&limit=2000&toTs=${to}`);
    const rows = (j.Data && j.Data.Data || []).filter(d => d.close > 0).map(d => [d.time * 1000, +d.close.toFixed(4)]);
    if (!rows.length) break; out = rows.concat(out); to = j.Data.TimeFrom - 86400; if (rows.length < 1500) break;
  }
  const seen = new Set(); return out.filter(([t]) => !seen.has(t) && seen.add(t)).sort((a, b) => a[0] - b[0]);
}
async function kraken() {
  const j = await get("https://api.kraken.com/0/public/OHLC?pair=SOLUSD&interval=1440");
  const k = Object.keys(j.result).find(x => x !== "last"); return j.result[k].map(r => [r[0] * 1000, +(+r[4]).toFixed(4)]);
}

module.exports = async (req, res) => {
  const out = { fng: null, sol: null, src: {} };
  try { const j = await get("https://api.alternative.me/fng/?limit=0", 15000);
    out.fng = j.data.map(d => [+d.timestamp * 1000, +d.value]).sort((a, b) => a[0] - b[0]); out.src.fng = "alternative.me"; } catch (e) { out.src.fngError = String(e); }
  const sources = [["binance-vision", () => binance("https://data-api.binance.vision")], ["binance", () => binance("https://api.binance.com")],
    ["cryptocompare", cryptocompare], ["kraken", kraken]];
  for (const [name, fn] of sources) {
    try { const s = await fn(); if (s && s.length > 300) { out.sol = s; out.src.sol = name; break; } } catch (e) { out.src[name + "Error"] = String(e).slice(0, 120); }
  }
  res.setHeader("Access-Control-Allow-Origin", "*");
  if (out.fng && out.sol) { res.setHeader("Cache-Control", "s-maxage=21600, stale-while-revalidate=86400"); res.status(200).json(out); }
  else { res.setHeader("Cache-Control", "s-maxage=60"); res.status(502).json(out); }
};
