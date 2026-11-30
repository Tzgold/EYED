import { Suspense } from 'react'
import { SuccessPanel } from '../../components/SuccessPanel'
import { publicSite } from '../../lib/config'

export const metadata = { title: 'After checkout — EYED' }

export default function SuccessPage() {
  const { storeUrl, supportEmail } = publicSite()
  return (
    <Suspense fallback={<main className="wrap success"><p>Checking the payment.</p></main>}>
      <SuccessPanel storeUrl={storeUrl} supportEmail={supportEmail} />
    </Suspense>
  )
}
