// app/products/category/[category]/page.tsx
//
// Visitors never render this file: middleware.ts rewrites category URLs to
// the per-market static copy at app/m/[market]/products/category. This is
// the fallback (UAE catalogue). Body: CategoryView.tsx.

import CategoryView, { categoryMetadata, categoryStaticParams } from './CategoryView'

export const revalidate = 3600
export const generateStaticParams = categoryStaticParams
export const generateMetadata = categoryMetadata

export default function CategoryPage({ params }: { params: { category: string } }) {
  return <CategoryView params={params} country="AE" />
}
