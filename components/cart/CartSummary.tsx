'use client';

import { Cart } from '@/app/types';
import { formatPrice } from '@/app/lib/utils';
import Link from 'next/link';
import { ZapIcon } from '@primer/octicons-react';

interface CartSummaryProps {
  cart: Cart;
}

export default function CartSummary({ cart }: CartSummaryProps) {
  const shipping = cart.total > 200000 ? 0 : 15000; // Free shipping over $200k COP
  const tax = cart.total * 0.19; // 19% IVA
  const total = cart.total + shipping + tax;

  return (
    <div className="bg-white  rounded-xl  border border-line p-6">
      <h3 className="text-lg font-heading font-semibold text-ink mb-4">
        Resumen del Pedido
      </h3>

      <div className="space-y-3 mb-6">
        {/* Subtotal */}
        <div className="flex justify-between items-center">
          <span className="text-muted">Subtotal</span>
          <span className="font-medium text-ink">{formatPrice(cart.total)}</span>
        </div>

        {/* Shipping */}
        <div className="flex justify-between items-center">
          <span className="text-muted">Envío</span>
          <span className="font-medium">
            {shipping === 0 ? (
              <span className="text-ok">Gratis</span>
            ) : (
              <span className="text-ink">{formatPrice(shipping)}</span>
            )}
          </span>
        </div>

        {/* Tax */}
        <div className="flex justify-between items-center">
          <span className="text-muted">IVA (19%)</span>
          <span className="font-medium text-ink">{formatPrice(tax)}</span>
        </div>

        {/* Free shipping notice */}
        {shipping > 0 && (
          <div className="text-sm text-ink bg-surface border border-line p-3 rounded-lg">
            Agrega {formatPrice(200000 - cart.total)} más para envío gratis
          </div>
        )}

        {/* Divider */}
        <div className="border-t border-line my-3"></div>

        {/* Total */}
        <div className="flex justify-between text-xl font-heading font-medium">
          <span className="text-ink">Total</span>
          <span className="text-ink">{formatPrice(total)}</span>
        </div>
      </div>

      {/* Base Pay Button */}
      <Link
        href="/checkout"
        className="w-full bg-ink hover:bg-[#262626] text-white font-heading  py-4 px-6 rounded-lg transition-all duration-300 border border-line   flex items-center justify-center gap-2"
      >
        <ZapIcon size={20} />
        <span>Pagar con Base Pay</span>
      </Link>

      {/* Payment Methods */}
      <div className="mt-4 text-center space-y-2">
        <p className="text-sm text-muted">Paga con USDC en Base</p>
        <div className="flex justify-center space-x-2">
          <div className="bg-surface border border-line px-3 py-1 rounded text-xs font-medium text-ink">
            Base Network
          </div>
          <div className="bg-surface border border-line px-3 py-1 rounded text-xs font-medium text-ink">
            USDC
          </div>
        </div>
        <p className="text-xs text-ok pt-1">~2 segundos • Gas gratis</p>
      </div>
    </div>
  );
}

