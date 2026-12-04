'use client';

import { useState } from 'react';
import { useCart } from '@/app/contexts/CartContext';
import { ArrowLeftIcon, CheckCircleIcon, CreditCardIcon, SyncIcon, XCircleIcon, ZapIcon } from '@primer/octicons-react';
import { PageHeader } from '@/components/ui';
import Link from 'next/link';
// Base Pay SDK (real payments)
import { pay } from '@base-org/account';
import { formatUSDCAmount, getPaymentStatus, pollPaymentStatus } from '@/app/lib/base-pay';
import { formatPrice } from '@/app/lib/utils';

interface ContactInfo {
  email: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  country: string;
}

export default function CheckoutPage() {
  const { cart, clearCart } = useCart();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<string>('');
  const [txHash, setTxHash] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'crypto' | 'wompi'>('crypto');
  const [contactInfo, setContactInfo] = useState<ContactInfo>({
    email: '',
    name: '',
    phone: '',
    address: '',
    city: '',
    country: '',
  });
  const [showPayment, setShowPayment] = useState(false);

  const handleBasePayPayment = async () => {
    setIsProcessing(true);
    setPaymentStatus('Iniciando pago...');

    try {
      // Calculate totals in USD (cart.total is already in cents)
      // For testing: force all to sum exactly $1.00 total
      const totalUsd = 1.00;
      const formattedAmount = formatUSDCAmount(totalUsd);

      console.log('💳 Starting payment (Base Pay SDK):', { totalUsd, formattedAmount });

      // Create order FIRST before payment
      let orderId: string;
      let paymentId: string;
      
      try {
        const shippingCents = cart.total > 200000 ? 0 : 15000;
        const taxCents = Math.round(cart.total * 0.19);
        const totalAmountCents = cart.total + shippingCents + taxCents;
        const amountCop = Math.round(totalUsd * 4200);

        const initiateResponse = await fetch('/api/base-pay/initiate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: totalUsd.toString(),
            to: process.env.NEXT_PUBLIC_RECIPIENT_ADDRESS || '0x0000000000000000000000000000000000000000',
            testnet: process.env.NEXT_PUBLIC_TESTNET === 'true',
            items: cart.items,
            amountCop: amountCop,
            customerInfo: {
              name: contactInfo.name,
              email: contactInfo.email,
              phone: contactInfo.phone,
              address: contactInfo.address,
              city: contactInfo.city,
              country: contactInfo.country,
            },
          }),
        });

        if (initiateResponse.ok) {
          const initiateData = await initiateResponse.json();
          orderId = initiateData.orderId;
          paymentId = initiateData.paymentId;
          console.log('✅ Order created:', { orderId, paymentId });
        } else {
          throw new Error('Failed to create order');
        }
      } catch (orderError) {
        console.error('❌ Error creating order:', orderError);
        // Generate fallback IDs
        orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        paymentId = `payment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        console.warn('⚠️ Using fallback order/payment IDs');
      }

      // 1) Open Base Pay and request payment
      const payment = await pay({
        amount: formattedAmount,
        to: process.env.NEXT_PUBLIC_RECIPIENT_ADDRESS || '0x0000000000000000000000000000000000000000',
        testnet: process.env.NEXT_PUBLIC_TESTNET === 'true',
        payerInfo: {
          requests: [
            { type: 'email' },
            { type: 'phoneNumber', optional: true },
            { type: 'physicalAddress', optional: true },
          ],
        },
      });

      console.log('📊 Payment object:', JSON.stringify(payment, null, 2));
      console.log('📊 Payment properties:', Object.keys(payment));
      
      setPaymentStatus('Esperando confirmación en la blockchain...');
      
      // Wait for payment to be confirmed and get the real transaction hash
      const isTestnet = process.env.NEXT_PUBLIC_TESTNET === 'true';
      
      console.log('🔍 Polling payment status for hash:', payment.id);
      
      // Poll payment status multiple times to get the real transaction hash
      let txHash: string | null = null;
      let attempts = 0;
      const maxAttempts = 30;
      const pollInterval = 2000; // 2 seconds
      
      while (attempts < maxAttempts && !txHash) {
        try {
          const paymentStatus = await getPaymentStatus(payment.id, isTestnet);
          
          console.log(`📊 Attempt ${attempts + 1} - Payment status:`, JSON.stringify(paymentStatus, null, 2));
          
          // Check if we have a valid transaction hash
          if (paymentStatus.transactionHash && 
              paymentStatus.transactionHash.length === 66 && 
              paymentStatus.transactionHash.startsWith('0x')) {
            txHash = paymentStatus.transactionHash;
            console.log('✅ Found valid transaction hash:', txHash);
            break;
          }
          
          // Also check payment object properties directly
          const paymentAny = payment as any;
          const possibleHash = paymentAny.transactionHash 
            || paymentAny.txHash 
            || paymentAny.hash
            || paymentAny.transaction?.hash;
            
          if (possibleHash && 
              typeof possibleHash === 'string' &&
              possibleHash.length === 66 && 
              possibleHash.startsWith('0x')) {
            txHash = possibleHash;
            console.log('✅ Found transaction hash in payment object:', txHash);
            break;
          }
          
          // If status is completed but no hash yet, wait a bit more
          if (paymentStatus.status === 'completed') {
            console.log('⏳ Payment completed but hash not available yet, waiting...');
            await new Promise(resolve => setTimeout(resolve, pollInterval));
            attempts++;
            continue;
          }
          
          // If failed, break
          if (paymentStatus.status === 'failed') {
            throw new Error('Payment failed');
          }
          
        } catch (statusError: any) {
          console.warn(`⚠️ Attempt ${attempts + 1} - Error getting payment status:`, statusError.message);
        }
        
        attempts++;
        if (attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, pollInterval));
        }
      }
      
      // If we still don't have a hash, try to use payment.id as fallback
      // but only if it looks like a valid transaction hash
      if (!txHash) {
        if (payment.id && 
            payment.id.length === 66 && 
            payment.id.startsWith('0x')) {
          txHash = payment.id;
          console.log('⚠️ Using payment.id as transaction hash (may not be valid):', txHash);
        } else {
          console.error('❌ Could not get valid transaction hash after', maxAttempts, 'attempts');
          throw new Error('No se pudo obtener el hash de la transacción. Por favor, verifica en tu wallet.');
        }
      }

      setPaymentStatus('¡Pago completado!');
      setTxHash(txHash);

      console.log('✅ Payment completed:', { 
        txHash: txHash, 
        hashLength: txHash.length,
        paymentId: payment.id,
        isValidHash: txHash.length === 66 && txHash.startsWith('0x'),
        basescanUrl: `https://${isTestnet ? 'sepolia.' : ''}basescan.org/tx/${txHash}`
      });

      // Notify backend of payment confirmation (optional, keeps emails/DB)
      try {
        // Calculate totals in cents for order data
        const shippingCents = cart.total > 200000 ? 0 : 15000;
        const taxCents = Math.round(cart.total * 0.19);
        const totalAmountCents = cart.total + shippingCents + taxCents;

        await fetch('/api/payments/confirm', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            orderId: orderId, // Use the orderId we created before payment
            paymentId: paymentId, // Use the paymentId we created before payment
            transactionHash: txHash,
            orderData: {
              customerEmail: contactInfo.email,
              customerName: contactInfo.name,
              customerPhone: contactInfo.phone,
              shippingAddress: `${contactInfo.address}, ${contactInfo.city}, ${contactInfo.country}`,
              items: cart.items,
              total: totalAmountCents,
              subtotal: cart.total,
              shipping: shippingCents,
              tax: taxCents,
            },
          }),
        });
        console.log('✅ Payment confirmed in backend');
      } catch (error) {
        console.error('⚠️ Failed to confirm payment in backend:', error);
        // Continue even if backend confirmation fails
      }

      // Persist order locally to show details in confirmation page
      try {
        // Totals are in cents for consistency with cart
        const subtotalCents = cart.total;
        const shippingCents = subtotalCents > 20000 ? 0 : 1500; // Free over $200
        const taxCents = Math.round(cart.total * 0.19);
        const totalCents = subtotalCents + shippingCents + taxCents;

        // Validate txHash before saving
        if (!txHash || txHash.length !== 66 || !txHash.startsWith('0x')) {
          console.error('❌ Invalid transaction hash format:', txHash);
          throw new Error('Hash de transacción inválido');
        }

        const lastOrder = {
          orderId: orderId,
          paymentId: paymentId,
          transactionHash: txHash, // Ensure we're saving the validated hash
          items: cart.items,
          totals: {
            subtotal: subtotalCents,
            shipping: shippingCents,
            tax: taxCents,
            total: totalCents,
          },
          customer: {
            name: contactInfo.name,
            email: contactInfo.email,
            phone: contactInfo.phone,
            address: contactInfo.address,
            city: contactInfo.city,
            country: contactInfo.country,
          },
          method: 'USDC en Base (Base Pay)',
        };
        
        console.log('💾 Saving order to localStorage:', {
          orderId,
          transactionHash: txHash,
          hashLength: txHash.length,
          isValid: txHash.length === 66 && txHash.startsWith('0x')
        });
        
        if (typeof window !== 'undefined') {
          localStorage.setItem('lastOrder', JSON.stringify(lastOrder));
        }
      } catch (saveError) {
        console.error('❌ Error saving order:', saveError);
      }

      // Wait a moment before redirecting
      await new Promise((resolve) => setTimeout(resolve, 800));

      // Clear cart and redirect
      clearCart();
      window.location.href = '/order-confirmation';
    } catch (error) {
      console.error('❌ Error processing payment:', error);
      setPaymentStatus('Error en el pago. Por favor, inténtalo de nuevo.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleWompiPayment = async () => {
    setIsProcessing(true);
    setPaymentStatus('Creando link de pago...');

    try {
      // Calculate totals
      const shippingCents = cart.total > 200000 ? 0 : 15000;
      const taxCents = Math.round(cart.total * 0.19);
      const totalAmountCents = cart.total + shippingCents + taxCents;
      const totalUsd = totalAmountCents / 100;
      const amountCop = Math.round(totalUsd * 4200);

      console.log('💳 Creating Wompi payment link:', { 
        totalUsd, 
        amountCop,
        items: cart.items.length 
      });

      // Create payment link via API
      const response = await fetch('/api/wompi/create-payment-link', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: totalUsd,
          currency: 'COP',
          items: cart.items,
          customerInfo: {
            name: contactInfo.name,
            email: contactInfo.email,
            phone: contactInfo.phone,
            address: contactInfo.address,
            city: contactInfo.city,
            country: contactInfo.country,
          },
        }),
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (e) {
          const text = await response.text();
          throw new Error(`Error ${response.status}: ${text || 'Failed to create payment link'}`);
        }
        throw new Error(errorData.details || errorData.error || 'Failed to create payment link');
      }

      const data = await response.json();
      const { paymentLink, orderId, paymentId } = data;

      console.log('✅ Payment link created:', { paymentLink, orderId, paymentId });

      // Save order locally for confirmation page
      try {
        const subtotalCents = cart.total;
        const shippingCents = subtotalCents > 20000 ? 0 : 1500;
        const taxCents = Math.round(cart.total * 0.19);
        const totalCents = subtotalCents + shippingCents + taxCents;

        const lastOrder = {
          orderId: orderId,
          paymentId: paymentId,
          transactionHash: null, // Will be updated via webhook
          items: cart.items,
          totals: {
            subtotal: subtotalCents,
            shipping: shippingCents,
            tax: taxCents,
            total: totalCents,
          },
          customer: {
            name: contactInfo.name,
            email: contactInfo.email,
            phone: contactInfo.phone,
            address: contactInfo.address,
            city: contactInfo.city,
            country: contactInfo.country,
          },
          method: 'Tarjeta (Wompi)',
        };
        
        if (typeof window !== 'undefined') {
          localStorage.setItem('lastOrder', JSON.stringify(lastOrder));
        }
      } catch (saveError) {
        console.error('❌ Error saving order:', saveError);
      }

      setPaymentStatus('Redirigiendo a Wompi...');

      // Redirect to Wompi payment page
      window.location.href = paymentLink;
    } catch (error) {
      console.error('❌ Error processing Wompi payment:', error);
      setPaymentStatus(`Error: ${error instanceof Error ? error.message : 'Error al crear el link de pago'}`);
      setIsProcessing(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center relative">
        <div className="text-center max-w-md mx-auto px-4 relative z-10">
          <h1 className="text-3xl font-heading font-medium text-ink mb-4">No hay productos en tu carrito</h1>
          <p className="text-muted mb-8">
            Agrega algunos productos antes de proceder al pago
          </p>
          <Link
            href="/catalog"
            className="btn-primary inline-flex items-center space-x-2"
          >
            <span>Explorar Catálogo</span>
            <ArrowLeftIcon size={20} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white relative">
      <PageHeader
        eyebrow="Checkout"
        title="Finalizar"
        titleItalic="compra."
        subtitle="Completa tu pedido de productos ETH Cali"
      />
      <div className="mx-auto max-w-[1200px] px-5 py-10 md:px-12 md:py-14">
        <Link
          href="/cart"
          className="mb-8 inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.2em] text-label no-underline transition-colors hover:text-ink"
        >
          <ArrowLeftIcon size={14} />
          <span>Volver al carrito</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            {/* Contact Information Form */}
            {!showPayment && (
              <div className="bg-white  rounded-xl  border border-line p-6 mb-6">
                <h2 className="text-xl font-heading font-semibold text-ink mb-6">
                  Información de Contacto y Envío
                </h2>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-muted mb-2">
                        Nombre Completo *
                      </label>
                      <input
                        type="text"
                        value={contactInfo.name}
                        onChange={(e) => setContactInfo({ ...contactInfo, name: e.target.value })}
                        className="w-full px-4 py-2 bg-white border border-line rounded-lg text-ink placeholder-dim focus:outline-none focus:border-ink focus:ring-2 focus:ring-ink/20/20"
                        placeholder="Tu nombre"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-muted mb-2">
                        Email *
                      </label>
                      <input
                        type="email"
                        value={contactInfo.email}
                        onChange={(e) => setContactInfo({ ...contactInfo, email: e.target.value })}
                        className="w-full px-4 py-2 bg-white border border-line rounded-lg text-ink placeholder-dim focus:outline-none focus:border-ink focus:ring-2 focus:ring-ink/20/20"
                        placeholder="tu@email.com"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-muted mb-2">
                      Teléfono *
                    </label>
                    <input
                      type="tel"
                      value={contactInfo.phone}
                      onChange={(e) => setContactInfo({ ...contactInfo, phone: e.target.value })}
                      className="w-full px-4 py-2 bg-white border border-line rounded-lg text-ink placeholder-dim focus:outline-none focus:border-ink focus:ring-2 focus:ring-ink/20/20"
                      placeholder="+57 300 123 4567"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-muted mb-2">
                      Dirección *
                    </label>
                    <input
                      type="text"
                      value={contactInfo.address}
                      onChange={(e) => setContactInfo({ ...contactInfo, address: e.target.value })}
                      className="w-full px-4 py-2 bg-white border border-line rounded-lg text-ink placeholder-dim focus:outline-none focus:border-ink focus:ring-2 focus:ring-ink/20/20"
                      placeholder="Calle 123 #45-67"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-muted mb-2">
                        Ciudad *
                      </label>
                      <input
                        type="text"
                        value={contactInfo.city}
                        onChange={(e) => setContactInfo({ ...contactInfo, city: e.target.value })}
                        className="w-full px-4 py-2 bg-white border border-line rounded-lg text-ink placeholder-dim focus:outline-none focus:border-ink focus:ring-2 focus:ring-ink/20/20"
                        placeholder="Cali"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-muted mb-2">
                        País *
                      </label>
                      <input
                        type="text"
                        value={contactInfo.country}
                        onChange={(e) => setContactInfo({ ...contactInfo, country: e.target.value })}
                        className="w-full px-4 py-2 bg-white border border-line rounded-lg text-ink placeholder-dim focus:outline-none focus:border-ink focus:ring-2 focus:ring-ink/20/20"
                        placeholder="Colombia"
                        required
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (contactInfo.email && contactInfo.name && contactInfo.phone && contactInfo.address && contactInfo.city && contactInfo.country) {
                        setShowPayment(true);
                      }
                    }}
                    className="w-full btn-primary py-3 mt-6"
                  >
                    Continuar al Pago
                  </button>
                </div>
              </div>
            )}

            {/* Payment Method Selection */}
            {showPayment && (
              <div className="bg-white  rounded-xl  border border-line p-6 mb-6">
                <button
                  onClick={() => setShowPayment(false)}
                  className="text-ink hover:text-blue mb-4 inline-flex items-center space-x-2"
                >
                  <ArrowLeftIcon size={16} />
                  <span>Volver a información de contacto</span>
                </button>

                <h2 className="text-xl font-heading font-semibold text-ink mb-6">
                  Información de Pago
                </h2>

                <div className="mb-6 p-4 bg-surface border border-line rounded-lg">
                  <h3 className="font-medium text-ink mb-2">Enviar a:</h3>
                  <p className="text-muted">{contactInfo.name}</p>
                  <p className="text-muted">{contactInfo.email}</p>
                  <p className="text-muted">{contactInfo.address}, {contactInfo.city}, {contactInfo.country}</p>
                </div>

                {/* Payment Method Selection */}
                <div className="mb-8">
                  <h3 className="text-lg font-heading font-medium text-ink mb-4">
                    Método de Pago
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                      onClick={() => setPaymentMethod('crypto')}
                      className={`p-4 border-2 rounded-lg transition-all ${
                        paymentMethod === 'crypto'
                          ? 'border-ink bg-surface '
                          : 'border-line hover:border-ink bg-white'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <ZapIcon size={24} className={paymentMethod === 'crypto' ? 'text-ink' : 'text-dim'} />
                        <div className="text-left">
                          <div className={`font-medium ${paymentMethod === 'crypto' ? 'text-ink' : 'text-muted'}`}>Base Pay</div>
                          <div className="text-sm text-muted">USDC on Base</div>
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => setPaymentMethod('wompi')}
                      className={`p-4 border-2 rounded-lg transition-all ${
                        paymentMethod === 'wompi'
                          ? 'border-ink bg-surface '
                          : 'border-line hover:border-ink bg-white'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <CreditCardIcon size={24} className={paymentMethod === 'wompi' ? 'text-ink' : 'text-dim'} />
                        <div className="text-left">
                          <div className={`font-medium ${paymentMethod === 'wompi' ? 'text-ink' : 'text-muted'}`}>Tarjeta (Wompi)</div>
                          <div className="text-sm text-muted">Pago en COP</div>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Crypto Payment */}
                {paymentMethod === 'crypto' && (
                  <div className="space-y-6">
                    <div className="bg-surface border border-line rounded-lg p-6">
                      <h4 className="font-heading text-lg text-ink mb-3 flex items-center gap-2">
                        <ZapIcon size={20} />
                        Base Pay - USDC
                      </h4>
                      <p className="text-muted mb-4">
                        Pago con USDC en Base. Confirma en menos de 2 segundos. Sin tarjetas ni comisiones adicionales.
                      </p>
                      
                      <div className="space-y-2 text-sm bg-white p-4 rounded border border-line">
                        <div className="flex justify-between items-center">
                          <span className="text-muted">Red:</span>
                          <span className="font-medium text-ink">Base Network</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted">Token:</span>
                          <span className="font-medium text-ink">USDC</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted">Tiempo:</span>
                          <span className="font-medium text-ok">~2 segundos</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted">Gas:</span>
                          <span className="font-medium text-ok">Patrocinado</span>
                        </div>
                      </div>
                    </div>

                  {/* Base Pay Button with cyberpunk style */}
                  <button
                    onClick={handleBasePayPayment}
                    disabled={isProcessing}
                    className="w-full relative bg-ink hover:bg-[#262626] disabled:bg-dim text-white font-heading  py-4 px-6 rounded-lg transition-all duration-300 border border-line disabled:border-line  "
                  >
                    {isProcessing ? (
                      <div className="flex items-center justify-center gap-2">
                        <SyncIcon size={20} className="animate-spin" />
                        <span>{paymentStatus || 'Procesando...'}</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-2">
                        <ZapIcon size={20} />
                        <span>Pagar con Base Pay</span>
                      </div>
                    )}
                  </button>

                  {/* Payment Status */}
                  {paymentStatus && (
                    <div className={`p-4 rounded-lg border ${
                      paymentStatus.includes('Error') 
                        ? 'bg-red-50 border-red-200 text-red-700' 
                        : paymentStatus.includes('completado')
                        ? 'bg-surface border-line text-ok'
                        : 'bg-surface border-line text-ink'
                    }`}>
                      <div className="flex items-center gap-2">
                        {paymentStatus.includes('Error') ? (
                          <XCircleIcon size={16} />
                        ) : paymentStatus.includes('completado') ? (
                          <CheckCircleIcon size={20} />
                        ) : (
                          <SyncIcon size={20} className="animate-spin" />
                        )}
                        <span className="font-medium">{paymentStatus}</span>
                      </div>
                      {txHash && (
                        <a
                          href={`https://basescan.org/tx/${txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-ink hover:text-blue mt-2 block"
                        >
                          Ver transacción en BaseScan →
                        </a>
                      )}
                    </div>
                  )}
                  </div>
                )}

              {/* Wompi Payment */}
                {paymentMethod === 'wompi' && (
                  <div className="space-y-6">
                    <div className="bg-surface border border-line rounded-lg p-6">
                      <h4 className="font-heading text-lg text-ink mb-3 flex items-center gap-2">
                        <CreditCardIcon size={20} />
                        Wompi - Tarjeta de Crédito/Débito
                      </h4>
                      <p className="text-muted mb-4">
                        Pago seguro con tarjeta de crédito o débito en pesos colombianos (COP). 
                        Aceptamos todas las tarjetas principales.
                      </p>
                      
                      <div className="space-y-2 text-sm bg-white p-4 rounded border border-line">
                        <div className="flex justify-between items-center">
                          <span className="text-muted">Moneda:</span>
                          <span className="font-medium text-ink">COP (Pesos)</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted">Métodos:</span>
                          <span className="font-medium text-ink">Tarjeta, PSE, Nequi</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted">Seguridad:</span>
                          <span className="font-medium text-ok">PCI DSS</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted">Tiempo:</span>
                          <span className="font-medium text-ok">Inmediato</span>
                        </div>
                      </div>
                    </div>

                    {/* Wompi Payment Button */}
                    <button
                      onClick={handleWompiPayment}
                      disabled={isProcessing}
                      className="w-full relative bg-ink hover:bg-[#262626] disabled:bg-dim text-white font-heading  py-4 px-6 rounded-lg transition-all duration-300 border border-line disabled:border-line  "
                    >
                      {isProcessing ? (
                        <div className="flex items-center justify-center gap-2">
                          <SyncIcon size={20} className="animate-spin" />
                          <span>{paymentStatus || 'Creando link de pago...'}</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-2">
                          <CreditCardIcon size={20} />
                          <span>Pagar con Tarjeta (Wompi)</span>
                        </div>
                      )}
                    </button>

                    {/* Payment Status */}
                    {paymentStatus && (
                      <div className={`p-4 rounded-lg border ${
                        paymentStatus.includes('Error') 
                          ? 'bg-red-50 border-red-200 text-red-700' 
                          : paymentStatus.includes('Redirigiendo')
                          ? 'bg-surface border-line text-ok'
                          : 'bg-surface border-line text-ink'
                      }`}>
                        <div className="flex items-center gap-2">
                          {paymentStatus.includes('Error') ? (
                            <XCircleIcon size={16} />
                          ) : paymentStatus.includes('Redirigiendo') ? (
                            <CheckCircleIcon size={20} />
                          ) : (
                            <SyncIcon size={20} className="animate-spin" />
                          )}
                          <span className="font-medium">{paymentStatus}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white  rounded-xl  border border-line p-6 sticky top-4">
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
                    {(cart.total / 100) > 200 ? (
                      <span className="text-ok">Gratis</span>
                    ) : (
                      <span className="text-ink">{formatPrice(1500)}</span>
                    )}
                  </span>
                </div>

                {/* Tax */}
                <div className="flex justify-between items-center">
                  <span className="text-muted">Tax</span>
                  <span className="font-medium text-ink">{formatPrice(Math.round(cart.total * 0.19))}</span>
                </div>

                {/* Divider */}
                <div className="border-t border-line my-3"></div>

                {/* Total */}
                <div className="flex justify-between text-xl font-heading font-medium">
                  <span className="text-ink">Total</span>
                  <span className="text-ink">{formatPrice(cart.total + ((cart.total / 100) > 200 ? 0 : 1500) + Math.round(cart.total * 0.19))}</span>
                </div>
              </div>

              {/* Payment Methods Info */}
              <div className="text-center space-y-2">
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
          </div>
        </div>
      </div>
    </div>
  );
}
