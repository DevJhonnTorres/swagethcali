'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { AlertIcon, ArrowLeftIcon, CheckIcon, PackageIcon, ShieldIcon, TagIcon } from '@primer/octicons-react';
import { SAMPLE_PRODUCTS } from '@/app/lib/constants';
import { useCart } from '@/app/contexts/CartContext';
import { formatPrice } from '@/app/lib/utils';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart } = useCart();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  const product = SAMPLE_PRODUCTS.find(p => p.id === params.id);

  if (!product) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-heading text-ink mb-4">Producto no encontrado</h1>
          <Link href="/catalog" className="btn-primary">
            Volver al catálogo
          </Link>
        </div>
      </div>
    );
  }

  // Auto-select first available size if variants exist
  const availableSizes = product.variants?.filter(v => v.inStock) || [];
  const hasSizes = availableSizes.length > 0;

  const handleAddToCart = () => {
    if (hasSizes && !selectedSize) {
      alert('Por favor selecciona una talla');
      return;
    }

    const variant = hasSizes 
      ? product.variants?.find(v => v.size === selectedSize)
      : undefined;

    addToCart(product, 1, variant);
    router.push('/cart');
  };

  return (
    <div className="min-h-screen bg-white relative">
      <div className="mx-auto max-w-[1200px] px-5 py-10 md:px-12 md:py-14">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/catalog"
            className="inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.2em] text-label no-underline transition-colors hover:text-ink"
          >
            <ArrowLeftIcon size={20} />
            <span>Volver al catálogo</span>
          </Link>
        </div>

        {/* Product Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
          {/* Images */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="bg-white  rounded-xl  border border-line p-6">
              <div className="aspect-square relative overflow-hidden rounded-lg">
                <Image
                  src={product.images[selectedImage]}
                  alt={product.name}
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            </div>

            {/* Thumbnail Gallery */}
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square relative overflow-hidden rounded-lg border-2 transition-all ${
                      selectedImage === index
                        ? 'border-ink '
                        : 'border-line hover:border-ink'
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} - Vista ${index + 1}`}
                      fill
                      className="object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Category & Sale Badge */}
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 bg-surface border border-line rounded-sm text-sm text-ink">
                {product.category}
              </span>
              {product.isOnSale && (
                <span className="px-3 py-1 bg-surface border border-line rounded-sm text-sm text-red-700 ">
                  EN OFERTA
                </span>
              )}
            </div>

            {/* Title */}
            <h1 className="text-4xl lg:text-5xl font-heading font-medium text-ink">
              {product.name}
            </h1>

            {/* Description */}
            <p className="text-lg text-muted font-body leading-relaxed">
              {product.description}
            </p>

            {/* Tags */}
            {product.tags && product.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-white border border-line rounded-sm font-mono text-[12px] text-ink"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Price */}
            <div className="space-y-2">
              {product.isOnSale && product.originalPrice && (
                <div className="text-lg text-muted line-through">
                  {formatPrice(product.originalPrice)}
                </div>
              )}
              <div className="text-4xl font-heading font-medium text-ink">
                {formatPrice(product.price)}
              </div>
            </div>

            {/* Size Selection */}
            {hasSizes && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-lg font-heading font-medium text-ink">
                    Selecciona Talla:
                  </label>
                  {selectedSize && (
                    <span className="text-sm text-ink">Talla: {selectedSize}</span>
                  )}
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {availableSizes.map((variant) => (
                    <button
                      key={variant.id}
                      onClick={() => setSelectedSize(variant.size || null)}
                      disabled={!variant.inStock}
                      className={`px-4 py-3 rounded-lg border-2 font-heading font-medium transition-all ${
                        selectedSize === variant.size
                          ? 'border-ink bg-surface text-ink '
                          : variant.inStock
                          ? 'border-line bg-white text-ink hover:border-ink hover:bg-surface'
                          : 'border-line bg-white text-dim cursor-not-allowed opacity-50'
                      }`}
                    >
                      {variant.size}
                    </button>
                  ))}
                </div>
                {!selectedSize && hasSizes && (
                  <p className="text-sm text-red-700 ">
                    <AlertIcon size={14} className="mr-1.5 inline align-[-2px]" />Selecciona una talla para continuar
                  </p>
                )}
              </div>
            )}

            {/* Stock Status */}
            <div className={`flex items-center space-x-2 ${
              hasSizes 
                ? (selectedSize && availableSizes.find(v => v.size === selectedSize)?.inStock)
                  ? 'text-ok'
                  : selectedSize 
                  ? 'text-red-700'
                  : 'text-muted'
                : product.inStock 
                ? 'text-ok' 
                : 'text-red-700'
            }`}>
              <CheckIcon size={20} />
              <span className="font-medium">
                {hasSizes 
                  ? (selectedSize && availableSizes.find(v => v.size === selectedSize)?.inStock)
                    ? `Talla ${selectedSize} - En stock`
                    : selectedSize 
                    ? `Talla ${selectedSize} - Agotada`
                    : 'Selecciona una talla'
                  : product.inStock 
                  ? 'En stock - Disponible' 
                  : 'Agotado'}
              </span>
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              disabled={
                !product.inStock || 
                (hasSizes && (!selectedSize || !availableSizes.find(v => v.size === selectedSize)?.inStock))
              }
              className="w-full bg-ink hover:bg-[#262626] disabled:bg-dim text-white font-heading  py-4 px-6 rounded-lg transition-all duration-300 border border-line disabled:border-line   disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              <PackageIcon size={20} />
              <span>
                {!product.inStock 
                  ? 'Producto Agotado'
                  : hasSizes && !selectedSize
                  ? 'Selecciona una Talla'
                  : 'Agregar al Carrito'}
              </span>
            </button>

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-line">
              <div className="flex items-start space-x-3">
                <div className="bg-surface p-2 rounded-lg">
                  <PackageIcon size={20} className="text-ink" />
                </div>
                <div>
                  <div className="font-medium text-ink">Envío Gratis</div>
                  <div className="text-sm text-muted">En compras +$200k</div>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="bg-surface p-2 rounded-lg">
                  <ShieldIcon size={20} className="text-ink" />
                </div>
                <div>
                  <div className="font-medium text-ink">Garantía</div>
                  <div className="text-sm text-muted">30 días</div>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="bg-surface p-2 rounded-lg">
                  <TagIcon size={20} />
                </div>
                <div>
                  <div className="font-medium text-ink">Calidad</div>
                  <div className="text-sm text-muted">Premium</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="bg-white  rounded-xl  border border-line p-8">
          <h2 className="text-2xl font-heading font-medium text-ink mb-6">Características del Producto</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-muted">
            <div>
              <h3 className="text-lg font-medium text-ink mb-2">Categoría</h3>
              <p>{product.category}</p>
            </div>
            <div>
              <h3 className="text-lg font-medium text-ink mb-2">Disponibilidad</h3>
              <p>{product.inStock ? 'Disponible' : 'Agotado'}</p>
            </div>
            <div>
              <h3 className="text-lg font-medium text-ink mb-2">Precio Original</h3>
              <p>{product.originalPrice ? formatPrice(product.originalPrice) : 'N/A'}</p>
            </div>
            <div>
              <h3 className="text-lg font-medium text-ink mb-2">Precio Actual</h3>
              <p className="text-ink font-medium">{formatPrice(product.price)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

