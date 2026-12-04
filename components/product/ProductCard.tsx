'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { HeartFillIcon, HeartIcon } from '@primer/octicons-react';
import { Product } from '@/app/types';
import { useCart } from '@/app/contexts/CartContext';
import { formatPrice, calculateDiscount } from '@/app/lib/utils';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const { addToCart } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
  };

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsLiked(!isLiked);
  };

  return (
    <div className="card-lift group relative flex h-full flex-col overflow-hidden border border-line bg-white">
      <Link href={`/products/${product.id}`} className="flex h-full flex-col text-ink no-underline">
        {/* Image Container */}
        <div className="relative aspect-square overflow-hidden border-b border-line bg-surface">
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />

          {/* Sale Badge */}
          {product.isOnSale && (
            <div className="absolute left-3 top-3 border border-ink bg-white px-2 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-ink">
              Venta
            </div>
          )}

          {/* Like Button */}
          <button
            onClick={handleLike}
            aria-label="Me gusta"
            aria-pressed={isLiked}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center border border-line bg-white text-ink transition-colors hover:border-ink"
          >
            {isLiked ? <HeartFillIcon size={16} /> : <HeartIcon size={16} />}
          </button>
        </div>

        {/* Product Info */}
        <div className="flex flex-1 flex-col p-5">
          <h3 className="mb-2 line-clamp-2 font-display text-[20px] font-medium leading-[1.15] tracking-[-0.03em] text-ink">
            {product.name}
          </h3>

          <p className="mb-4 line-clamp-2 text-[14px] leading-[1.6] text-muted">
            {product.description}
          </p>

          {/* Price */}
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="font-display text-[22px] font-medium tracking-[-0.03em] text-ink">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && (
              <>
                <span className="text-sm text-dim line-through">
                  {formatPrice(product.originalPrice)}
                </span>
                <span className="border border-line px-2 py-0.5 font-mono text-[11px] text-ink">
                  -{calculateDiscount(product.originalPrice, product.price)}%
                </span>
              </>
            )}
          </div>

          {/* Tags */}
          {product.tags.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-1.5">
              {product.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="border border-line bg-surface px-2 py-1 font-mono text-[11px] text-label"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Stock Status */}
          <div className="mt-auto flex items-center justify-between border-t border-line pt-4">
            <span
              className={`inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] ${
                product.inStock ? 'text-ink' : 'text-red-700'
              }`}
            >
              {product.inStock && <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-ok" aria-hidden="true" />}
              {product.inStock ? 'EN STOCK' : 'AGOTADO'}
            </span>

            {product.inStock && (
              <button
                onClick={handleAddToCart}
                className="border border-ink bg-ink px-4 py-2 text-[14px] font-medium text-white transition-colors hover:bg-[#262626]"
              >
                AGREGAR
              </button>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}
