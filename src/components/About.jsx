"use client"
import React from 'react'
import { GraduationCap, Award, ClipboardCheck, Home } from 'lucide-react'

const qualifications = [
  {
    icon: GraduationCap,
    title: 'B.P.Th – Bachelor of Physiotherapy',
    sub: 'Rajiv Gandhi University of Health Sciences',
  },
  {
    icon: Award,
    title: 'Msc Sport Medicine (UK)',
    sub: 'Specialisation in Sports Medicine & Rehabilitation',
  },
  {
    icon: ClipboardCheck,
    title: 'Certified Manual Therapist',
    sub: 'IAPT Registered Practitioner',
  },
  {
    icon: Home,
    title: 'Home Visit Specialist',
    sub: 'Serving patients across Mumbai western suburbs',
  },
]

const About = () => {
  return (
    <section id="about" className="bg-background py-20 md:py-24 px-6 border-t border-border">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">

        {/* Left: Bio & Credentials */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="inline-flex items-center gap-3 text-muted text-xs tracking-[0.01em]">
            <span className="w-6 h-px bg-primary" />
            <span>About the therapist</span>
          </div>

          <div>
            <h2 className="text-3xl md:text-5xl font-serif font-normal text-foreground leading-[1.1] tracking-[-0.02em] m-0">
              Dr. Shantanu Waidande (PT)
            </h2>
            <p className="text-primary font-medium mt-2 text-base m-0">
              B.P.Th, Msc Sport Medicine (UK)
            </p>
          </div>

          <p className="text-secondary leading-relaxed text-base max-w-xl m-0">
            Specialising in musculoskeletal rehabilitation, sports injuries, and post-surgical recovery delivered directly to your home. Every session combines hands-on manual therapy with a structured exercise plan tailored to your daily routine.
          </p>

          <div className="w-full h-px bg-border my-2" />

          {/* Qualifications */}
          <div className="flex flex-col gap-4">
            <h3 className="text-muted text-xs font-medium m-0">
              Qualifications &amp; certifications
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {qualifications.map((q) => {
                const Icon = q.icon
                return (
                  <div
                    key={q.title}
                    className="flex items-start gap-3 p-4 rounded-xl bg-surface border border-border"
                  >
                    <div className="w-8 h-8 rounded-lg bg-raised flex items-center justify-center shrink-0 text-secondary">
                      <Icon className="w-4 h-4" strokeWidth={1.5} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-foreground font-medium text-sm leading-snug m-0">{q.title}</p>
                      <p className="text-muted text-xs mt-1 leading-snug m-0">{q.sub}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="pt-2">
            <a
              href="https://wa.me/918956329706?text=Hi%20Dr.%20Shantanu%2C%20I%20want%20to%20book%20a%20physiotherapy%20session%20(8956329706)"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 h-11 px-6 rounded-lg font-medium text-sm text-white no-underline bg-primary hover:bg-primary-hover transition-colors duration-150"
            >
              <img src="/Digital_Glyph_Green_RGB_2026.svg" alt="" className="w-4 h-4 shrink-0" />
              Book a session
            </a>
          </div>
        </div>

        {/* Right: Portrait */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div className="w-full max-w-[400px] rounded-xl overflow-hidden border border-border bg-surface">
            <img
              src="/profile.webp"
              alt="Dr. Shantanu Waidande (PT) – B.P.Th, Msc Sport Medicine (UK)"
              className="w-full h-full object-cover object-center block"
              style={{ aspectRatio: '4/5' }}
            />
          </div>
        </div>

      </div>
    </section>
  )
}

export default About
