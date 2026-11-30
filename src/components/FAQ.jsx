"use client"
import React, { useState } from 'react'
import { ChevronDown } from 'lucide-react'

const faqData = [
  {
    question: 'How many sessions will I need?',
    answer:
      'It depends on your condition. Most patients see improvement in 4–6 sessions. We provide a clear treatment plan after the first assessment.',
  },
  {
    question: 'What equipment do you bring?',
    answer:
      "We carry all necessary equipment — TENS machine, ultrasound therapy, exercise bands, and more. You don't need to arrange anything.",
  },
  {
    question: 'What are your fees?',
    answer:
      'Starting from ₹800 per session, with package rates available. Message us on WhatsApp for exact pricing based on your condition and location.',
  },
  {
    question: 'Do you provide receipts for insurance?',
    answer:
      'Yes, we provide proper receipts for all sessions that can be used for insurance reimbursement.',
  },
]

const FAQItem = ({ item, isOpen, onClick }) => {
  return (
    <div className="border border-border bg-surface rounded-xl overflow-hidden">
      <button
        onClick={onClick}
        className="w-full flex items-center justify-between gap-4 text-left p-5 md:p-6 font-medium text-base md:text-lg text-foreground hover:text-primary transition-colors duration-150 cursor-pointer focus:outline-none"
        aria-expanded={isOpen}
      >
        <span>{item.question}</span>
        <span
          className={`w-8 h-8 rounded-lg bg-raised flex items-center justify-center shrink-0 text-secondary transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isOpen ? 'rotate-180 text-primary' : ''
          }`}
        >
          <ChevronDown className="w-4 h-4" strokeWidth={1.5} />
        </span>
      </button>

      {isOpen && (
        <div className="border-t border-border px-5 md:px-6 py-4 md:py-5">
          <p className="text-secondary leading-relaxed text-sm md:text-base m-0">
            {item.answer}
          </p>
        </div>
      )}
    </div>
  )
}

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0)

  const handleToggle = (index) => {
    setOpenIndex(openIndex === index ? -1 : index)
  }

  return (
    <section id="faq" className="bg-background py-20 md:py-24 px-6 border-t border-border">
      <div className="max-w-3xl mx-auto">

        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 text-muted text-xs tracking-[0.01em] mb-3">
            <span className="w-6 h-px bg-primary" />
            <span>Common inquiries</span>
            <span className="w-6 h-px bg-primary" />
          </div>
          <h2 className="text-3xl md:text-5xl font-serif font-normal text-foreground tracking-[-0.02em] m-0">
            Frequently asked questions
          </h2>
          <p className="text-secondary mt-3 text-base">
            Everything you need to know about at-home physiotherapy sessions.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {faqData.map((item, index) => (
            <FAQItem
              key={item.question}
              item={item}
              isOpen={openIndex === index}
              onClick={() => handleToggle(index)}
            />
          ))}
        </div>

      </div>
    </section>
  )
}

export default FAQ
