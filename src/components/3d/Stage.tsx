import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { reducedMotion } from '../../lib/motion'

// Canvas and lighting shared by the hand and the cat. Fills its parent and stops rendering off screen.
export function Stage({ fov = 45, children }: { fov?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className="absolute inset-0 w-full h-full z-10 pointer-events-none">
      <Canvas 
        camera={{ position: [0, 0, 8], fov }}
        className="w-full h-full"
        frameloop={!visible ? "never" : reducedMotion ? "demand" : "always"}
      >
        <ambientLight intensity={0.7} />
        {/* Strong directional light for sharp contrast */}
        <directionalLight position={[10, 10, 10]} intensity={2.5} />
        {/* Subtle fill light */}
        <directionalLight position={[-10, -10, -5]} intensity={0.5} />
        {children}
      </Canvas>
    </div>
  )
}
