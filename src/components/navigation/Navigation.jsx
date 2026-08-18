import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  useEffect(() => setOpen(false), [location])

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      padding: '0 clamp(16px, 4vw, 48px)',
      height: 64,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      transition: 'background 0.3s ease, backdrop-filter 0.3s ease, border-color 0.3s ease',
      background: scrolled ? 'rgba(9,9,15,0.85)' : 'transparent',
      backdropFilter: scrolled ? 'blur(16px)' : 'none',
      borderBottom: scrolled ? '1px solid rgba(255,255,255,0.06)' : '1px solid transparent',
    }}>
      <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{
          width: 32, height: 32, borderRadius: '50%',
          background: 'linear-gradient(135deg, #8B5CF6, #67E8F9)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 12, fontWeight: 800, color: 'white', fontFamily: 'Space Grotesk, sans-serif'
        }}>DS</div>
        <span style={{
          fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700,
          fontSize: 18, color: 'white', letterSpacing: '0.04em'
        }}>DeepShield</span>
      </Link>

      <div style={{ display: 'flex', gap: 32, alignItems: 'center' }} className="nav-links">
        {[['/', 'Home'], ['/analyze', 'Analyze'], ['/#how', 'How It Works'], ['/#features', 'Features']].map(([href, label]) => (
          <a key={label} href={href}
            onClick={e => { if (href.startsWith('/') && !href.includes('#')) { e.preventDefault(); navigate(href) } }}
            style={{
              textDecoration: 'none', color: location.pathname === href ? 'white' : 'rgba(255,255,255,0.55)',
              fontFamily: 'Space Grotesk, sans-serif', fontWeight: 500, fontSize: 14,
              transition: 'color 0.2s', letterSpacing: '0.02em'
            }}
            onMouseEnter={e => e.target.style.color = 'white'}
            onMouseLeave={e => e.target.style.color = location.pathname === href ? 'white' : 'rgba(255,255,255,0.55)'}
          >{label}</a>
        ))}
        <button className="btn-primary" style={{ padding: '8px 20px', fontSize: 13 }}
          onClick={() => navigate('/analyze')}>
          Analyze Media
        </button>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .nav-links { display: none; }
        }
      `}</style>
    </nav>
  )
}
