import { useEffect, useRef } from 'react'
import { scrollState, range } from '../lib/scroll'

const CAPTIONS = [
  {
    no: 'No. 01',
    title: 'Khola Exterior Boot · Tan 1.0',
    ref: 'kho.la/products/khola-exterior-boot-tan-1-0',
    fadeIn: [0.295, 0.33] as const,
    fadeOut: [0.365, 0.395] as const,
  },
  {
    no: 'No. 02',
    title: 'Adidas Gazelle Blue Grass + Khola',
    ref: 'kho.la/products/gazelle-blue-grass-kholab',
    fadeIn: [0.555, 0.59] as const,
    fadeOut: [0.625, 0.655] as const,
  },
  {
    no: 'No. 03',
    title: 'Nike Air Max 97 Olive Sequoia + Khola',
    ref: 'kho.la/products/airmax-97-olive-sequoia',
    fadeIn: [0.815, 0.85] as const,
    fadeOut: [0.87, 0.9] as const,
  },
]

/**
 * All HTML layers. Opacity is driven every frame from the same scroll
 * progress the 3D scene reads, so text and light always agree.
 */
export function Overlay() {
  const heroRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLDivElement>(null)
  const captionRefs = useRef<(HTMLDivElement | null)[]>([])
  const finaleRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let raf = 0
    const tick = () => {
      const p = scrollState.p

      if (heroRef.current) {
        const o = 1 - range(p, 0.04, 0.1)
        heroRef.current.style.opacity = String(o)
        heroRef.current.style.transform = `translateY(${-24 * range(p, 0.04, 0.1)}px)`
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = String(1 - range(p, 0.015, 0.05))
      }
      CAPTIONS.forEach((c, i) => {
        const el = captionRefs.current[i]
        if (!el) return
        const o = range(p, c.fadeIn[0], c.fadeIn[1]) * (1 - range(p, c.fadeOut[0], c.fadeOut[1]))
        el.style.opacity = String(o)
      })
      if (finaleRef.current) {
        const o = range(p, 0.93, 0.985)
        finaleRef.current.style.opacity = String(o)
        finaleRef.current.style.pointerEvents = o > 0.6 ? 'auto' : 'none'
      }
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none select-none">
      {/* Hero */}
      <div ref={heroRef} className="absolute inset-0 flex items-end justify-center px-6 pb-[16vh]">
        <h1
          className="font-display rise-in text-center"
          style={{ fontSize: 'clamp(2.4rem, 7vw, 5.6rem)', lineHeight: 1.1, letterSpacing: '0.01em' }}
        >
          One shell. Every shoe.
        </h1>
      </div>

      {/* Scroll indicator */}
      <div ref={hintRef} className="absolute bottom-10 left-1/2 -translate-x-1/2">
        <div className="scroll-line" />
      </div>

      {/* Museum placards */}
      {CAPTIONS.map((c, i) => (
        <div
          key={c.no}
          ref={(el) => {
            captionRefs.current[i] = el
          }}
          className="absolute left-1/2 -translate-x-1/2 bottom-[10vh] text-center md:text-left md:left-[8vw] md:translate-x-0 md:bottom-[14vh]"
          style={{ opacity: 0 }}
        >
          <p className="caption">{c.no}</p>
          <p className="caption-title mt-2">{c.title}</p>
          <p className="caption mt-2" style={{ textTransform: 'none', letterSpacing: '0.08em' }}>
            {c.ref}
          </p>
        </div>
      ))}

      {/* Finale */}
      <div
        ref={finaleRef}
        className="absolute inset-0 flex flex-col items-center justify-end pb-[9vh] text-center px-6"
        style={{ opacity: 0, pointerEvents: 'none' }}
      >
        <p
          className="font-display"
          style={{ fontSize: 'clamp(1.7rem, 4vw, 3.2rem)', lineHeight: 1.3, maxWidth: '28ch' }}
        >
          The shell is the constant.
          <br />
          Everything else is choice.
        </p>
        <p className="caption mt-8">Concept installation by Nikolai Laihanen · Behavioral AI Strategist</p>
        <div className="mt-5 flex gap-10 justify-center">
          <a
            className="caption-title underline underline-offset-4 decoration-[0.5px] hover:text-[--bone]"
            href="https://thebehaviorbrief.substack.com"
            target="_blank"
            rel="noreferrer"
          >
            The Behavior Brief
          </a>
          <a
            className="caption-title underline underline-offset-4 decoration-[0.5px] hover:text-[--bone]"
            href="https://www.linkedin.com/in/nikolai-laihanen"
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn
          </a>
        </div>
        <a
          className="caption mt-10 hover:text-[--bone-dim]"
          href="https://www.kho.la"
          target="_blank"
          rel="noreferrer"
        >
          Original design by Kho.la
        </a>
      </div>
    </div>
  )
}
