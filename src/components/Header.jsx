"use client"
import React from 'react'

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Stories', href: '#testimonials' },
  { label: 'Contact', href: '#contact' },
]

const Header = () => {
  return (
    <header className="fixed top-5 left-1/2 -translate-x-1/2 z-50">
      <nav className="flex items-center gap-1 px-2 py-1.5 rounded-full bg-white/70 backdrop-blur-md border border-white/30 shadow-sm">
        {navLinks.map((link) => (
          <a
            key={link.label}
            href={link.href}
            className="px-4 py-2 rounded-full text-sm font-medium text-foreground/80 hover:text-foreground hover:bg-white/60 no-underline whitespace-nowrap transition-colors duration-150"
          >
            {link.label}
          </a>
        ))}
      </nav>
    </header>
  )
}

export default Header
