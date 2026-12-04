'use client';

import { useCart } from '@/app/contexts/CartContext';
import CartItem from '@/components/cart/CartItem';
import CartSummary from '@/components/cart/CartSummary';
import Link from 'next/link';
import { PageHeader } from '@/components/ui';
import { ArrowLeftIcon, ArrowRightIcon, PackageIcon } from '@primer/octicons-react';

export default function CartPage() {
  const { cart } = useCart();

  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-white">
        <section className="relative overflow-hidden">
          <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="relative mx-auto flex max-w-[1200px] flex-col items-start px-5 py-24 md:px-12 md:py-32">
            <div className="mb-8 flex h-14 w-14 items-center justify-center border border-line bg-white text-ink">
              <PackageIcon size={24} />
            </div>
            <h1 className="mb-4 font-display text-[clamp(32px,4.6vw,56px)] font-medium leading-[1.04] tracking-[-0.04em] text-ink">
              Tu carrito está <em>vacío</em>
            </h1>
            <p className="mb-8 max-w-md text-[17px] leading-[1.7] text-muted">
              Agrega algunos productos increíbles de ETH Cali a tu carrito
            </p>
            <Link href="/catalog" className="btn-primary">
              <span>Explorar Catálogo</span>
              <ArrowRightIcon size={16} />
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <PageHeader
        eyebrow="Carrito"
        title="Carrito de"
        titleItalic="compras."
        subtitle="Revisa tus productos antes de proceder al pago"
      />
      <div className="mx-auto max-w-[1200px] px-5 py-10 md:px-12 md:py-14">
        <Link
          href="/catalog"
          className="mb-8 inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.2em] text-label no-underline transition-colors hover:text-ink"
        >
          <ArrowLeftIcon size={14} />
          <span>Continuar comprando</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-white  rounded-xl  border border-line p-6">
              <h2 className="text-xl font-heading font-semibold text-ink mb-6">
                Productos ({cart.itemCount})
              </h2>
              
              <div className="space-y-4">
                {cart.items.map((item) => (
                  <CartItem key={item.id} item={item} />
                ))}
              </div>
            </div>
          </div>

          {/* Cart Summary */}
          <div className="lg:col-span-1">
            <CartSummary cart={cart} />
          </div>
        </div>
      </div>
    </div>
  );
}

