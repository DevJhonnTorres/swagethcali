import Link from 'next/link';
import { SOCIAL_LINKS } from '@/app/lib/constants';
import { Wordmark } from '@/components/ui';

const colTitle = 'mb-5 font-mono text-[12px] uppercase tracking-[0.25em] text-label';
const colLink = 'block py-1.5 text-[15px] text-muted no-underline transition-colors duration-200 hover:text-ink';

export default function Footer() {
  return (
    <footer className="relative border-t border-line bg-white pb-8 pt-16">
      <div className="mx-auto max-w-[1200px] px-5 md:px-12">
        <div className="mb-14 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr] lg:gap-12">
          {/* Brand */}
          <div>
            <Link href="/" className="mb-3 inline-block no-underline" aria-label="ETH Cali Merch inicio">
              <Wordmark size="lg" />
            </Link>
            <p className="mb-5 font-mono text-[12px] uppercase tracking-[0.2em] text-label">
              by{' '}
              <a
                href="https://zynexlabs.tech"
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink no-underline hover:text-blue"
              >
                Zynex Labs
              </a>
            </p>
            <p className="max-w-[420px] text-[16px] leading-[1.7] text-muted">
              El ecosistema web3 del Pacífico Colombiano. Construyendo el futuro de Ethereum
              con educación, capacitación y financiación para proyectos locales.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <div className={colTitle}>Enlaces Rápidos</div>
            <Link href="/" className={colLink}>Inicio</Link>
            <Link href="/catalog" className={colLink}>Catálogo</Link>
            <Link href="/contact" className={colLink}>Contácto</Link>
            <Link href="/cart" className={colLink}>Carrito</Link>
          </div>

          {/* Social */}
          <div>
            <div className={colTitle}>Comunidad</div>
            <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" className={colLink}>Instagram</a>
            <a href={SOCIAL_LINKS.twitter} target="_blank" rel="noopener noreferrer" className={colLink}>Twitter</a>
            <a href={SOCIAL_LINKS.discord} target="_blank" rel="noopener noreferrer" className={colLink}>Discord</a>
            <a href={SOCIAL_LINKS.telegram} target="_blank" rel="noopener noreferrer" className={colLink}>Telegram</a>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col gap-3 border-t border-line pt-6 font-mono text-[12px] tracking-[0.1em] text-label md:flex-row md:items-center md:justify-between">
          <p>© 2025 ETH CALI MERCH · DESARROLLADA POR EL ECOSISTEMA ETH CALI</p>
          <p className="uppercase tracking-[0.2em]">by Zynex Labs</p>
        </div>
      </div>
    </footer>
  );
}
