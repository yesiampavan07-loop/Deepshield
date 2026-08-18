import React, { useEffect, useRef, useCallback } from 'react'

export default function ParticleText({
  text = 'DEEPSHIELD',
  particleSize = 2,
  density = 3,
  color = '#ffffff',
  highlightColor = '#8b5cf6',
  scatter = 280,
  gatherDuration = 2000,
  stagger = 600,
  pointerRepel = 60,
  repelRadius = 160,
  idleDrift = 0.5,
  fontSize = 'clamp(3.5rem, 10vw, 8rem)',
  fontWeight = 800,
  fontFamily = 'Space Grotesk, sans-serif',
  glow = true,
  trigger = 'auto',
}) {
  const canvasRef = useRef(null)
  const particlesRef = useRef([])
  const animRef = useRef(null)
  const mouseRef = useRef({ x: -9999, y: -9999 })
  const gatheringRef = useRef(false)
  const startTimeRef = useRef(null)

  const sampleText = useCallback((canvas, ctx) => {
    const W = canvas.width
    const H = canvas.height

    ctx.clearRect(0, 0, W, H)
    ctx.fillStyle = '#fff'
    ctx.font = `${fontWeight} clamp(3.5rem, 10vw, 8rem) ${fontFamily}`

    const size = Math.min(W * 0.85, H * 0.7)
    ctx.font = `${fontWeight} ${size}px ${fontFamily}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, W / 2, H / 2)

    const data = ctx.getImageData(0, 0, W, H).data
    const pts = []
    for (let y = 0; y < H; y += density) {
      for (let x = 0; x < W; x += density) {
        const idx = (y * W + x) * 4
        if (data[idx + 3] > 128) {
          pts.push({ tx: x, ty: y })
        }
      }
    }
    return pts
  }, [text, density, fontWeight, fontFamily])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const parent = canvas.parentElement
    const dpr = devicePixelRatio || 1

    const resize = () => {
      canvas.width = parent.offsetWidth * dpr
      canvas.height = parent.offsetHeight * dpr
      canvas.style.width = parent.offsetWidth + 'px'
      canvas.style.height = parent.offsetHeight + 'px'
      ctx.scale(dpr, dpr)
      init()
    }

    const init = () => {
      const pts = sampleText(canvas, ctx)
      // scale pts back from dpr coords
      const W = parent.offsetWidth
      const H = parent.offsetHeight

      particlesRef.current = pts.slice(0, Math.min(pts.length, 1800)).map((p, i) => {
        const tx = p.tx / dpr
        const ty = p.ty / dpr
        const angle = Math.random() * Math.PI * 2
        const dist = scatter + Math.random() * scatter
        return {
          tx, ty,
          x: tx + Math.cos(angle) * dist,
          y: ty + Math.sin(angle) * dist,
          vx: 0, vy: 0,
          color: Math.random() < 0.15 ? highlightColor : color,
          size: particleSize + Math.random() * particleSize * 0.5,
          delay: stagger * Math.random(),
          gathered: false
        }
      })

      gatheringRef.current = true
      startTimeRef.current = performance.now()
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(parent)

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      const touch = e.touches ? e.touches[0] : e
      mouseRef.current = {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top
      }
    }
    canvas.addEventListener('mousemove', onMove)
    canvas.addEventListener('touchmove', onMove, { passive: true })

    const onClick = () => {
      gatheringRef.current = true
      startTimeRef.current = performance.now()
      particlesRef.current.forEach((p, i) => {
        const angle = Math.random() * Math.PI * 2
        const dist = scatter * 0.6 + Math.random() * scatter * 0.4
        p.x = p.tx + Math.cos(angle) * dist
        p.y = p.ty + Math.sin(angle) * dist
        p.gathered = false
      })
    }
    if (trigger === 'click') canvas.addEventListener('click', onClick)

    function render(now) {
      const W = parent.offsetWidth
      const H = parent.offsetHeight
      ctx.clearRect(0, 0, W, H)

      if (glow) {
        ctx.shadowBlur = 8
        ctx.shadowColor = highlightColor
      }

      const elapsed = now - (startTimeRef.current || now)

      particlesRef.current.forEach(p => {
        if (gatheringRef.current) {
          const t = Math.max(0, Math.min(1, (elapsed - p.delay) / gatherDuration))
          const ease = 1 - Math.pow(1 - t, 3)
          p.x += (p.tx - p.x) * ease * 0.08
          p.y += (p.ty - p.y) * ease * 0.08
          if (ease > 0.99) p.gathered = true
        } else {
          // idle drift
          p.x += Math.sin(now * 0.001 + p.ty) * idleDrift * 0.1
          p.y += Math.cos(now * 0.001 + p.tx) * idleDrift * 0.1
        }

        // pointer repel
        const dx = p.x - mouseRef.current.x
        const dy = p.y - mouseRef.current.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < repelRadius) {
          const force = (1 - dist / repelRadius) * pointerRepel
          p.x += (dx / dist) * force * 0.05
          p.y += (dy / dist) * force * 0.05
        }

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.fill()
      })

      if (gatheringRef.current && elapsed > gatherDuration + stagger + 500) {
        gatheringRef.current = false
      }

      ctx.shadowBlur = 0
      animRef.current = requestAnimationFrame(render)
    }
    animRef.current = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(animRef.current)
      ro.disconnect()
      canvas.removeEventListener('mousemove', onMove)
      canvas.removeEventListener('touchmove', onMove)
      if (trigger === 'click') canvas.removeEventListener('click', onClick)
    }
  }, [text, color, highlightColor, scatter, gatherDuration, stagger, repelRadius, pointerRepel, idleDrift, glow, trigger, sampleText, particleSize])

  return (
    <div
      style={{ position: 'relative', width: '100%', height: fontSize === 'clamp(3.5rem, 10vw, 8rem)' ? 'clamp(90px, 18vw, 180px)' : '100%' }}
      aria-label={text}
      role="img"
    >
      <canvas
        ref={canvasRef}
        style={{ display: 'block', cursor: trigger === 'click' ? 'pointer' : 'default' }}
      />
      <span style={{ position: 'absolute', opacity: 0, pointerEvents: 'none' }}>{text}</span>
    </div>
  )
}
