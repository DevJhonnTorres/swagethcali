'use client';

import Image from 'next/image';
import { DashIcon, PlusIcon, TrashIcon } from '@primer/octicons-react';
import { CartItem as CartItemType } from '@/app/types';
import { useCart } from '@/app/contexts/CartContext';
import { formatPrice } from '@/app/lib/utils';

interface CartItemProps {
  item: CartItemType;
}

export default function CartItem({ item }: CartItemProps) {
  const { updateQuantity, removeFromCart } = useCart();
  const { product, quantity, variant } = item;
  const price = variant?.price || product.price;

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(item.id);
    } else {
      updateQuantity(item.id, newQuantity);
    }
  };

  return (
    <div className="flex items-center space-x-4 p-4 bg-white rounded-lg border border-line hover:border-ink transition-all">
      {/* Product Image */}
      <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden border border-line">
        <Image
          src={variant?.image || product.image}
          alt={product.name}
          fill
          className="object-cover"
        />
      </div>

      {/* Product Info */}
      <div className="flex-1 min-w-0">
        <h3 className="font-heading font-semibold text-ink truncate">
          {product.name}
        </h3>
        {variant && (
          <div className="space-y-1">
            {variant.size && (
              <p className="text-sm text-ink font-medium">
                Talla: {variant.size}
              </p>
            )}
            {variant.name && variant.name !== `Talla ${variant.size}` && (
              <p className="text-sm text-muted">Variante: {variant.name}</p>
            )}
          </div>
        )}
        <p className="text-lg font-heading font-medium text-ink">
          {formatPrice(price)}
        </p>
      </div>

      {/* Quantity Controls */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => handleQuantityChange(quantity - 1)}
          className="p-2 rounded-lg hover:bg-surface border border-line hover:border-ink transition-colors"
          disabled={quantity <= 1}
        >
          <DashIcon size={16} className="text-ink" />
        </button>
        
        <span className="w-8 text-center font-heading font-medium text-ink">{quantity}</span>
        
        <button
          onClick={() => handleQuantityChange(quantity + 1)}
          className="p-2 rounded-lg hover:bg-surface border border-line hover:border-ink transition-colors"
        >
          <PlusIcon size={16} className="text-ink" />
        </button>
      </div>

      {/* Total Price */}
      <div className="text-right">
        <p className="font-heading font-medium text-ink">
          {formatPrice(price * quantity)}
        </p>
      </div>

      {/* Remove Button */}
      <button
        onClick={() => removeFromCart(item.id)}
        className="p-2 text-red-700 hover:bg-surface rounded-lg transition-colors border border-line"
      >
        <TrashIcon size={16} />
      </button>
    </div>
  );
}

