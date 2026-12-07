import Link from 'next/link';
import type { ReactNode } from 'react';

/** Etiqueta mono en mayúsculas con numeración: "01 —— SECCIÓN". */
export function Eyebrow({ children, number }: { children: ReactNode; number?: string }) {
  return (
    <div className="mb-5 flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.25em] text-label">
      {number && <span className="tracking-[0.1em] text-ink">{number}</span>}
      {number && <span className="h-px w-8 bg-ink" aria-hidden="true" />}
      <span>{children}</span>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  number,
  title,
  titleItalic,
  subtitle,
  className = '',
}: {
  eyebrow: string;
  number?: string;
  title: ReactNode;
  titleItalic?: string;
  subtitle?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mb-10 max-w-[760px] md:mb-14 ${className}`}>
      <Eyebrow number={number}>{eyebrow}</Eyebrow>
      <h2 className="font-display text-[clamp(32px,4.6vw,56px)] font-medium leading-[1.04] tracking-[-0.04em] text-ink">
        {title}
        {titleItalic && <> <em>{titleItalic}</em></>}
      </h2>
      {subtitle && <p className="mt-5 text-[17px] leading-[1.7] text-muted">{subtitle}</p>}
    </div>
  );
}

/** Encabezado de página interna (catálogo, carrito, checkout…). */
export function PageHeader({
  eyebrow,
  title,
  titleItalic,
  subtitle,
}: {
  eyebrow: string;
  title: ReactNode;
  titleItalic?: string;
  subtitle?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1200px] px-5 py-12 md:px-12 md:py-16">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="font-display text-[clamp(36px,5.4vw,64px)] font-medium leading-[1.02] tracking-[-0.04em] text-ink">
          {title}
          {titleItalic && <> <em>{titleItalic}</em></>}
        </h1>
        {subtitle && <p className="mt-5 max-w-[640px] text-[17px] leading-[1.7] text-muted">{subtitle}</p>}
      </div>
    </section>
  );
}

type Variant = 'primary' | 'secondary' | 'box' | 'inverse';
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-ink text-white border border-ink hover:bg-[#262626] hover:border-[#262626]',
  secondary: 'bg-white text-ink border border-ink hover:bg-ink hover:text-white',
  inverse: 'bg-white text-ink border border-white hover:bg-[#e4e4e4] hover:border-[#e4e4e4]',
  box: 'bg-white text-ink border border-line hover:border-ink',
};

export function buttonClass(variant: Variant = 'primary', size: 'md' | 'lg' = 'md') {
  const sizing =
    variant === 'box'
      ? 'text-[15px] px-5 py-2.5'
      : size === 'lg'
        ? 'text-[16px] font-medium px-8 py-4'
        : 'text-[15px] font-medium px-6 py-3';
  return `inline-flex items-center justify-center gap-2 rounded-none no-underline transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:pointer-events-none ${sizing} ${VARIANTS[variant]}`;
}

export function ButtonLink({
  href,
  variant = 'primary',
  size = 'md',
  className = '',
  children,
}: {
  href: string;
  variant?: Variant;
  size?: 'md' | 'lg';
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={`${buttonClass(variant, size)} ${className}`}>
      {children}
    </Link>
  );
}

export function Badge({ live = false, children }: { live?: boolean; children: ReactNode }) {
  return (
    <span className="inline-flex w-fit items-center gap-2 rounded-sm border border-line bg-white px-2.5 py-1.5 font-mono text-[12px] leading-none text-ink">
      {live && <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-ok" aria-hidden="true" />}
      {children}
    </span>
  );
}

/** Wordmark tipográfico: "ETH Cali" + "Merch" en mono. */
export function Wordmark({ size = 'md' }: { size?: 'md' | 'lg' }) {
  return (
    <span
      className={`font-display font-medium tracking-[-0.04em] text-ink ${size === 'lg' ? 'text-[32px]' : 'text-[24px]'}`}
    >
      ETH Cali <span className="font-mono text-[0.72em] font-normal tracking-[-0.02em]">Merch</span>
    </span>
  );
}
