"use client"
import React from 'react'

const WHATSAPP_URL =
  'https://wa.me/918956329706?text=Hi%20Dr.%20Shantanu%2C%20I%20want%20to%20book%20a%20physiotherapy%20appointment%20(8956329706)'

const Hero = () => {
  return (
    <section
      id="home"
      className="relative w-full min-h-[640px] h-screen overflow-hidden flex items-end md:items-center bg-background"
    >
      {/* Full-bleed scene */}
      <div className="absolute inset-0 w-full h-full z-0">
        <picture>
          <source media="(max-width: 767px)" srcSet="/hero-m.webp" />
          <source media="(min-width: 768px)" srcSet="/hero.webp" />
          <img
            src="/hero.webp"
            alt="Physiotherapy assessment and treatment session"
            className="w-full h-full object-cover object-top md:object-center"
          />
        </picture>
      </div>

      {/* Mobile bottom-up scrim */}
      <div
        className="absolute inset-0 z-10 pointer-events-none md:hidden"
        style={{
          background:
            'linear-gradient(to top, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.85) 28%, rgba(255,255,255,0.35) 45%, transparent 58%)',
        }}
      />

      {/* Desktop left-side scrim */}
      <div
        className="absolute inset-0 z-10 pointer-events-none hidden md:block"
        style={{
          background:
            'linear-gradient(90deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.75) 35%, rgba(255,255,255,0.25) 55%, transparent 68%)',
        }}
      />

      {/* Content — bottom-aligned on mobile, vertically centered on desktop */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-6 pb-10 pt-24 md:py-0 md:px-12 lg:px-16 xl:px-20">
        <div className="max-w-lg">
          <div className="inline-flex items-center gap-2.5 text-secondary text-xs tracking-[0.01em] mb-3 md:mb-4 leading-snug">
            <span className="w-5 md:w-6 h-px bg-muted shrink-0" />
            <span>Dr. Shantanu Waidande (PT) · B.P.Th, Msc Sport Medicine (UK)</span>
          </div>

          <h1 className="m-0 text-[2.25rem] sm:text-5xl md:text-6xl font-serif font-normal text-foreground leading-[1.06] tracking-[-0.025em]">
            Physiotherapy at your doorstep
          </h1>

          <p className="mt-3 md:mt-5 text-secondary text-sm sm:text-base md:text-lg leading-relaxed max-w-md">
            One-on-one musculoskeletal physiotherapy and sports rehabilitation in the comfort of your home. No travel, no waiting room.
          </p>

          <div className="mt-6 md:mt-8">
            <a
              id="hero-whatsapp-cta"
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 h-12 px-6 rounded-lg bg-primary hover:bg-primary-hover text-white text-sm font-medium no-underline transition-colors duration-150"
            >
              <img src="/Digital_Glyph_Green_RGB_2026.svg" alt="" className="w-4 h-4 shrink-0" />
              Book on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
