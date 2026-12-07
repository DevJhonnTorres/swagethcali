'use client';

import { Product } from '@/app/types';
import ProductCard from './ProductCard';
import Reveal from '@/components/ui/Reveal';

interface ProductGridProps {
  products: Product[];
  title?: string;
  subtitle?: string;
}

export default function ProductGrid({ products, title, subtitle }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="border border-line bg-surface py-16 text-center">
        <div className="mb-2 font-display text-[22px] tracking-[-0.03em] text-ink">No se encontraron productos</div>
        <p className="text-muted">Intenta con otros filtros o términos de búsqueda</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {(title || subtitle) && (
        <div className="max-w-[760px]">
          {title && (
            <h2 className="mb-2 font-display text-3xl font-medium tracking-[-0.04em] text-ink">{title}</h2>
          )}
          {subtitle && <p className="text-muted">{subtitle}</p>}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((product, index) => (
          <Reveal key={product.id} delay={(index % 4) * 80} className="h-full">
            <ProductCard product={product} />
          </Reveal>
        ))}
      </div>
    </div>
  );
}
