// /api/sol — SOL/USD now. Jupiter first, CoinGecko as backup.
module.exports = async (req, res) => {
  const MINT = "So11111111111111111111111111111111111111112";
  let out = null;
  try { const j = await (await fetch(`https://lite-api.jup.ag/price/v3?ids=${MINT}`)).json(); const d = j[MINT]; if (d) out = { px: d.usdPrice, ch: d.priceChange24h, src: "jupiter" }; } catch (e) {}
  if (!out) try { const j = await (await fetch("https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd&include_24hr_change=true")).json();
    out = { px: j.solana.usd, ch: j.solana.usd_24h_change, src: "coingecko" }; } catch (e) {}
  res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
  res.setHeader("Access-Control-Allow-Origin", "*");
  out ? res.status(200).json(out) : res.status(502).json({ error: "no price source answered" });
};
