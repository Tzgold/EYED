import { Legal } from '../../components/Legal'
import { publicSite } from '../../lib/config'
import { policy } from '../../lib/policy'

export const metadata = { title: 'Refunds — EYED' }

export default function RefundPage() {
  const { supportEmail } = publicSite()
  return (
    <Legal
      title="Refund Policy"
      lede={`The current refund window is ${policy.refundDays} days from purchase. That number lives in site/lib/policy.ts and should be confirmed before you take payment.`}
    >
      <h2>1. How to ask</h2>
      <p>
        {supportEmail
          ? <>Write to <a href={`mailto:${supportEmail}`}>{supportEmail}</a> from the email you used at checkout and include the Polar order.</>
          : 'Set NEXT_PUBLIC_SUPPORT_EMAIL before launch so a buyer knows where to ask.'}
      </p>
      <h2>2. What Polar does</h2>
      <p>Polar processes the refund. When you refund the order, turn on Polar’s option to revoke benefits so the license key is revoked. This site also disables the key when it receives a signed notice of a full refund.</p>
      <h2>3. An extension that is already on</h2>
      <p>It locks the next time a check with Polar succeeds. That check runs about every three days. A failed network check does not lock a valid key during the seven-day grace period.</p>
    </Legal>
  )
}
