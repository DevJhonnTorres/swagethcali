'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { HomeIcon, PackageIcon, ZapIcon } from '@primer/octicons-react';
import { formatPrice } from '@/app/lib/utils';

type StoredOrder = {
  orderId: string;
  paymentId?: string;
  transactionHash?: string;
  items: Array<{ 
    id: string; 
    quantity: number; 
    product: { name: string; price: number };
    variant?: { size?: string; name?: string };
  }>;
  totals: { subtotal: number; shipping: number; tax: number; total: number };
  customer?: { name?: string; email?: string; phone?: string; address?: string; city?: string; country?: string };
  method?: string;
};

export default function OrderConfirmationPage() {
  const [order, setOrder] = useState<StoredOrder | null>(null);

  useEffect(() => {
    try {
      const raw = typeof window !== 'undefined' ? localStorage.getItem('lastOrder') : null;
      if (raw) {
        setOrder(JSON.parse(raw));
      }
    } catch (_) {}
  }, []);

  const fallbackId = useMemo(() => `ETH-${Date.now().toString().slice(-6)}`, []);

  return (
    <div className="min-h-screen bg-white relative">
      <div className="bg-grid pointer-events-none absolute inset-x-0 top-0 h-[420px]" aria-hidden="true"></div>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10 text-center">
        {/* Animated Success Icon */}
        <div className="mx-auto mb-6 flex items-center justify-center">
          <div className="check-animate-pop">
            <svg width="110" height="110" viewBox="0 0 120 120" fill="none">
              <circle cx="60" cy="60" r="52" stroke="#16a34a" strokeWidth="6" className="check-animate-circle" />
              <path d="M38 63 L54 78 L85 44" stroke="#16a34a" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="check-animate-mark" />
            </svg>
          </div>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl font-heading font-medium text-ink mb-2">
          ¡PEDIDO CONFIRMADO!
        </h1>
        <p className="text-muted max-w-2xl mx-auto mb-8">
          Gracias por tu compra. Tu pedido ha sido procesado exitosamente y recibirás un email de confirmación pronto.
        </p>

        {/* Order Details Card */}
        <div className="bg-white  rounded-xl  border border-line p-6 mb-8 text-left">
          <h2 className="text-lg font-heading font-semibold text-ink mb-4">DETALLES DEL PEDIDO</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Info */}
            <div className="space-y-3">
              <div className="flex justify-between"><span className="text-muted">Número de pedido:</span><span className="text-ink font-medium">#{order?.orderId || fallbackId}</span></div>
              <div className="flex justify-between"><span className="text-muted">Fecha:</span><span className="text-ink font-medium">{new Date().toLocaleDateString('es-CO')}</span></div>
              <div className="flex justify-between"><span className="text-muted">Método de pago:</span><span className="text-ink font-medium">{order?.method || 'USDC en Base (Base Pay)'}</span></div>
              <div className="flex justify-between"><span className="text-muted">Estado:</span><span className="text-ok font-medium">Confirmado</span></div>
              {order?.transactionHash && (
                <div className="flex justify-between items-start gap-4">
                  <span className="text-muted whitespace-nowrap">Tx Hash:</span>
                  <div className="flex flex-col items-end flex-1 min-w-0">
                    <div className="bg-white border border-line rounded-lg px-3 py-2 w-full">
                      <a 
                        href={`https://${process.env.NEXT_PUBLIC_TESTNET === 'true' ? 'sepolia.' : ''}basescan.org/tx/${order.transactionHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-ink hover:text-blue font-mono text-xs hover:underline break-all block text-right"
                        title={`Ver transacción en BaseScan: ${order.transactionHash}`}
                      >
                        {order.transactionHash}
                      </a>
                    </div>
                    <a 
                      href={`https://${process.env.NEXT_PUBLIC_TESTNET === 'true' ? 'sepolia.' : ''}basescan.org/tx/${order.transactionHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-ink hover:text-blue underline mt-2 inline-flex items-center gap-1"
                    >
                      Ver en BaseScan
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-2">
              <div className="flex justify-between"><span className="text-muted">Subtotal</span><span className="text-ink">{formatPrice(order?.totals?.subtotal ?? 0)}</span></div>
              <div className="flex justify-between"><span className="text-muted">Envío</span><span className="text-ink">{formatPrice(order?.totals?.shipping ?? 0)}</span></div>
              <div className="flex justify-between"><span className="text-muted">Impuestos</span><span className="text-ink">{formatPrice(order?.totals?.tax ?? 0)}</span></div>
              <div className="border-t border-line pt-2 flex justify-between"><span className="text-muted">Total</span><span className="text-ink font-heading font-semibold">{formatPrice(order?.totals?.total ?? 0)}</span></div>
            </div>
          </div>

          {/* Items */}
          {order?.items?.length ? (
            <div className="mt-6">
              <h3 className="text-sm font-heading text-muted mb-2">Productos</h3>
              <div className="divide-y divide-line">
                {order.items.map((it) => (
                  <div key={it.id} className="py-2 flex items-center justify-between">
                    <div className="flex-1">
                      <span className="text-ink">{it.quantity}x {it.product.name}</span>
                      {it.variant?.size && (
                        <span className="text-ink ml-2 text-sm">(Talla: {it.variant.size})</span>
                      )}
                    </div>
                    <span className="text-muted">{formatPrice(it.product.price * it.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* Customer */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><div className="text-xs text-muted">Cliente</div><div className="text-ink">{order?.customer?.name || 'N/A'}</div></div>
            <div><div className="text-xs text-muted">Email</div><div className="text-ink">{order?.customer?.email || 'N/A'}</div></div>
            <div><div className="text-xs text-muted">Envío</div><div className="text-ink truncate" title={`${order?.customer?.address || ''} ${order?.customer?.city || ''} ${order?.customer?.country || ''}`}>{order?.customer?.address || 'N/A'}</div></div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="bg-white  border border-line rounded-lg p-6 mb-8">
          <h3 className="text-lg font-heading font-semibold text-ink mb-4">PRÓXIMOS PASOS</h3>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <PackageIcon size={20} className="text-ink mt-1" />
              <div className="text-left">
                <div className="font-medium text-ink">Preparación</div>
                <div className="text-sm text-muted">Tu pedido será preparado en las próximas 24 horas</div>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <PackageIcon size={20} className="text-ink mt-1" />
              <div className="text-left">
                <div className="font-medium text-ink">Envío</div>
                <div className="text-sm text-muted">Recibirás un email con el número de seguimiento</div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/catalog" className="btn-primary inline-flex items-center space-x-2">
            <span>Seguir Comprando</span>
            <PackageIcon size={20} />
          </Link>
          <Link href="/" className="btn-secondary inline-flex items-center space-x-2">
            <HomeIcon size={20} />
            <span>Volver al Inicio</span>
          </Link>
          <a href="#" className="btn-secondary inline-flex items-center space-x-2">
            <ZapIcon size={20} />
            <span>Ver pago</span>
          </a>
        </div>

        <div className="mt-8 text-sm text-muted">
          ¿Dudas? Escríbenos a <a href="mailto:info@ethcali.org" className="text-ink hover:text-blue">info@ethcali.org</a>
        </div>
      </div>
    </div>
  );
}

