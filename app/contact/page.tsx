'use client';

import { useState } from 'react';
import { MailIcon, LocationIcon, DeviceMobileIcon, PaperAirplaneIcon } from '@primer/octicons-react';
import { InstagramLogo, XTwitterLogo, DiscordLogo, TelegramLogo } from '@/components/ui/BrandIcons';
import { PageHeader } from '@/components/ui';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Aquí implementarías el envío del formulario
    console.log('Form submitted:', formData);
    alert('¡Mensaje enviado! Te contactaremos pronto.');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen bg-white">
      <PageHeader
        eyebrow="ETH Cali Merch"
        title="Hablemos,"
        titleItalic="escríbenos."
        subtitle="¿Tienes preguntas sobre nuestros productos o quieres saber más sobre ETH Cali? Estamos aquí para ayudarte."
      />

      <div className="mx-auto max-w-[1200px] px-5 py-12 md:px-12 md:py-20">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 lg:gap-12">
          {/* Contact Form */}
          <div className="card">
            <h2 className="text-2xl lg:text-3xl font-heading text-ink mb-6">
              ENVÍANOS UN MENSAJE
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-ink mb-2 font-body">
                    TU NOMBRE COMPLETO *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-white border border-line rounded text-ink placeholder-dim focus:ring-2 focus:ring-ink/20 focus:border-ink focus:outline-none font-body"
                    placeholder="Tu nombre completo"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-ink mb-2 font-body">
                    EMAIL *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-white border border-line rounded text-ink placeholder-dim focus:ring-2 focus:ring-ink/20 focus:border-ink focus:outline-none font-body"
                    placeholder="tu@email.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-ink mb-2 font-body">
                  ¿EN QUÉ PODEMOS AYUDARTE? *
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  required
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white border border-line rounded text-ink placeholder-dim focus:ring-2 focus:ring-ink/20 focus:border-ink focus:outline-none font-body"
                  placeholder="¿En qué podemos ayudarte?"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-ink mb-2 font-body">
                  CUÉNTANOS MÁS DETALLES... *
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={6}
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white border border-line rounded text-ink placeholder-dim focus:ring-2 focus:ring-ink/20 focus:border-ink focus:outline-none font-body resize-none"
                  placeholder="Cuéntanos más detalles..."
                />
              </div>

              <button
                type="submit"
                className="w-full btn-primary text-lg py-4 px-8 inline-flex items-center justify-center space-x-3"
              >
                <PaperAirplaneIcon size={16} />
                <span>ENVIAR MENSAJE</span>
              </button>
            </form>
          </div>

          {/* Contact Info */}
          <div className="space-y-6 lg:space-y-8">
            {/* Contact Details */}
            <div className="card">
              <h2 className="text-2xl lg:text-3xl font-heading text-ink mb-6">
                INFORMACIÓN DE CONTACTO
              </h2>

              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-surface flex items-center justify-center flex-shrink-0">
                    <MailIcon size={22} />
                  </div>
                  <div>
                    <h3 className="font-heading font-medium text-ink text-lg mb-1">EMAIL</h3>
                    <p className="text-muted font-body">info@ethcali.org</p>
                    <p className="text-muted font-body">merch@ethcali.org</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-surface flex items-center justify-center flex-shrink-0">
                    <LocationIcon size={22} />
                  </div>
                  <div>
                    <h3 className="font-heading font-medium text-ink text-lg mb-1">UBICACIÓN</h3>
                    <p className="text-muted font-body">
                      Zonamerica Colombia<br />
                      Calle 36#128-321, Auto. Cali - Jamundi #760030<br />
                      Zona Franca de Servicios Tecnológicos
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-surface flex items-center justify-center flex-shrink-0">
                    <DeviceMobileIcon size={22} />
                  </div>
                  <div>
                    <h3 className="font-heading font-medium text-ink text-lg mb-1">TELÉFONO</h3>
                    <p className="text-muted font-body">+57 (2) 123-4567</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Social Media */}
            <div className="card">
              <h2 className="text-2xl lg:text-3xl font-heading text-ink mb-6">
                SÍGUENOS
              </h2>

              <div className="grid grid-cols-2 gap-4">
                <a
                  href="https://instagram.com/ethcali"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-3 p-4 bg-white border border-line rounded hover:border-ink hover:bg-surface transition-all group"
                >
                  <div className="w-10 h-10 bg-surface flex items-center justify-center group-hover:bg-surface-2 transition-colors">
                    <InstagramLogo size={20} />
                  </div>
                  <div>
                    <span className="font-heading font-medium text-ink text-sm">IG</span>
                    <p className="text-muted font-body text-xs">Instagram</p>
                  </div>
                </a>

                <a
                  href="https://twitter.com/ethcali"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-3 p-4 bg-white border border-line rounded hover:border-ink hover:bg-surface transition-all group"
                >
                  <div className="w-10 h-10 bg-surface flex items-center justify-center group-hover:bg-surface-2 transition-colors">
                    <XTwitterLogo size={18} />
                  </div>
                  <div>
                    <span className="font-heading font-medium text-ink text-sm">TW</span>
                    <p className="text-muted font-body text-xs">Twitter</p>
                  </div>
                </a>

                <a
                  href="https://discord.gg/ethcali"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-3 p-4 bg-white border border-line rounded hover:border-ink hover:bg-surface transition-all group"
                >
                  <div className="w-10 h-10 bg-surface flex items-center justify-center group-hover:bg-surface-2 transition-colors">
                    <DiscordLogo size={20} />
                  </div>
                  <div>
                    <span className="font-heading font-medium text-ink text-sm">DC</span>
                    <p className="text-muted font-body text-xs">Discord</p>
                  </div>
                </a>

                <a
                  href="https://t.me/ethcali"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-3 p-4 bg-white border border-line rounded hover:border-ink hover:bg-surface transition-all group"
                >
                  <div className="w-10 h-10 bg-surface flex items-center justify-center group-hover:bg-surface-2 transition-colors">
                    <TelegramLogo size={20} />
                  </div>
                  <div>
                    <span className="font-heading font-medium text-ink text-sm">TG</span>
                    <p className="text-muted font-body text-xs">Telegram</p>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
