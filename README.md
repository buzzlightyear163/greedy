```
Kategori: Köpmotorer
Tagline: Greedy when they're fearful.
Plattform: pump.fun
CA: 3ueNGuLL5H94hgbnVC7FH4L8t7DmPV2xkZEyjChqpump   Domän: buythefear.fun   X: @GreedyTreasury
```

# GREEDY ($GREEDY)

En USDC-treasury som fylls av creator fees. Den köper SOL i omgångar bara när Crypto Fear & Greed är under 20 och säljer över 75. Vinsten köper tillbaka $GREEDY. Mätaren, köpen och plånboken är publika.

Stil: termkit, tema **graphite**, eget pixelobjekt `dial` (mätaren) i `termkit.js`.

## Vad som är riktigt / larp

| Del | Status |
|---|---|
| Fear & Greed live + 30 dagars historik (alternative.me) | riktigt |
| SOL-pris (Jupiter, reserv /api/sol) | riktigt |
| Backtest sedan 2020 (F&G + SOL dagliga stängningar via /api/history) | riktig data, simulerade affärer, märkt |
| Check your timing + delningskort 1200×630 | riktigt |
| Treasury-saldo + transaktioner via Solana RPC | riktigt när `treasuryWallet` är ifyllt |
| Automatiska köp/sälj-omgångar | **larp**: visas som "queued · preview", körs för hand från den publika plånboken |

## Fyll i vid launch (CONFIG överst i scriptet i `index.src.html`, bygg sedan om)

- `ca` – mint-adressen. Tom = "posted here and on X at launch". Slutar den på `pump` går köpknappen till pump.fun.
- `treasuryWallet` – den publika treasury-plånboken. Då visas USDC, SOL, värde och senaste transaktioner live.
- `buybackTotal` – USD som gått till buyback (uppdateras för hand efter varje vinstsälj).
- `x`, `site` – om handle eller domän ändras.
- Regeln (`rule`): köp under 20 (10 % av USDC per avläsning), sälj över 75 (25 % av SOL per avläsning).

Bygg: `python3 build.py .` bakar in `site.css` och `termkit.js` i `index.html`.

## Filer

- `index.html` – hela sajten i en fil (byggd från `index.src.html`)
- `api/fng.js`, `api/sol.js`, `api/history.js` – små Vercel-funktioner som reserv när en källa blockerar webbläsaren
- `og.png`, `fav.png` – förhandsbild och favicon
- `grafik/` – pfp, banner (utan objektet, hörnet nere till vänster tomt), launch, og, fav och `x-kit.md`

## Deploy

GitHub → Vercel, Framework **Other**, ingen build. Varje push deployar.

## Live

- Vercel: https://greedy-alpha.vercel.app (projekt `greedy`)
- När buythefear.fun är kopplad: byt `og:image`/`twitter:image` i `index.src.html` till `https://buythefear.fun/og.png` och bygg om.

## Kolla efter deploy

- Typsnittet (JetBrains Mono) laddar.
- og-bilden syns när länken klistras in i X.
- Lampan uppe till höger säger "live · alternative.me".
- Backtesten säger "live data" och ritar grafen. Om inte: öppna `/api/history` och se vilken källa som svarar.
