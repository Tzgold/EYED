# EYED site setup

The extension stays in the repository root. This folder is the website, the Polar checkout, and the license API. It is not part of the Chrome package in `dist/`.

Polar is not configured until you create the product in your own Polar account. The buttons say so, instead of opening a fake checkout.

## 1. Polar sandbox

Use [sandbox.polar.sh](https://sandbox.polar.sh) until a test purchase works. Production is [polar.sh](https://polar.sh). Tokens from one do not work on the other.

1. Create an organization access token with `checkouts:read`, `checkouts:write`, `license_keys:read`, and `license_keys:write`.
2. Copy the organization ID from Settings → Identifiers.
3. Create a product named **EYED**.
   - Digital product.
   - One-time price: **$4 USD**.
   - Recurring billing off.
   - Do not add a subscription.
4. Add a **License keys** benefit to that product.
   - Prefix: `EYED` (optional).
   - Expires: off. A one-time key should not expire.
   - Limit activations: **3**.
   - Enable customer deactivation in the Polar portal, so a buyer can drop an old browser.
   - Usage limit: off.
5. Copy the product ID and the license-key benefit ID.
6. Copy `site/.env.example` to `site/.env.local` and fill the sandbox values.
   - `POLAR_SERVER=sandbox`
   - `NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3000`
7. Leave the Chrome Web Store URL and the support email blank until you have real ones. Set `governingLaw` in `site/lib/policy.ts` before you take a live payment. The refund window is 7 days until you change `refundDays` in that same file.

## 2. Run it

```bash
cd site
npm install
npm test
npm run dev
```

Open http://127.0.0.1:3000. The extension’s license calls use that origin (`src/license/config.ts`).

## 3. Webhook

Polar must be able to reach the site. On your machine, the Polar CLI can forward events. In production, add an endpoint:

`https://YOUR_DOMAIN/api/webhooks/polar`

Subscribe it to:

- `order.paid`
- `order.refunded`
- `benefit_grant.revoked`

Copy the endpoint secret into `POLAR_WEBHOOK_SECRET`. The API version on the endpoint should be `2026-10`.

When you refund a $4 order, turn on Polar’s option to revoke benefits. The webhook also disables that customer’s keys after a full refund. A partial refund does not.

## 4. Extension

`src/license/config.ts` is `http://127.0.0.1:3000` for local development. Before the Chrome Web Store build, change it to the production `https` origin and run `npm run build` from the repository root. The manifest asks Chrome for that origin and for `alarms`. It does not contain a Polar token.

Reload the unpacked extension after that build. Without a valid key, the popup asks for one and pages are not marked.

## 5. Deploy

The site is a Next.js app. On Vercel, set the root directory to `site` and add the same environment variables. Point Polar’s webhook at `https://YOUR_DOMAIN/api/webhooks/polar`.

Do not deploy the extension and the site as one upload. `dist/` is the extension. `site/` is the website.

## 6. What still needs your account

- A sandbox purchase with Polar’s test card, then the key appearing on `/success`.
- Pasting that key into the extension.
- A refund, and the next license check locking the extension.
- The production token, product, and webhook after sandbox works.
- The Chrome Web Store URL.
- A real support email.
- The governing law line in `site/lib/policy.ts`.
