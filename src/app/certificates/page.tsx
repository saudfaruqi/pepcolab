// app/certificates/page.tsx
//
// Visitors never render this file: middleware.ts rewrites /certificates to
// the per-market static copy at app/m/[market]/certificates. This is the
// fallback (UAE list). Body: CertificatesView.tsx; metadata: layout.tsx.

import CertificatesView from './CertificatesView'

export const revalidate = 3600

export default function CertificatesPage() {
  return <CertificatesView country="AE" />
}
