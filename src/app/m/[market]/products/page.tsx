// Per-market copy of /products — see app/m/[market]/layout.tsx.
import ProductsView, { productsMetadata } from '@/app/products/ProductsView'

export const metadata = productsMetadata
export const revalidate = 3600

export default function MarketProductsPage({ params }: { params: { market: string } }) {
  return <ProductsView country={params.market.toUpperCase()} />
}
