// src/app/api/revalidate/shopify/route.ts
//
// ON-DEMAND CATALOGUE REFRESH (Dec 2026).
//
// Catalogue reads (lib/shopify.ts) and the shop pages are now cached for an
// hour instead of 60 seconds — short timers were rebuilding pages all day
// and were a large share of Vercel Active CPU. This route is what keeps an
// hour-long cache from ever showing a stale price or stock level: Shopify
// calls it whenever a product changes and it drops every cached Storefront
// read at once (SHOPIFY_CACHE_TAG). The next visitor gets a fresh build.
//
// WHAT TO REGISTER IN SHOPIFY
//   Settings → Notifications → Webhooks (JSON)
//     products/create          → https://<site>/api/revalidate/shopify
//     products/update          → https://<site>/api/revalidate/shopify
//     products/delete          → https://<site>/api/revalidate/shopify
//     inventory_levels/update  → https://<site>/api/revalidate/shopify
//   They share the signing secret already in SHOPIFY_WEBHOOK_SECRET (the
//   same one /api/webhook/shopify uses), so nothing new to configure.
//
// Until those are registered the hour-long timer is the only refresh, so a
// price change can take up to an hour to show.

import { NextRequest, NextResponse } from 'next/server'
import { revalidateTag } from 'next/cache'
import crypto from 'crypto'
import { SHOPIFY_CACHE_TAG } from '@/lib/shopify'

export const dynamic = 'force-dynamic'

function verifyHmac(rawBody: string, header: string | null): boolean {
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET
  if (!secret || !header) return false
  const expected = crypto.createHmac('sha256', secret).update(rawBody, 'utf8').digest('base64')
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(header))
  } catch {
    return false
  }
}

export async function POST(req: NextRequest) {
  const raw = await req.text()
  if (!verifyHmac(raw, req.headers.get('x-shopify-hmac-sha256'))) {
    return NextResponse.json({ error: 'invalid signature' }, { status: 401 })
  }

  revalidateTag(SHOPIFY_CACHE_TAG)
  console.log('[revalidate/shopify]', req.headers.get('x-shopify-topic') ?? 'unknown topic')
  return NextResponse.json({ revalidated: true })
}
