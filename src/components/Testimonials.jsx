"use client"
import React, { useRef, useState } from 'react'
import { Volume2, VolumeX, Play } from 'lucide-react'

const testimonials = [
  {
    id: 1,
    name: 'Rahul Sharma',
    recovery: 'Lower back pain recovery',
    videoUrl: '/testimonials-1.mp4',
    quote:
      'I was struggling with lower back pain due to long office hours. After a few weeks of treatment and guided exercises, I was able to work comfortably again without constant pain.',
  },
  {
    id: 2,
    name: 'Arjun Patel',
    recovery: 'Sports injury rehabilitation',
    videoUrl: '/testimonials-2.mp4',
    quote:
      'After injuring my ankle during football, I thought recovery would take months. The personalized rehabilitation plan helped me regain strength and confidence, and now I am back on the field.',
  },
  {
    id: 3,
    name: 'Meera Desai',
    recovery: 'Knee pain & mobility improvement',
    videoUrl: '/testimonials-3.mp4',
    quote:
      'Years of knee pain made daily activities difficult. With regular physiotherapy sessions and guided exercises, my mobility improved significantly and I can now enjoy my daily walks again.',
  },
]

const VideoCard = ({ testimonial }) => {
  const videoRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(true)

  const togglePlay = () => {
    if (!videoRef.current) return
    if (isPlaying) {
      videoRef.current.pause()
      setIsPlaying(false)
    } else {
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {})
    }
  }

  const toggleMute = (e) => {
    e.stopPropagation()
    if (!videoRef.current) return
    videoRef.current.muted = !videoRef.current.muted
    setIsMuted(videoRef.current.muted)
  }

  const handleMouseEnter = () => {
    if (videoRef.current && !isPlaying) {
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {})
    }
  }

  const handleMouseLeave = () => {
    if (videoRef.current && isPlaying) {
      videoRef.current.pause()
      setIsPlaying(false)
    }
  }

  return (
    <div
      className="relative w-full max-w-[320px] mx-auto aspect-[9/16] rounded-xl overflow-hidden bg-foreground border border-border cursor-pointer select-none"
      onClick={togglePlay}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <video
        ref={videoRef}
        src={testimonial.videoUrl}
        loop
        muted={isMuted}
        playsInline
        className="w-full h-full object-cover"
      />

      {/* Bottom scrim for legible white text */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 z-10 pointer-events-none"
        style={{
          background:
            'linear-gradient(to top, rgba(18,16,13,0.88) 0%, rgba(18,16,13,0.48) 55%, rgba(18,16,13,0) 100%)',
        }}
      />

      {/* Mute toggle */}
      <button
        onClick={toggleMute}
        className="absolute top-4 right-4 z-20 w-9 h-9 rounded-lg bg-surface/90 border border-border text-foreground flex items-center justify-center transition-colors duration-150 hover:bg-surface"
        aria-label={isMuted ? 'Unmute video' : 'Mute video'}
      >
        {isMuted ? (
          <VolumeX className="w-4 h-4 text-foreground" strokeWidth={1.5} />
        ) : (
          <Volume2 className="w-4 h-4 text-primary" strokeWidth={1.5} />
        )}
      </button>

      {/* Play indicator */}
      <div
        className={`absolute inset-0 flex items-center justify-center z-20 pointer-events-none transition-opacity duration-200 ${
          isPlaying ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="w-12 h-12 rounded-full bg-surface/95 text-foreground flex items-center justify-center border border-border">
          <Play className="w-5 h-5 translate-x-0.5 fill-current" strokeWidth={1.5} />
        </div>
      </div>

      {/* Patient info overlay */}
      <div className="absolute bottom-0 inset-x-0 z-20 p-5 text-white flex flex-col gap-2">
        <div>
          <h3 className="text-base font-medium text-white m-0 leading-snug">
            {testimonial.name}
          </h3>
          <p className="text-xs text-white/75 mt-0.5 m-0">{testimonial.recovery}</p>
        </div>

        <p className="text-white/85 text-xs leading-relaxed m-0 line-clamp-3">
          &ldquo;{testimonial.quote}&rdquo;
        </p>
      </div>
    </div>
  )
}

const Testimonials = () => {
  const sliderRef = useRef(null)
  const [isDown, setIsDown] = useState(false)
  const [startX, setStartX] = useState(0)
  const [scrollLeft, setScrollLeft] = useState(0)

  const handleMouseDown = (e) => {
    setIsDown(true)
    setStartX(e.pageX - sliderRef.current.offsetLeft)
    setScrollLeft(sliderRef.current.scrollLeft)
  }
  const handleMouseLeaveSlider = () => setIsDown(false)
  const handleMouseUp = () => setIsDown(false)
  const handleMouseMove = (e) => {
    if (!isDown) return
    e.preventDefault()
    const x = e.pageX - sliderRef.current.offsetLeft
    const walk = (x - startX) * 2
    if (sliderRef.current) {
      sliderRef.current.scrollLeft = scrollLeft - walk
    }
  }

  return (
    <section id="testimonials" className="bg-background overflow-hidden py-20 md:py-24 px-6 border-t border-border">
      <div className="max-w-6xl mx-auto">

        <div className="text-center mb-12">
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

        <div
          ref={sliderRef}
          className={`flex overflow-x-auto snap-x snap-mandatory gap-6 pb-4 px-4 md:px-0 md:justify-center [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            isDown ? 'cursor-grabbing snap-none' : 'cursor-grab'
          }`}
          style={{ scrollBehavior: isDown ? 'auto' : 'smooth' }}
          onMouseDown={handleMouseDown}
          onMouseLeave={handleMouseLeaveSlider}
          onMouseUp={handleMouseUp}
          onMouseMove={handleMouseMove}
        >
          {testimonials.map((t) => (
            <div key={t.id} className="snap-center shrink-0 w-[80vw] max-w-[320px]">
              <VideoCard testimonial={t} />
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}

export default Testimonials
