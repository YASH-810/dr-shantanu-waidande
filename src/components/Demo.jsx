import React from 'react'
import { CheckCircle, ArrowRight } from 'lucide-react'

const AboutDoctor = () => {
  return (
    <section className="py-20 md:py-24 bg-background">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row items-center gap-12 bg-surface p-8 sm:p-12 rounded-xl border border-border">

          {/* LEFT COLUMN: Photo */}
          <div className="w-full lg:w-1/3 flex justify-center">
            <div className="relative w-56 h-56 sm:w-64 sm:h-64 overflow-hidden rounded-full border border-border">
              <img
                src="https://via.placeholder.com/300x300?text=Dr.+Photo"
                alt="Profile picture of Dr. Shantanu Waidande (PT)"
                className="object-cover w-full h-full"
              />
            </div>
          </div>

          {/* RIGHT COLUMN: Content */}
          <div className="w-full lg:w-2/3">

            <div className="inline-flex items-center gap-3 text-muted text-xs tracking-[0.01em] mb-3">
              <span className="w-6 h-px bg-primary" />
              Meet the therapist
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-normal text-foreground tracking-[-0.02em] m-0 leading-tight">
              Committed to holistic patient care
            </h2>
            <p className="text-primary font-medium text-base mt-2 mb-6 m-0">
              B.P.Th, Msc Sport Medicine (UK)
            </p>

            {/* Bio */}
            <div className="space-y-4 text-secondary text-base leading-relaxed">
              <p className="m-0">
                Dr. Shantanu Waidande (PT) is a board-certified specialist dedicated to improving patient outcomes through compassionate and evidence-based physiotherapy rehabilitation and sports medicine. The practice focuses on preventative care, ensuring patients receive not just treatment, but comprehensive health education.
              </p>
              <p className="border-l-2 border-primary pl-4 italic text-secondary m-0">
                &ldquo;My goal is to build a partnership with every patient, empowering them with knowledge so they feel confident in managing their long-term health.&rdquo;
              </p>
              <p className="m-0">
                With advanced training in Sports Medicine &amp; Musculoskeletal Rehabilitation and a passion for clinical innovation, Dr. Shantanu Waidande (PT) believes that true healing starts with understanding the root cause of injury and pain.
              </p>
            </div>

            {/* Expertise */}
            <div className="mt-8">
              <h3 className="text-foreground font-medium text-sm mb-4 m-0">
                Areas of expertise
              </h3>
              <ul role="list" className="space-y-2.5 text-sm text-foreground list-none m-0 p-0">
                {[
                  'Comprehensive preventative care',
                  'Sports medicine & musculoskeletal rehabilitation',
                  'Patient education & counseling',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" strokeWidth={1.5} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA */}
            <div className="mt-8">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 h-11 px-6 rounded-lg bg-primary hover:bg-primary-hover text-white text-sm font-medium no-underline transition-colors duration-150"
              >
                Book a consultation
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </a>
            </div>

          </div>
        </div>
      </div>
    </section>
  )
}

export default AboutDoctor
