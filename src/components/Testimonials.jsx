"use client"
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { collection, getDocs, orderBy, query } from 'firebase/firestore'
import { db, isFirebaseConfigured } from '@/lib/firebase'
import { Quote } from 'lucide-react'

const fallbackTestimonials = [
  {
    id: 'f1',
    name: 'Rahul Sharma',
    testimonial:
      'I was struggling with lower back pain due to long office hours. After a few weeks of treatment and guided exercises, I was able to work comfortably again without constant pain.',
  },
  {
    id: 'f2',
    name: 'Arjun Patel',
    testimonial:
      'After injuring my ankle during football, I thought recovery would take months. The personalized rehabilitation plan helped me regain strength and confidence, and now I am back on the field.',
  },
  {
    id: 'f3',
    name: 'Meera Desai',
    testimonial:
      'Years of knee pain made daily activities difficult. With regular physiotherapy sessions and guided exercises, my mobility improved significantly and I can now enjoy my daily walks again.',
  },
  {
    id: 'f4',
    name: 'Sneha Kulkarni',
    testimonial:
      'Having physiotherapy at home saved me from travelling with a stiff neck. Dr. Shantanu explained every exercise clearly and checked my posture daily.',
  },
  {
    id: 'f5',
    name: 'Vikram Joshi',
    testimonial:
      'Post-ACL surgery rehab felt overwhelming, but structured home sessions got me walking without support much earlier than expected.',
  },
  {
    id: 'f6',
    name: 'Priya Nair',
    testimonial:
      'My mother’s frozen shoulder improved noticeably within three weeks. Very patient, punctual, and thorough care.',
  },
]

const TestimonialCard = ({ item }) => (
  <div className="w-[300px] sm:w-[340px] shrink-0 bg-surface border border-border rounded-xl p-5 flex flex-col justify-between gap-4">
    <div className="space-y-3">
      <Quote className="w-4 h-4 text-primary/70" strokeWidth={1.5} />
      <p className="text-secondary text-sm leading-relaxed m-0 line-clamp-4">
        &ldquo;{item.testimonial}&rdquo;
      </p>
    </div>
    <div className="pt-3 border-t border-border flex items-center justify-between gap-2">
      <span className="text-sm font-medium text-foreground truncate">{item.name}</span>
    </div>
  </div>
)

const MarqueeRow = ({ items, direction = 'left' }) => {
  const repeated = [...items, ...items]
  return (
    <div className="marquee-group relative overflow-hidden">
      <div
        className={`flex gap-4 w-max ${
          direction === 'left' ? 'animate-marquee-left' : 'animate-marquee-right'
        }`}
      >
        {repeated.map((item, idx) => (
          <TestimonialCard key={`${item.id}-${idx}`} item={item} />
        ))}
      </div>
    </div>
  )
}

const Testimonials = () => {
  const [items, setItems] = useState(fallbackTestimonials)

  useEffect(() => {
    if (!isFirebaseConfigured) return

    let active = true
    const loadFeedbacks = async () => {
      try {
        const q = query(collection(db, 'feedbacks'), orderBy('createdAt', 'desc'))
        const snap = await getDocs(q)
        const fetched = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((d) => d.name && d.testimonial)

        if (active && fetched.length > 0) {
          // Ensure enough cards for smooth 2-row marquee looping
          const combined = fetched.length >= 6 ? fetched : [...fetched, ...fallbackTestimonials.slice(0, 6 - fetched.length)]
          setItems(combined)
        }
      } catch (err) {
        console.warn('Could not load feedbacks from Firestore, using fallback:', err?.message)
      }
    }

    loadFeedbacks()
    return () => {
      active = false
    }
  }, [])

  const mid = Math.ceil(items.length / 2)
  const rowOne = items.slice(0, mid)
  const rowTwo = items.slice(mid).length > 0 ? items.slice(mid) : items

  return (
    <section id="testimonials" className="bg-background overflow-hidden py-20 md:py-24 border-t border-border">
      <div className="max-w-6xl mx-auto px-6 text-center mb-12">
        <div className="inline-flex items-center gap-3 text-muted text-xs tracking-[0.01em] mb-3">
          <span className="w-6 h-px bg-primary" />
          <span>Patient experience</span>
          <span className="w-6 h-px bg-primary" />
        </div>
        <h2 className="text-3xl md:text-5xl font-serif font-normal text-foreground tracking-[-0.02em] m-0">
          Success stories
        </h2>
        <p className="text-secondary mt-3 text-base max-w-md mx-auto">
          Patients sharing their experiences with at-home physiotherapy and rehabilitation.
        </p>
      </div>

      {/* Two moving marquee rows with subtle edge fade */}
      <div className="relative space-y-4">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-24 bg-gradient-to-r from-background to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-24 bg-gradient-to-l from-background to-transparent z-10" />

        <MarqueeRow items={rowOne} direction="left" />
        <MarqueeRow items={rowTwo} direction="right" />
      </div>

      <div className="text-center mt-10 px-6">
        <Link
          href="/feedback"
          className="inline-flex items-center h-9 px-4 rounded-lg bg-surface hover:bg-raised border border-border text-xs font-medium text-secondary hover:text-foreground no-underline transition-colors duration-150"
        >
          Share your feedback
        </Link>
      </div>
    </section>
  )
}

export default Testimonials
