import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Canvas } from '@react-three/fiber'
import { Experience } from './scene/Experience'
import { Overlay } from './ui/Overlay'
import { scrollState, REDUCED_MOTION } from './lib/scroll'

gsap.registerPlugin(ScrollTrigger)

const TRACK_HEIGHT = '800vh'

/** Static framing used to capture public/og-image.png. */
function OgOverlay() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-end pb-20 pointer-events-none">
      <h1 className="font-display" style={{ fontSize: '5.2rem', lineHeight: 1.1 }}>
        One shell. Every shoe.
      </h1>
      <p className="caption mt-6">A concept installation · after Kho.la</p>
    </div>
  )
}

export default function App() {
  const og = new URLSearchParams(window.location.search).get('view') === 'og'
  const trackRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (og) return
    const tween = gsap.to(scrollState, {
      p: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: trackRef.current,
        start: 'top top',
        end: 'bottom bottom',
        // scrub smoothing is what makes the descents feel slow and heavy
        scrub: REDUCED_MOTION ? true : 0.9,
      },
    })
    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
    }
  }, [og])

  return (
    <>
      <div className="fixed inset-0 pointer-events-none" aria-hidden="true">
        <Canvas
          camera={{ fov: 40, near: 0.1, far: 90, position: [-11.9, 1.66, 3.4] }}
          dpr={[1, 2]}
          gl={{ antialias: true }}
        >
          <Experience og={og} />
        </Canvas>
      </div>

      {og ? (
        <OgOverlay />
      ) : (
        <>
          <Overlay />
          <div ref={trackRef} style={{ height: TRACK_HEIGHT }} aria-hidden="true" />
        </>
      )}
    </>
  )
}
