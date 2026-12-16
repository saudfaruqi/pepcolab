// Per-market copy of /certificates — see app/m/[market]/layout.tsx.
import CertificatesView from '@/app/certificates/CertificatesView'
import { certificatesMetadata } from '@/app/certificates/metadata'

export const metadata = certificatesMetadata
export const revalidate = 3600

export default function MarketCertificatesPage({ params }: { params: { market: string } }) {
  return <CertificatesView country={params.market.toUpperCase()} />
}
