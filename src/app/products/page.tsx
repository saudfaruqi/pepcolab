// app/products/page.tsx
//
// Visitors never render this file: middleware.ts rewrites /products to the
// per-market static copy at app/m/[market]/products. This is the fallback
// (UAE catalogue) for anything that reaches the route without middleware.
// Body: ProductsView.tsx.

import ProductsView, { productsMetadata } from './ProductsView'

export const metadata = productsMetadata
export const revalidate = 3600

export default function ProductsPage() {
  return <ProductsView country="AE" />
}
