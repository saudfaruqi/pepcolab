// src/lib/popularProducts.ts
//
// "WHAT RESEARCHERS ORDER MOST" RANKING, PRECOMPUTED (Dec 2026).
//
// The homepage used to rank products by reading up to 2,000 order records
// from Redis on every render. Those reads go through @upstash/redis, which
// fetches with `cache: 'no-store'`, so the whole homepage was forced to
// render dynamically — every visit, bots included, paid for a cold render
// plus thousands of Redis reads. It was the largest remaining use of Vercel
// Active CPU after the shop pages were made static.
//
// Now the nightly cron (api/cron/crm-nightly) ranks orders once and stores
// the result under POPULAR_KEY. The homepage reads that one key through a
// CACHEABLE fetch to the Upstash REST API (same technique as
// getApprovedReviewsStatic in reviewStore.ts), so it can be statically
// rendered and served from the edge.
//
// The ranking is stored by normalised product TITLE, because order lines
// record titles; the homepage maps titles to the live catalogue's handles at
// render time, so withdrawn products still drop out on their own.

import { redis } from './redis'
import { listAllOrders, isPaidOrder } from './orderStore'

const POPULAR_KEY = 'home:popular-titles'
const REVALIDATE_SECONDS = 3600

/** Normalised title used to match order lines to catalogue products. */
export function normTitle(t: string): string {
  return (t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

/**
 * Ranks product titles by how many paid orders included them and stores the
 * list. Run from the nightly cron, never from a page render.
 */
export async function refreshPopularTitles(): Promise<number> {
  const { orders } = await listAllOrders(2000, 0)
  const counts = new Map<string, number>()
  for (const o of orders) {
    if (!isPaidOrder(o)) continue
    const inOrder = new Set<string>()
    for (const line of o.products || []) {
      const t = normTitle(line.title)
      if (t) inOrder.add(t)
    }
    for (const t of inOrder) counts.set(t, (counts.get(t) || 0) + 1)
  }
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t)
  // @upstash/redis JSON-encodes the array, so the REST read gets it back
  // as a JSON string.
  await redis.set(POPULAR_KEY, ranked)
  return ranked.length
}

/**
 * The stored ranking, read through a cacheable fetch so a statically
 * rendered page can use it. Returns [] when nothing is stored yet or Redis
 * is unreachable; the homepage rail then falls back to its fixed list.
 */
export async function getPopularTitles(): Promise<string[]> {
  // Same credential lookup as lib/redis.ts.
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return []
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(['GET', POPULAR_KEY]),
      next: { revalidate: REVALIDATE_SECONDS },
    })
    if (!res.ok) return []
    const data = await res.json()
    let value = data?.result
    if (typeof value === 'string') value = JSON.parse(value)
    // Tolerate a value that was JSON-encoded twice.
    if (typeof value === 'string') value = JSON.parse(value)
    return Array.isArray(value) ? value.filter((t): t is string => typeof t === 'string') : []
  } catch (err) {
    console.error('[popularProducts] Could not read the stored ranking:', err)
    return []
  }
}
