# EYED

See it. Trade it.

EYED is a Chrome extension that notices crypto tickers, coin names, and contract addresses on ordinary webpages. Click the ticker, the coin name, or the eye beside it. The token opens on the platform you picked. Until you pick one, listed coins open on Binance, Solana tokens open on Jupiter, and other contracts open on Uniswap. A shared ticker asks you to choose the chain instead of guessing.

The name, tagline, colors, and element names live in `src/brand.ts`. Popup and settings colors live in `src/ui/theme.css`.

## What it does

- Marks `$SOL`, `$PEPE`, stock cashtags, and other dollar tickers. Prices and fiat codes are left alone.
- Marks plain symbols such as `BTC` only when they are known and unlikely to be ordinary words. Words like `LINK` need nearby crypto context.
- Marks EVM contracts and Solana mints.
- Opens a known token directly. Shared symbols such as `USDC` open a small chooser.
- Routes through adapters for Axiom, FOMO, Pump.fun, GMGN, Padre, DexScreener, GeckoTerminal, TradingView, Birdeye, CoinGecko, CoinMarketCap, Binance, Coinbase, Jupiter, Uniswap, and a coin link you paste from any other terminal.
- Stores settings and tokens you open on this browser. It does not store page addresses.

No account. After you click an unrecognized ticker, EYED sends only that symbol or address to DexScreener’s public search. A license check sends only the key and an installation id to the EYED site.

The marketing site, Polar checkout, and license API live in `site/`. Setup is in `site/SETUP.md`.

## Commands

```bash
npm install
npm test
npm run demo
npm run build
```

`npm run dev` rebuilds `dist/` when source files change. Reload the extension on `chrome://extensions` after a rebuild.

`npm run demo` serves a sample article at `http://127.0.0.1:4174`. Load the extension, then open that page. The demo page also runs the same scanner without Chrome, so you can inspect the icons before the extension is installed. Clicks in the demo call `window.open` and record the URL on `window.__eyedLastUrl`.

## Load the unpacked extension

1. Run `npm run build`.
2. Open `chrome://extensions`.
3. Turn on Developer mode.
4. Choose Load unpacked and select the `dist` folder.
5. Pin EYED. Alt+Shift+Y toggles detection. Chrome may ask you to confirm the shortcut under Keyboard shortcuts.

The popup chooses the destination and can pause detection. Settings holds chain overrides, your own terminal link, hidden symbols, and custom tickers.

Pick Axiom, FOMO, Pump.fun, GMGN, or Padre to open the coin on that trade screen. For a terminal that is not listed, paste a link to any coin on that site. EYED replaces the contract in the link. The saved pattern is an https URL and may also use `{symbol}`, `{address}`, `{chain}`, `{name}`, `{query}`, and `{coingeckoId}`. `{address}` is refused when the token has no contract, so the link is not opened half-empty.

## How the code is split

- `src/content` scans text nodes, skips code, inputs, and editable regions, and watches the page for new posts.
- `src/detection` extracts candidates and drops false positives.
- `src/token` holds the local token book, resolution rules, and the DexScreener response parser.
- `src/destinations` builds URLs. Each platform is an adapter.
- `src/background` opens tabs and performs the on-click lookup.
- `src/popup` and `src/settings` are the extension UI.

The content script does not include React. Popup and settings do.

## Tests

`npm test` covers ticker and address detection, false positives, resolution of shared tickers, URL generation, the allowlist, duplicate injection, dynamic inserts, the disabled state, and click behavior.

## Privacy

Page text is read locally. EYED does not upload the page or the URL. The only network call is the optional DexScreener search after a click on an unresolved ticker or an unlabeled contract. Details are in `store/PRIVACY.md`. The Chrome Web Store blurb is in `store/LISTING.md`.

## Known limitations

- Icons are added in the top document, not in iframes or closed shadow trees.
- Dollar tickers are the precise path. Plain tickers are conservative and can be turned off.
- Two-letter symbols are marked only when they are in the token book or on your custom list.
- The local book is a curated set, not every new memecoin. Unknown `$` tickers open a chooser and can search DexScreener.
- TradingView, Binance, and Coinbase get a direct market only when that pair is in the book. Other symbols open search.
- Jupiter only accepts Solana. Other assets fall back to DexScreener search.
- A page can still hide the icon with aggressive CSS. The mark uses inline `display: inline`.
- Very large text nodes are skipped, and a page stops receiving new icons after 300 marks until older ones leave the document.
- Logos from DexScreener load only inside the chooser, and only from that CDN. A site content-security policy can block them. The letter mark remains.
- `file://` pages are not injected.

## Roadmap

- A larger token book, still local, with a way to refresh it without sending page contents.
- More chain adapters and explorers.
- Pair-aware TradingView links only when a pool or market is known.
- Optional hover card. Price would be a separate, explicit network setting.
- Firefox build.
- Sync for hidden symbols, still without an account if the browser already syncs extension storage.
