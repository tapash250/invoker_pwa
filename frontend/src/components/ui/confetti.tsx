import React, { useEffect, useState } from 'react'

interface Particle {
  id: number
  x: number
  y: number
  tx: number
  ty: number
  rot: number
  color: string
  size: number
}

const COLORS = ['#8B5CF6', '#EC4899', '#F97316', '#FBBF24', '#22C55E', '#3B82F6']

export function Confetti({ active }: { active: boolean }) {
  const [particles, setParticles] = useState<Particle[]>([])

  useEffect(() => {
    if (active) {
      const newParticles = Array.from({ length: 40 }, (_, i) => ({
        id: i,
        x: 50 + (Math.random() - 0.5) * 20,
        y: 50,
        tx: (Math.random() - 0.5) * 200,
        ty: Math.random() * 200 + 100,
        rot: Math.random() * 720 - 360,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        size: Math.random() * 8 + 4
      }))
      setParticles(newParticles)
      const timer = setTimeout(() => setParticles([]), 1200)
      return () => clearTimeout(timer)
    }
  }, [active])

  if (particles.length === 0) return null

  return (
    <div className="fixed inset-0 pointer-events-none z-[200] overflow-hidden">
      {particles.map(p => (
        <div
          key={p.id}
          className="absolute animate-confetti"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: Math.random() > 0.5 ? '50%' : '2px',
            '--tx': `${p.tx}px`,
            '--ty': `${p.ty}px`,
            '--rot': `${p.rot}deg`
          } as React.CSSProperties}
        />
      ))}
    </div>
  )
}
