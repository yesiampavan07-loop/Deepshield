import React, { useRef, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Particles from '../components/particles/Particles'
import ParticleText from '../components/particle-text/ParticleText'
import AICore from '../components/three-d/AICore'

const FEATURES = [
  { icon: '🎭', title: 'Manipulation Detection', desc: 'Identify Face Swap, AI-Generated images, Image Splicing, Copy-Move, and more.' },
  { icon: '🧠', title: 'Explainable AI', desc: 'Understand exactly why media was flagged with visual evidence and plain explanations.' },
  { icon: '🗺', title: 'Suspicious Region Maps', desc: 'See highlighted heatmaps showing exactly where anomalies were found.' },
  { icon: '📊', title: 'Evidence Scoring', desc: 'Individual scores for facial, texture, edge, and artifact analysis signals.' },
  { icon: '📱', title: 'Social Media Analysis', desc: 'Upload screenshots from Instagram, X, WhatsApp — media is extracted automatically.' },
  { icon: '📋', title: 'Forensic Reports', desc: 'Download professional PDF reports with full evidence chain and limitations.' },
  { icon: '🎯', title: 'Confidence Assessment', desc: 'Understand result strength — never forced into binary real/fake buckets.' },
  { icon: '🔄', title: 'Inconclusive Detection', desc: 'Honest uncertainty signaling when evidence is insufficient for a strong conclusion.' },
]

const HOW_STEPS = [
  { num: '01', title: 'Detect', desc: 'Identify faces, media regions, and key visual elements inside the uploaded media or screenshot.' },
  { num: '02', title: 'Analyze', desc: 'Look for visual inconsistencies: texture anomalies, edge artifacts, AI generation signatures.' },
  { num: '03', title: 'Explain', desc: 'Show suspicious regions on the image with evidence cards and plain-language explanations.' },
  { num: '04', title: 'Assess', desc: 'Generate an overall verdict with confidence score and honest uncertainty communication.' },
]

function useInView(ref, threshold = 0.1) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true) }, { threshold })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [ref, threshold])
  return visible
}

function FadeUp({ children, delay = 0, style = {} }) {
  const ref = useRef()
  const visible = useInView(ref)
  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(28px)',
      transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`,
      ...style
    }}>{children}</div>
  )
}

function FeatureCard({ icon, title, desc, delay }) {
  const [hovered, setHovered] = useState(false)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const ref = useRef()
  const visible = useInView(ref)

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    setTilt({ x: ((e.clientY - cy) / rect.height) * 6, y: -((e.clientX - cx) / rect.width) * 6 })
  }

  return (
    <div ref={ref} onMouseEnter={() => setHovered(true)} onMouseLeave={() => { setHovered(false); setTilt({ x: 0, y: 0 }) }}
      onMouseMove={handleMove}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible
          ? `translateY(0) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`
          : 'translateY(30px)',
        transition: `opacity 0.6s ease ${delay}ms, transform 0.4s ease`,
        padding: '28px 24px',
        background: hovered ? 'rgba(139,92,246,0.1)' : 'rgba(255,255,255,0.03)',
        border: `1px solid ${hovered ? 'rgba(139,92,246,0.4)' : 'rgba(255,255,255,0.07)'}`,
        borderRadius: 14,
        backdropFilter: 'blur(8px)',
        cursor: 'default',
        perspective: '800px',
      }}>
      <div style={{ fontSize: 28, marginBottom: 12 }}>{icon}</div>
      <h3 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, fontSize: 16, marginBottom: 8, color: 'white' }}>{title}</h3>
      <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, lineHeight: 1.6 }}>{desc}</p>
    </div>
  )
}

export default function Home() {
  const navigate = useNavigate()
  const mouseRef = useRef({ x: 0, y: 0 })
  const heroRef = useRef()
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 300)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    const handler = (e) => {
      if (!heroRef.current) return
      const rect = heroRef.current.getBoundingClientRect()
      mouseRef.current = {
        x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
        y: -((e.clientY - rect.top) / rect.height - 0.5) * 2,
      }
    }
    window.addEventListener('mousemove', handler)
    return () => window.removeEventListener('mousemove', handler)
  }, [])

  return (
    <div style={{ minHeight: '100vh', background: '#09090F' }}>
      {/* HERO */}
      <section ref={heroRef} style={{
        position: 'relative', minHeight: '100vh',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden', padding: '80px 24px 40px'
      }}>
        <Particles
          particleColors={['#ffffff', '#8b5cf6', '#67e8f9']}
          particleCount={180}
          particleSpread={10}
          speed={0.06}
          particleBaseSize={80}
          moveParticlesOnHover
          alphaParticles
        />

        <AICore mouseRef={mouseRef} style={{ opacity: 0.85 }} />

        {/* Radial glow */}
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 600, height: 600, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <div style={{ position: 'relative', zIndex: 10, textAlign: 'center', maxWidth: 860, margin: '0 auto' }}>
          {/* Eyebrow */}
          <div style={{
            opacity: loaded ? 1 : 0, transition: 'opacity 0.8s ease 0.2s',
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '5px 16px', borderRadius: 999,
            border: '1px solid rgba(139,92,246,0.4)',
            background: 'rgba(139,92,246,0.1)',
            marginBottom: 32
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#8B5CF6', animation: 'blink 2s infinite' }} />
            <span style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: 12, fontWeight: 600, letterSpacing: '0.1em', color: '#C4B5FD' }}>
              AI-POWERED DIGITAL FORENSICS
            </span>
          </div>

          {/* Particle title */}
          <div style={{ opacity: loaded ? 1 : 0, transition: 'opacity 0.5s ease 0.5s' }}>
            <ParticleText
              text="DEEPSHIELD"
              particleSize={2.2}
              density={3}
              color="#ffffff"
              highlightColor="#8B5CF6"
              scatter={260}
              gatherDuration={2200}
              stagger={500}
              pointerRepel={50}
              repelRadius={150}
              idleDrift={0.4}
              trigger="auto"
              glow
            />
          </div>

          {/* Subtitle */}
          <p style={{
            opacity: loaded ? 1 : 0, transition: 'opacity 0.8s ease 1.4s',
            marginTop: 24, marginBottom: 40,
            color: 'rgba(255,255,255,0.65)', fontSize: 'clamp(14px, 2vw, 18px)',
            lineHeight: 1.7, maxWidth: 560, margin: '24px auto 40px'
          }}>
            Detect manipulated images. Understand why they're suspicious.
            <br />Evidence-based forensic analysis you can trust.
          </p>

          {/* CTA Buttons */}
          <div style={{
            opacity: loaded ? 1 : 0, transition: 'opacity 0.8s ease 1.8s',
            display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap'
          }}>
            <button className="btn-primary" onClick={() => navigate('/analyze')}
              style={{ fontSize: 16, padding: '14px 36px' }}>
              ⚡ Analyze Media
            </button>
            <button className="btn-secondary" onClick={() => document.getElementById('how')?.scrollIntoView({ behavior: 'smooth' })}>
              How It Works →
            </button>
          </div>

          {/* Stats row */}
          <div style={{
            opacity: loaded ? 1 : 0, transition: 'opacity 0.8s ease 2.2s',
            display: 'flex', gap: 48, justifyContent: 'center', marginTop: 64,
            flexWrap: 'wrap'
          }}>
            {[['7', 'Detection Signals'], ['3', 'Verdict States'], ['PDF', 'Forensic Reports']].map(([val, label]) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 28, color: '#8B5CF6' }}>{val}</div>
                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, marginTop: 2, letterSpacing: '0.08em' }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{
          position: 'absolute', bottom: 32, left: '50%', transform: 'translateX(-50%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
          opacity: 0.4, animation: 'float 2s ease-in-out infinite'
        }}>
          <div style={{ width: 1, height: 40, background: 'linear-gradient(to bottom, transparent, #8B5CF6)' }} />
          <span style={{ fontSize: 10, fontFamily: 'Space Grotesk, sans-serif', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.6)' }}>SCROLL</span>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" style={{ padding: 'clamp(60px, 8vw, 120px) clamp(16px, 5vw, 80px)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <FadeUp style={{ textAlign: 'center', marginBottom: 64 }}>
            <p style={{ color: '#8B5CF6', fontFamily: 'Space Grotesk, sans-serif', fontSize: 12, letterSpacing: '0.12em', fontWeight: 600, marginBottom: 16 }}>FORENSIC PIPELINE</p>
            <h2 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 'clamp(28px, 4vw, 44px)' }}>How DeepShield Works</h2>
            <p style={{ color: 'rgba(255,255,255,0.5)', marginTop: 12, fontSize: 16 }}>Four analytical stages — from raw media to evidence-backed verdict.</p>
          </FadeUp>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 24 }}>
            {HOW_STEPS.map((s, i) => (
              <FadeUp key={s.num} delay={i * 120}>
                <div style={{
                  padding: '32px 24px', borderRadius: 14,
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.07)',
                  position: 'relative', overflow: 'hidden'
                }}>
                  <div style={{
                    position: 'absolute', top: 0, right: 0,
                    fontSize: 80, fontWeight: 800, lineHeight: 1,
                    color: 'rgba(139,92,246,0.06)',
                    fontFamily: 'Space Grotesk, sans-serif',
                    userSelect: 'none'
                  }}>{s.num}</div>
                  <div style={{
                    fontFamily: 'Space Grotesk, sans-serif', fontSize: 13,
                    color: '#8B5CF6', fontWeight: 600, letterSpacing: '0.06em', marginBottom: 12
                  }}>{s.num}</div>
                  <h3 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 22, marginBottom: 12 }}>{s.title}</h3>
                  <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, lineHeight: 1.7 }}>{s.desc}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" style={{ padding: 'clamp(60px, 8vw, 120px) clamp(16px, 5vw, 80px)', background: 'rgba(139,92,246,0.03)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <FadeUp style={{ textAlign: 'center', marginBottom: 64 }}>
            <p style={{ color: '#8B5CF6', fontFamily: 'Space Grotesk, sans-serif', fontSize: 12, letterSpacing: '0.12em', fontWeight: 600, marginBottom: 16 }}>CAPABILITIES</p>
            <h2 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 'clamp(28px, 4vw, 44px)' }}>Everything You Need</h2>
            <p style={{ color: 'rgba(255,255,255,0.5)', marginTop: 12, fontSize: 16 }}>Comprehensive digital forensics — not just real or fake.</p>
          </FadeUp>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18 }}>
            {FEATURES.map((f, i) => <FeatureCard key={f.title} {...f} delay={i * 80} />)}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section style={{ padding: 'clamp(60px, 8vw, 120px) clamp(16px, 5vw, 80px)', textAlign: 'center' }}>
        <FadeUp>
          <div style={{
            maxWidth: 600, margin: '0 auto', padding: '60px 40px',
            background: 'rgba(139,92,246,0.08)',
            border: '1px solid rgba(139,92,246,0.25)',
            borderRadius: 20
          }}>
            <h2 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 'clamp(24px, 3vw, 36px)', marginBottom: 16 }}>
              Ready to Analyze?
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 16, marginBottom: 32, lineHeight: 1.7 }}>
              Upload an image or social-media screenshot and get a full forensic assessment in seconds.
            </p>
            <button className="btn-primary" onClick={() => navigate('/analyze')} style={{ fontSize: 16, padding: '14px 40px' }}>
              Start Analysis →
            </button>
          </div>
        </FadeUp>
      </section>

      {/* FOOTER */}
      <footer style={{
        borderTop: '1px solid rgba(255,255,255,0.06)',
        padding: '40px clamp(16px, 5vw, 80px)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        flexWrap: 'wrap', gap: 16
      }}>
        <div>
          <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 18, marginBottom: 4 }}>DeepShield</div>
          <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13 }}>AI-powered digital image forensics</div>
        </div>
        <div style={{ color: 'rgba(255,255,255,0.25)', fontSize: 12 }}>Built for responsible media verification</div>
      </footer>
    </div>
  )
}
