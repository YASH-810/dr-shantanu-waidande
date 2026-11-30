import React from 'react'
import { ArrowDown } from 'lucide-react'

const steps = [
  { number: '1', title: 'WhatsApp us', desc: 'Message +91 89563 29706 with your condition and preferred time' },
  { number: '2', title: 'We confirm', desc: 'Slot confirmed within 30 minutes' },
  { number: '3', title: 'We arrive', desc: 'Therapist arrives with all equipment' },
  { number: '4', title: 'You recover', desc: 'Treatment + follow-up plan given' },
]

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="bg-background py-20 md:py-24 px-6 border-t border-border">
      <div className="relative max-w-5xl mx-auto">

        {/* Section header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-3 text-muted text-xs tracking-[0.01em] mb-3">
            <span className="w-6 h-px bg-primary" />
            Simple process
            <span className="w-6 h-px bg-primary" />
          </div>
          <h2 className="text-3xl md:text-5xl font-serif font-normal text-foreground tracking-[-0.02em] m-0">
            How it works
          </h2>
          <p className="text-secondary mt-3 text-base max-w-md mx-auto">
            Book professional physiotherapy at home in 4 simple steps — no app, no hassle.
          </p>
        </div>

        {/* Steps */}
        <div className="relative grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-4">
          {steps.map((step, i) => (
            <div key={step.number} className="flex flex-col items-center text-center gap-4">

              {/* Number circle */}
              <div className="relative w-24 h-24 rounded-full bg-primary/8 border border-primary/15 flex items-center justify-center">
                <span className="text-3xl font-serif font-normal text-primary leading-none">{step.number}</span>
              </div>

              {/* Arrow for mobile */}
              {i < steps.length - 1 && (
                <div className="md:hidden text-muted flex justify-center">
                  <ArrowDown className="w-4 h-4" strokeWidth={1.5} />
                </div>
              )}

              {/* Text */}
              <div>
                <h3 className="text-foreground font-medium text-base m-0 leading-tight">{step.title}</h3>
                <p className="text-secondary text-sm mt-1.5 m-0 leading-snug max-w-[180px] mx-auto">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="flex flex-col items-center gap-4 mt-16">
          <p className="text-muted text-sm">Ready to start? It only takes 2 minutes.</p>
          <a
            href="https://wa.me/918956329706?text=Hi%20Dr.%20Shantanu%2C%20I%20want%20to%20book%20a%20physiotherapy%20appointment%20(8956329706)"
            target="_blank"
            rel="noopener noreferrer"
            id="hiw-whatsapp-cta"
            className="inline-flex items-center gap-2.5 h-12 px-6 rounded-lg font-medium text-sm text-white no-underline bg-primary hover:bg-primary-hover transition-colors duration-150"
          >
            <img src="/Digital_Glyph_Green_RGB_2026.svg" alt="" className="w-4 h-4 shrink-0" />
            Book on WhatsApp (+91 89563 29706)
          </a>
        </div>

      </div>
    </section>
  )
}

export default HowItWorks
