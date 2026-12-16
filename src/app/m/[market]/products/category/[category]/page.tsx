// Per-market copy of /products/category/[category] — see app/m/[market]/layout.tsx.
import CategoryView, {
  categoryMetadata,
  categoryStaticParams,
} from '@/app/products/category/[category]/CategoryView'

export const revalidate = 3600
export const dynamicParams = false
export const generateStaticParams = categoryStaticParams

export function generateMetadata({ params }: { params: { market: string; category: string } }) {
  return categoryMetadata({ params: { category: params.category } })
}

export default function MarketCategoryPage({
  params,
}: {
  params: { market: string; category: string }
}) {
  return <CategoryView params={{ category: params.category }} country={params.market.toUpperCase()} />
}
