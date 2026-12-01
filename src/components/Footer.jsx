"use client"
import React from 'react'
import { MapPin, Phone, Mail } from 'lucide-react'

const Footer = () => {
  return (
    <footer id="contact" className="bg-surface text-foreground border-t border-border pt-16">
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12 mb-12">

        {/* Brand & Description */}
        <div className="md:col-span-2">
          <h3 className="text-xl font-medium text-foreground tracking-tight m-0">
            Dr. Shantanu Waidande (PT)
          </h3>
          <p className="text-primary text-sm font-medium mt-1 mb-3">
            B.P.Th, Msc Sport Medicine (UK)
          </p>
          <p className="text-secondary text-sm leading-relaxed max-w-sm m-0">
            At-home physiotherapy and sports rehabilitation focused on recovery, mobility, and long-term pain relief.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-foreground font-medium text-sm mb-4 m-0">Quick links</h4>
          <ul className="list-none m-0 p-0 flex flex-col gap-2.5">
            {[
              { label: 'Home', href: '#home' },
              { label: 'About', href: '#about' },
              { label: 'Stories', href: '#testimonials' },
              { label: 'Feedback', href: '/feedback' },
            ].map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="text-secondary hover:text-primary text-sm no-underline transition-colors duration-150"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h4 className="text-foreground font-medium text-sm mb-4 m-0">Contact</h4>
          <ul className="list-none m-0 p-0 flex flex-col gap-3 text-sm text-secondary">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-muted shrink-0 mt-0.5" strokeWidth={1.5} />
              <span>Pune, Maharashtra<br /> Serving entire pune and PCMC area </span> 
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-muted shrink-0" strokeWidth={1.5} />
              <a
                href="tel:+918956329706"
                className="text-secondary hover:text-primary no-underline transition-colors duration-150 tabular-nums"
              >
                +91 89563 29706
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-muted shrink-0" strokeWidth={1.5} />
              <span>shantanuswaidande12@gmail.com</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-border">
        <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-muted text-xs m-0 text-center sm:text-left">
            © {new Date().getFullYear()} Dr. Shantanu Waidande (PT). All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-xs text-muted">
            <a href="#home" className="text-muted hover:text-foreground no-underline transition-colors duration-150">
              Back to top
            </a>
          </div>
        </div>
      </div>

      {/* Bottom WhatsApp Strip */}
      <a
        href="https://wa.me/918956329706?text=Hi%20Dr.%20Shantanu%2C%20I%20want%20to%20book%20a%20home%20visit%20(8956329706)"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2.5 w-full bg-primary hover:bg-primary-hover transition-colors duration-150 text-white text-center py-4 px-6 font-medium text-sm md:text-base no-underline"
      >
        <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0 p-1">
          <img src="/Digital_Glyph_Green_RGB_2026.svg" alt="" className="w-full h-full" />
        </span>
        Book a home visit — WhatsApp +91 89563 29706
      </a>
    </footer>
  )
}

export default Footer
