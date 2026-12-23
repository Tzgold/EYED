# Chrome Web Store listing

## Name

EYED

## Summary

See a crypto ticker on any page and open it on your chart.

## Description

Crypto tickers show up everywhere: articles, posts, chats, and contract addresses pasted into a thread. EYED marks the ones that look like tokens and opens them on the platform you already use.

Click the eye beside $SOL, $PEPE, or a contract address. A known token opens directly. If several tokens share the ticker, EYED asks you which chain you meant. If the terminal you picked cannot list that coin, EYED asks before opening another chain or venue.

Choose Axiom, FOMO, Pump.fun, GMGN, Padre, DexScreener, GeckoTerminal, TradingView, Birdeye, CoinGecko, CoinMarketCap, Binance, Coinbase, Jupiter, Uniswap, or your own https link. You can pick a different destination per chain.

Detection stays on your device. EYED does not collect browsing history. An unrecognized ticker is sent to DexScreener’s public search only after you click it, and only that symbol is sent.

EYED is free to install. A one-time $4 license is sold on the EYED site. After purchase, paste the license key in the extension to unlock detection.

## Single purpose

Recognize crypto tickers and contract addresses on web pages and open the matching token on a destination the user selected.

## Permission justification

- `storage`: save destination, detection, and appearance settings, plus tokens the user opened and the license record.
- `alarms`: re-check the saved license on a timer so a refunded key locks without waiting for the next browser restart.
- `https://api.dexscreener.com/*`: look up one symbol or contract after the user clicks an unresolved ticker.
- `https://eyed.pripple.app/*`: send the license key and an installation id so the site can confirm the Gumroad purchase.
- Host access for `http` and `https` pages: the content script has to read visible text to place the icon. Page contents are not uploaded.

## Category

Productivity

## Language

English

## Homepage

https://eyed.pripple.app

## Support

https://eyed.pripple.app
mailto:menbertequam@gmail.com

## Privacy policy

https://eyed.pripple.app/privacy
