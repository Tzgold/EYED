# EYED privacy

EYED reads text that is already visible on a page so it can find tickers and contract addresses. That reading happens in your browser.

The extension stores settings on the device: your destination, detection switches, hidden symbols, custom tickers, tokens you choose to open, and the license record. The license record is the key, an installation id, and the time the key was last accepted. It does not store the address of the page, your browsing history, or wallet information.

EYED does not require an EYED account. Ticker detection does not use a server. A license check sends only the license key and an installation id to https://eyed.pripple.app, which asks Gumroad if the key is still valid. The page you are reading is not part of that request.

When you click an unrecognized ticker, or a contract whose chain is not clear from the surrounding text, EYED sends only that symbol or address to `api.dexscreener.com` so it can list possible tokens. Scanning a page does not make that request. If the lookup fails, search links still work.

The chooser may load a token image from DexScreener’s CDN after that click. No other third-party image hosts are used.

Destination sites you open, such as DexScreener or TradingView, receive the visit the same way they would if you opened them yourself. Their own privacy policies apply to that visit.

A custom destination template is stored locally and is only used to build an https link you asked for.

Payment is handled by Gumroad on the EYED website. The extension never receives a card number.
