import { Legal } from '../../components/Legal'
import { publicSite } from '../../lib/config'

export const metadata = { title: 'Privacy — EYED' }

export default function PrivacyPage() {
  const { supportEmail } = publicSite()
  return (
    <Legal
      title="Privacy Policy"
      lede="What the extension and this website actually do with information. This page does not describe a practice the product does not implement."
    >
      <h2>1. What stays in the browser</h2>
      <p>EYED reads text already visible on a page to find tickers, coin names, hashtags, and contract addresses. That reading happens on your computer. The page address, the page text, and your browsing history are not uploaded.</p>
      <p>Settings, tokens you choose to open, and the license record stay in Chrome’s local storage. The license record is the key, an installation id, and the time the key was last accepted.</p>
      <h2>2. A lookup, only after a click</h2>
      <p>When you click a ticker EYED does not already know, the extension sends only that symbol or contract address to api.dexscreener.com. Scanning a page does not make that request. A token image in the chooser may then load from DexScreener’s CDN.</p>
      <p>Opening a destination is a normal visit to that site. Their privacy policy applies after you arrive.</p>
      <h2>3. This website and Polar</h2>
      <ul>
        <li>The site does not run analytics.</li>
        <li>Payment, tax, and the receipt email are handled by Polar. EYED does not receive your card number.</li>
        <li>After checkout, this site asks Polar whether that checkout succeeded before it shows a license key.</li>
        <li>Activation sends the key and an installation id to this site, which checks them with Polar. The Polar access token stays on the server.</li>
        <li>There is no EYED account and no EYED database. Polar stores the customer, the order, and the key.</li>
      </ul>
      <h2>4. Refunds</h2>
      <p>A signed Polar webhook can tell this site that an order was refunded. The handler can disable that customer’s key. It never receives the page you were browsing.</p>
      <h2>5. Contact</h2>
      <p>{supportEmail ? <a href={`mailto:${supportEmail}`}>{supportEmail}</a> : 'Set NEXT_PUBLIC_SUPPORT_EMAIL before launch.'}</p>
    </Legal>
  )
}
