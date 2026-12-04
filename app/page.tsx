'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRightIcon, GlobeIcon, MortarBoardIcon, PeopleIcon, ZapIcon } from '@primer/octicons-react';
import ProductGrid from '@/components/product/ProductGrid';
import Reveal from '@/components/ui/Reveal';
import { Badge, SectionHeading, buttonClass } from '@/components/ui';
import { SAMPLE_PRODUCTS } from '@/app/lib/constants';

const PILLARS = [
  { icon: MortarBoardIcon, title: 'Educación', text: 'Educación para apoyar al público general,' },
  { icon: PeopleIcon, title: 'Capacitación', text: 'Capacitación el talento de las empresas' },
  { icon: ZapIcon, title: 'Financiación', text: 'Financiación para potenciar proyectos web3 locales.' },
];

export default function HomePage() {
  const [featuredProducts] = useState(SAMPLE_PRODUCTS.slice(0, 4));
  const marquee = [...SAMPLE_PRODUCTS, ...SAMPLE_PRODUCTS].map((p) => p.name);

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-12 px-5 py-16 md:px-12 md:py-24 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <Reveal>
              <Badge live>Tienda oficial ETH Cali</Badge>
            </Reveal>
            <Reveal delay={80}>
              <h1 className="mt-7 font-display text-[clamp(44px,7vw,88px)] font-medium leading-[0.98] tracking-[-0.045em] text-ink">
                El Jardín <em>Infinito</em>
              </h1>
            </Reveal>
            <Reveal delay={140}>
              <h2 className="mt-4 font-mono text-[13px] font-normal uppercase tracking-[0.25em] text-label">
                Del Pacífico Colombiano
              </h2>
            </Reveal>
            <Reveal delay={200}>
              <p className="mt-6 max-w-[560px] text-[17px] leading-[1.7] text-muted">
                Estamos construyendo alianzas con universidades, empresas y gobierno local
                para potenciar el ecosistema web3 del pacífico colombiano con tecnologías de ethereum
              </p>
            </Reveal>
            <Reveal delay={260}>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link href="/catalog" className={buttonClass('primary', 'lg')}>
                  <span>Explorar Catálogo</span>
                  <ArrowRightIcon size={16} />
                </Link>
                <Link href="/contact" className={buttonClass('secondary', 'lg')}>
                  <span>Conoce Más</span>
                  <GlobeIcon size={16} />
                </Link>
              </div>
            </Reveal>
          </div>

          {/* Hero Visual */}
          <Reveal delay={200}>
            <div className="relative flex aspect-square max-h-[460px] items-center justify-center border border-line bg-white">
              <div className="absolute left-4 top-4 font-mono text-[11px] uppercase tracking-[0.25em] text-label">
                ETH · Cali
              </div>
              <svg
                viewBox="0 0 1920 1920"
                xmlns="http://www.w3.org/2000/svg"
                className="h-auto w-[52%]"
                aria-hidden="true"
              >
                <path d="M959.8 80.7L420.1 976.3 959.8 731z" fill="#8A92B2" />
                <path d="M959.8 731L420.1 976.3l539.7 319.1zm539.8 245.3L959.8 80.7V731z" fill="#62688F" />
                <path d="M959.8 1295.4l539.8-319.1L959.8 731z" fill="#454A75" />
                <path d="M420.1 1078.7l539.7 760.6v-441.7z" fill="#8A92B2" />
                <path d="M959.8 1397.6v441.7l540.1-760.6z" fill="#62688F" />
              </svg>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Marquee con los productos */}
      <div className="overflow-hidden border-b border-line bg-surface py-4" aria-hidden="true">
        <div className="marquee-track flex gap-10 font-mono text-[12px] uppercase tracking-[0.25em] text-label">
          {marquee.map((name, i) => (
            <span key={i} className="flex items-center gap-10 whitespace-nowrap">
              {name}
              <span className="text-dim">/</span>
            </span>
          ))}
        </div>
      </div>

      {/* Featured Products */}
      <section className="border-b border-line py-14 md:py-20">
        <div className="mx-auto max-w-[1200px] px-5 md:px-12">
          <Reveal>
            <SectionHeading
              number="01"
              eyebrow="Colección"
              title="Nuevos"
              titleItalic="Lanzamientos"
              subtitle="Descubre nuestra colección especial 4:20 y más productos exclusivos"
            />
          </Reveal>

          <ProductGrid products={featuredProducts} />

          <Reveal>
            <div className="mt-10">
              <Link href="/catalog" className={buttonClass('primary', 'lg')}>
                <span>Ver Todo el Catálogo</span>
                <ArrowRightIcon size={16} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Mission Section */}
      <section id="mission" className="border-b border-line py-14 md:py-20">
        <div className="mx-auto max-w-[1200px] px-5 md:px-12">
          <Reveal>
            <SectionHeading number="02" eyebrow="Misión" title="Nuestra" titleItalic="Misión" />
          </Reveal>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
            <Reveal>
              <div className="space-y-5 text-[17px] leading-[1.7] text-muted">
                <p>
                  Nuestra misión es cultivar, impulsar y potenciar el ecosistema web3 del pacífico colombiano construido sobre ethereum.
                </p>
                <p>
                  Nuestra estrategia se basa en alianzas estratégicas con universidades, empresas y gobierno para co-crear actividades que permitan
                </p>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 gap-px border border-line bg-line">
              {PILLARS.map((p, i) => (
                <Reveal key={p.title} delay={i * 80}>
                  <div className="flex items-start gap-5 bg-white p-6">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-line bg-surface text-ink">
                      <p.icon size={20} />
                    </div>
                    <div>
                      <div className="mb-1 font-mono text-[12px] uppercase tracking-[0.25em] text-label">
                        <span className="text-ink">0{i + 1}</span> — {p.title}
                      </div>
                      <p className="text-[16px] leading-[1.6] text-ink">{p.text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-ink px-5 py-16 text-white md:px-12 md:py-24">
        <div className="mx-auto max-w-[1200px] px-5 md:px-12">
          <Reveal>
            <h2 className="max-w-[820px] font-display text-[clamp(34px,5vw,64px)] font-medium leading-[1.04] tracking-[-0.04em] text-white">
              Únete a la Familia <em>ETH Cali</em>
            </h2>
            <p className="mt-5 max-w-[620px] text-[17px] leading-[1.7] text-[#c8c8c8]">
              Sé parte del ecosistema web3 más vibrante del Pacífico Colombiano
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/catalog" className={buttonClass('inverse', 'lg')}>
                <span>Comprar Ahora</span>
                <ArrowRightIcon size={16} />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 border border-white px-8 py-4 text-[16px] font-medium text-white no-underline transition-colors duration-200 hover:bg-white hover:text-ink"
              >
                <span>Contactar</span>
                <GlobeIcon size={16} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
