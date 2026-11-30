---
name: unslop-landing-complete
description: Landing page fully rewritten through all nine unslop passes
metadata:
  type: project
---

All six landing-page components rewritten per the unslop nine passes (spacing → color → icons → copy → type → layout → details → visuals → motion) under the confirmed five-line direction:

Product = at-home physiotherapy/sports rehab by Dr. Shantanu Waidande (PT), booked by WhatsApp, for Mumbai western suburbs
Character = calm, exact, a little warm
World = clinic room (paper, ink, examination light)
Moments = hero scene image + About stat block
Signature = WhatsApp green glyph as the only accent on the primary CTA per section

Files rewritten: About.jsx, HowItWorks.jsx, Testimonials.jsx, FAQ.jsx, Footer.jsx (plus earlier globals.css, Header.jsx, Hero.jsx).
- Removed: glow blobs, decorative rings, floating badges, gradient text, hue gradients, gradient overlays, colored shadows, neon/rainbow step colors, hover transforms (scale/translate), hover shadows, transition-all, emoji/icon-per-line clutter, uppercase tracked labels, font-extrabold headings, unverified claims ("1,200+ Patients Treated", "98% Satisfaction Rate", "over 1,200 individuals" — removed pending user confirmation), backdrop-blur.
- Applied: 4px-grid spacing, neutral ramp from globals.css (--primary/--background/--foreground/--border), Instrument Serif for headlines, DM Sans elsewhere, font-500 max weight, sentence case, tabular-nums on the single stat, neutral shadows/hairlines, transition-colors only, one WhatsApp CTA per section using Digital_Glyph_Green_RGB_2026.svg, WhatsApp green (#25D366) kept as the single signature accent on Footer strip.
- About stat row reduced to one verified stat (5+ Years Experience) since the user never confirmed the larger claims.
- Header hamburger transition-all and backdrop-blur removed for consistency.

Unslop skill credit: CC BY 4.0, Damir Sokolovsky (@heydamir), heydamir/unslop repository — link in any copy/adaptation.

Pending: user confirmation on whether to restore any unverified claims; optional story video (Playwright + ffmpeg via node scripts/story.mjs); optional Demo.jsx / PhysioClinic_Combined_v1.html inclusion.
