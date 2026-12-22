import { destinations } from '../lib/destinations'
import { publicSite } from '../lib/config'
import { policy } from '../lib/policy'

export function FaqList() {
  const support = publicSite().supportEmail
  const items = [
    ['What is EYED?', 'A Chrome extension that marks a crypto ticker, coin name, hashtag, or contract on a normal webpage and opens that token on the destination you chose.'],
    ['How does it work?', 'An eye appears beside a recognized ticker. Click the eye, the ticker, or the coin name. EYED opens the chart or the trade screen. If several tokens share the symbol, a small chooser asks which one.'],
    ['Which platforms are supported?', `${destinations.join(', ')}.`],
    ['Does it work on every website?', 'It runs on normal http and https pages and watches content that loads later. It skips text boxes, code blocks, and hidden text. It misses a ticker that is only drawn in a canvas or inside an app that is not a webpage.'],
    ['Is EYED a subscription?', `No. Lifetime access is $${policy.priceUsd}, paid once. There is no monthly plan.`],
    ['What happens after I purchase?', 'Gumroad confirms the payment and emails a receipt with the license key. This site can show that key after checkout. You install EYED, paste the key, and the extension unlocks.'],
    ['How do I activate my license?', 'Open the EYED popup, paste the key from this site or the Gumroad receipt, and press Activate.'],
    ['Can I use it on multiple devices?', `The license is meant for ${policy.activationLimit} Chrome installs, including a reinstall. A new install uses one of those activations.`],
    ['What happens if I lose my license?', support ? `The key is in the Gumroad receipt. You can also write to ${support} from the email you paid with.` : 'The key is in the Gumroad receipt. Add a support email before launch so someone who lost that email has a person to ask.'],
    ['Does EYED collect browsing data?', 'No. Detection happens in the browser. The page address and the page text are not uploaded. A click on a ticker EYED does not already know sends only that symbol or contract to DexScreener. Activating a license sends the key and an installation id to this site, which checks the key with Gumroad.'],
    ['How can I contact support?', support ? support : 'Set NEXT_PUBLIC_SUPPORT_EMAIL before launch. Until then, the Gumroad receipt is the record of the purchase.'],
  ] as const

  return (
    <div className="faq">
      {items.map(([question, answer]) => (
        <details key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  )
}
