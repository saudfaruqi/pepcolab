// app/m/[market]/layout.tsx
//
// PER-MARKET STATIC PAGES (Dec 2026).
//
// /products, /products/category/* and /certificates show a different
// catalogue to UAE visitors (lib/uaeRestrictions.ts) than to everyone else.
// They used to work that out by reading the `pepcolab_country` cookie, which
// forces Next.js to render the page from scratch on every request. On a site
// crawled all day that was most of the Vercel Active CPU bill.
//
// Instead, middleware.ts (which already resolves the market) REWRITES those
// URLs here — /products -> /m/ae/products — invisibly: the address bar and
// canonical tags never change. Each market's copy is built once, cached, and
// refreshed hourly or when Shopify changes (/api/revalidate/shopify).
//
// Only the two markets exist; anything else 404s. Direct visits to /m/...
// are 301'd back to the real URL by middleware, so these never get indexed.

import type { ReactNode } from 'react'

const MARKETS = ['ae', 'gb'] as const

export const dynamicParams = false

export function generateStaticParams() {
  return MARKETS.map((market) => ({ market }))
}

export default function MarketLayout({ children }: { children: ReactNode }) {
  return children
}
