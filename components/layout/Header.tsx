'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PackageIcon, SearchIcon, ThreeBarsIcon, XIcon } from '@primer/octicons-react';
import { useCart } from '@/app/contexts/CartContext';
import { NAVIGATION_ITEMS, SOCIAL_LINKS } from '@/app/lib/constants';
import { Wordmark } from '@/components/ui';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { cart } = useCart();

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white">
      <div className="mx-auto flex h-[84px] max-w-[1200px] items-center justify-between px-5 md:px-12">
        {/* Logo */}
        <Link href="/" className="no-underline" aria-label="ETH Cali Merch inicio">
          <Wordmark />
        </Link>

        <div className="flex items-center gap-2 md:gap-9">
          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-9 md:flex" aria-label="Principal">
            {NAVIGATION_ITEMS.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="py-1 text-[15px] text-muted no-underline transition-colors duration-200 hover:text-ink"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Right side actions */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Search */}
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              aria-label="Buscar"
              className="flex h-11 w-11 items-center justify-center border border-line bg-white text-ink transition-colors hover:border-ink"
            >
              <SearchIcon size={16} />
            </button>

            {/* Cart */}
            <Link
              href="/cart"
              aria-label="Carrito"
              className="relative flex h-11 items-center gap-2 border border-line bg-white px-3.5 text-ink no-underline transition-colors hover:border-ink"
            >
              <PackageIcon size={16} />
              <span className="hidden font-mono text-[12px] uppercase tracking-[0.2em] sm:inline">Carrito</span>
              {cart.itemCount > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center bg-ink px-1 font-mono text-[11px] text-white">
                  {cart.itemCount}
                </span>
              )}
            </Link>

            {/* Connect Wallet - Temporalmente deshabilitado */}
            <button className="btn-secondary hidden !px-5 !py-2.5 md:inline-flex">
              Conectar Wallet
            </button>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={isMenuOpen}
              className="flex h-11 w-11 items-center justify-center border border-line bg-white text-ink md:hidden"
            >
              {isMenuOpen ? <XIcon size={18} /> : <ThreeBarsIcon size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      {isSearchOpen && (
        <div className="border-t border-line bg-white">
          <div className="mx-auto max-w-[1200px] px-5 py-4 md:px-12">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar productos..."
                className="w-full border border-line bg-white py-3 pl-11 pr-4 text-[15px] text-ink placeholder-dim focus:border-ink focus:outline-none"
              />
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-dim">
                <SearchIcon size={16} />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="border-t border-line bg-white md:hidden">
          <nav className="flex flex-col" aria-label="Móvil">
            {NAVIGATION_ITEMS.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="border-b border-line px-5 py-4 font-display text-[22px] tracking-[-0.02em] text-ink no-underline hover:bg-surface"
                onClick={() => setIsMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}

            {/* Social Links */}
            <div className="p-5">
              <p className="mb-3 font-mono text-[12px] uppercase tracking-[0.25em] text-label">Síguenos</p>
              <div className="flex gap-5">
                <a
                  href={SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[15px] text-muted no-underline transition-colors hover:text-ink"
                >
                  Instagram
                </a>
                <a
                  href={SOCIAL_LINKS.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[15px] text-muted no-underline transition-colors hover:text-ink"
                >
                  Twitter
                </a>
                <a
                  href={SOCIAL_LINKS.discord}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[15px] text-muted no-underline transition-colors hover:text-ink"
                >
                  Discord
                </a>
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
