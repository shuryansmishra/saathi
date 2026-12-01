---
name: saathi-frontend
description: Design and build the Saathi frontend — warm paper palette, Radix + Tailwind, Excalidraw canvas, audio-reactive voice orb, Noto Sans per script, reduced motion, no generic AI look. Use when creating or modifying any frontend component.
---

# Saathi Frontend Design System

## Visual Identity — NOT Generic AI
- **Palette**: Light bg #FFF8F0, cream #F5E6D3, terracotta accent #C4704B, sage #7BA085, ink #3D3229. Dark bg #1A1612
- **Typography**: Noto Sans (Devanagari, Gujarati, Tamil, Telugu, Gurmukhi) at 18px+ body, 1.6 line height
- **Motion**: Framer Motion, duration 0.6s, ease [0.25, 0.1, 0.25, 1]. Respect prefers-reduced-motion
- **Voice Orb**: Single large circle, audio-reactive (scale with amplitude), breathe when idle, pulse on speech
- **Diagrams**: Excalidraw with hand-drawn style. No polished vector graphics
- **One action per screen**: Home → Call → Gaps → Sprint

## Stack
- Next.js 15 App Router + PWA (next-pwa)
- Tailwind CSS 4 with custom warm theme
- Radix UI / shadcn/ui (custom themed)
- Framer Motion for animations
- Excalidraw for canvas
- KaTeX for math
- @livekit/components-react for WebRTC
- next-auth for Google OAuth

## Psychology Techniques
1. **Tiny first steps**: Home shows ONE button "Let's study"
2. **Body doubling**: Voice orb stays visible during sprint
3. **No guilt streaks**: "Welcome back" not "You missed 3 days"
4. **Growth mindset**: "You're getting closer" not "Wrong"
5. **Student choice**: "What do you want to learn?"
6. **Dual coding**: Diagram + voice simultaneously
7. **Sensory control**: Speed slider, caption toggle, reduced motion, theme

## Screens
- Home: warm greeting, one button, recent gaps
- Call: large voice orb, live captions, Excalidraw canvas
- Gaps: knowledge gap cards with spaced repetition schedule
- Sprint: 25-minute timer with check-ins, breathing orb
- Settings: language, speed, captions, dyslexia font, delete data

## Rules
- Never show scores during a voice call
- Never show streak counts or guilt language
- Always show captions option
- Always support light/dark modes
- Font sizes minimum 18px body
