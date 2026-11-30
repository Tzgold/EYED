import Link from 'next/link'
import { Legal } from '../../components/Legal'
import { publicSite } from '../../lib/config'
import { policy } from '../../lib/policy'

export const metadata = { title: 'Terms — EYED' }

export default function TermsPage() {
  const { supportEmail } = publicSite()
  return (
    <Legal
      title="Terms of Service"
      lede="These terms cover the EYED Chrome extension and the one-time purchase."
    >
      <h2>1. The purchase</h2>
      <p>Lifetime access is ${policy.priceUsd} USD, paid once through Polar. There is no subscription. The payment covers this product and its updates. It does not cover a different product sold later.</p>
      <h2>2. The license</h2>
      <p>The key is for you. The intended limit is {policy.activationLimit} Chrome installs, which you also set on the Polar license benefit. Do not publish the key. A refunded key, or a key shared past that limit, can be disabled.</p>
      <h2>3. What EYED does not do</h2>
      <p>EYED does not place trades, hold funds, or give financial advice. A click only opens a page. You are responsible for what you do on the destination site.</p>
      <h2>4. Availability</h2>
      <p>Destinations can change their websites. A destination can stop opening until the extension is updated. If the EYED site or Polar is briefly unreachable, an already activated browser keeps working for up to seven days.</p>
      <h2>5. Refunds</h2>
      <p>
        Refunds follow the <Link href="/refund">refund page</Link>. The window is {policy.refundDays} days unless that number is changed in site/lib/policy.ts before launch.
      </p>
      <h2>6. Law</h2>
      <p>
        {policy.governingLaw
          ? `These terms are governed by ${policy.governingLaw}.`
          : 'Governing law is not set. Add it to site/lib/policy.ts before you take payment.'}
      </p>
      <h2>7. Contact</h2>
      <p>{supportEmail ? <a href={`mailto:${supportEmail}`}>{supportEmail}</a> : 'Set NEXT_PUBLIC_SUPPORT_EMAIL before launch.'}</p>
    </Legal>
  )
}
