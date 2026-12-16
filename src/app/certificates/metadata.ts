// app/certificates/metadata.ts
//
// Shared by certificates/layout.tsx and the per-market copy of this page
// under app/m/[market]/certificates (which sits outside this layout).

import type { Metadata } from 'next'

export const certificatesMetadata: Metadata = {
  title: 'Certificate of Analysis (Batch Report) Lookup — Verify Your Batch',
  description:
    'Look up the published Certificate of Analysis (batch report) for any PepcoLab peptide batch by product and lot number. Independent COA verification for every research compound shipped to the UAE.',
  alternates: { canonical: '/certificates' },
  openGraph: {
    title: 'Certificate of Analysis (Batch Report) Lookup — Verify Your Batch | PepcoLab',
    description:
      'Look up the published Certificate of Analysis (batch report) for any PepcoLab peptide batch by product and lot number.',
    type: 'website',
  },
}
