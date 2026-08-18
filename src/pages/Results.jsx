import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { generateReport } from '../utils/reportGenerator'

const VERDICT_CONFIG = {
  likely_manipulated: { color: '#EF4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)', label: 'LIKELY MANIPULATED', icon: '🔴' },
  likely_authentic: { color: '#10B981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.3)', label: 'LIKELY AUTHENTIC', icon: '🟢' },
  inconclusive: { color: '#F59E0B', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)', label: 'INCONCLUSIVE', icon: '🟡' },
}

function AnimatedBar({ score, color = '#8B5CF6' }) {
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => setWidth(score), 100)
    return () => clearTimeout(t)
  }, [score])
  return (
    <div style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 3, overflow: 'hidden' }}>
      <div style={{
        height: '100%', borderRadius: 3,
        background: `linear-gradient(90deg, ${color}, rgba(139,92,246,0.6))`,
        width: `${width}%`, transition: 'width 1.2s cubic-bezier(0.34,1.56,0.64,1)'
      }} />
    </div>
  )
}

function VerdictGauge({ confidence, verdict }) {
  const cfg = VERDICT_CONFIG[verdict] || VERDICT_CONFIG.inconclusive
  const [displayed, setDisplayed] = useState(0)
  const circumference = 2 * Math.PI * 52
  const strokeOffset = circumference - (displayed / 100) * circumference

  useEffect(() => {
    let start = null
    const animate = (ts) => {
      if (!start) start = ts
      const progress = Math.min((ts - start) / 1800, 1)
      const ease = 1 - Math.pow(1 - progress, 3)
      setDisplayed(Math.round(ease * confidence))
      if (progress < 1) requestAnimationFrame(animate)
    }
    const raf = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(raf)
  }, [confidence])

  return (
    <div style={{ position: 'relative', width: 140, height: 140, margin: '0 auto' }}>
      <svg viewBox="0 0 120 120" style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}>
        <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
        <circle cx="60" cy="60" r="52" fill="none" stroke={cfg.color} strokeWidth="8"
          strokeDasharray={`${circumference}`}
          strokeDashoffset={strokeOffset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.1s ease', filter: `drop-shadow(0 0 8px ${cfg.color})` }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
      }}>
        <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 28, color: cfg.color }}>
          {displayed}%
        </div>
        <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em' }}>CONFIDENCE</div>
      </div>
    </div>
  )
}

function ImageViewer({ imgUrl, regions }) {
  const [viewMode, setViewMode] = useState('original')
  const canvasRef = useRef()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !imgUrl) return
    const ctx = canvas.getContext('2d')
    const img = new Image()
    img.onload = () => {
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0)

      if (viewMode === 'highlighted' && regions?.length) {
        regions.forEach(r => {
          const x = (r.x / 100) * canvas.width
          const y = (r.y / 100) * canvas.height
          const w = (r.w / 100) * canvas.width
          const h = (r.h / 100) * canvas.height
          ctx.strokeStyle = r.strength === 'High' ? 'rgba(239,68,68,0.9)' : 'rgba(245,158,11,0.8)'
          ctx.lineWidth = 2
          ctx.setLineDash([6, 3])
          ctx.strokeRect(x, y, w, h)
          ctx.setLineDash([])
          ctx.fillStyle = r.strength === 'High' ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.1)'
          ctx.fillRect(x, y, w, h)
          ctx.fillStyle = r.strength === 'High' ? '#EF4444' : '#F59E0B'
          ctx.font = 'bold 11px Space Grotesk, sans-serif'
          ctx.fillText(r.label, x + 4, y + 14)
        })
      }

      if (viewMode === 'heatmap') {
        const grad = ctx.createRadialGradient(
          canvas.width * 0.4, canvas.height * 0.35, 0,
          canvas.width * 0.4, canvas.height * 0.35, canvas.width * 0.35
        )
        grad.addColorStop(0, 'rgba(239,68,68,0.55)')
        grad.addColorStop(0.4, 'rgba(245,158,11,0.3)')
        grad.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.fillStyle = 'rgba(139,92,246,0.15)'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      }
    }
    img.src = imgUrl
  }, [imgUrl, viewMode, regions])

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {['original', 'highlighted', 'heatmap'].map(m => (
          <button key={m} onClick={() => setViewMode(m)}
            style={{
              padding: '7px 16px', borderRadius: 8, border: 'none', cursor: 'pointer',
              background: viewMode === m ? 'rgba(139,92,246,0.3)' : 'rgba(255,255,255,0.05)',
              color: viewMode === m ? '#C4B5FD' : 'rgba(255,255,255,0.45)',
              fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, fontSize: 12,
              textTransform: 'capitalize', transition: 'all 0.2s'
            }}>{m}</button>
        ))}
      </div>
      <div style={{ borderRadius: 12, overflow: 'hidden', background: 'rgba(0,0,0,0.4)' }}>
        <canvas ref={canvasRef} style={{ width: '100%', height: 'auto', display: 'block' }} />
      </div>
    </div>
  )
}

export default function Results() {
  const navigate = useNavigate()
  const [result, setResult] = useState(null)
  const [imgUrl, setImgUrl] = useState(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const r = sessionStorage.getItem('deepshield_result')
    const img = sessionStorage.getItem('deepshield_imgurl')
    if (r) { setResult(JSON.parse(r)); setImgUrl(img) }
    const t = setTimeout(() => setLoaded(true), 200)
    return () => clearTimeout(t)
  }, [])

  if (!result) return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#09090F', flexDirection: 'column', gap: 20
    }}>
      <p style={{ color: 'rgba(255,255,255,0.4)', fontFamily: 'Space Grotesk, sans-serif' }}>No analysis results found.</p>
      <button className="btn-primary" onClick={() => navigate('/analyze')}>Start Analysis</button>
    </div>
  )

  const cfg = VERDICT_CONFIG[result.verdict] || VERDICT_CONFIG.inconclusive

  const handleDownload = () => {
    generateReport(result, imgUrl)
  }

  return (
    <div style={{ minHeight: '100vh', background: '#09090F', padding: 'clamp(80px, 10vh, 100px) clamp(16px, 4vw, 48px) 60px' }}>
      <div style={{ maxWidth: 1080, margin: '0 auto' }}>

        {/* Header */}
        <div style={{
          opacity: loaded ? 1 : 0, transform: loaded ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.6s ease', textAlign: 'center', marginBottom: 48
        }}>
          {result.demo && (
            <div style={{
              display: 'inline-block', marginBottom: 16, padding: '4px 12px', borderRadius: 999,
              background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)',
              color: '#FCD34D', fontSize: 12, fontWeight: 600, fontFamily: 'Space Grotesk, sans-serif',
              letterSpacing: '0.06em'
            }}>DEMO ANALYSIS</div>
          )}
          <p style={{ color: 'rgba(255,255,255,0.4)', fontFamily: 'Space Grotesk, sans-serif', fontSize: 12, letterSpacing: '0.12em', marginBottom: 12 }}>ANALYSIS COMPLETE</p>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 12, padding: '14px 28px',
            background: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: 12, marginBottom: 16
          }}>
            <span style={{ fontSize: 20 }}>{cfg.icon}</span>
            <span style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 'clamp(18px, 3vw, 26px)', color: cfg.color, letterSpacing: '0.05em' }}>
              {cfg.label}
            </span>
          </div>
          {result.manipulationType && (
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 15 }}>Likely type: <strong style={{ color: 'white' }}>{result.manipulationType}</strong></p>
          )}
        </div>

        {/* Main grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, marginBottom: 24 }}>
          {/* Image Viewer */}
          <div style={{
            opacity: loaded ? 1 : 0, transition: 'all 0.6s ease 0.2s',
            padding: 20, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16
          }}>
            <h3 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, fontSize: 14, marginBottom: 16, color: 'rgba(255,255,255,0.7)', letterSpacing: '0.08em' }}>
              FORENSIC VIEW
            </h3>
            {imgUrl && <ImageViewer imgUrl={imgUrl} regions={result.suspiciousRegions} />}
          </div>

          {/* Confidence + Evidence */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Gauge */}
            <div style={{
              opacity: loaded ? 1 : 0, transition: 'all 0.6s ease 0.3s',
              padding: 24, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, textAlign: 'center'
            }}>
              <h3 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, fontSize: 13, marginBottom: 20, color: 'rgba(255,255,255,0.6)', letterSpacing: '0.08em' }}>OVERALL CONFIDENCE</h3>
              <VerdictGauge confidence={result.confidence} verdict={result.verdict} />
            </div>

            {/* Evidence scores */}
            <div style={{
              opacity: loaded ? 1 : 0, transition: 'all 0.6s ease 0.4s',
              padding: 24, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16
            }}>
              <h3 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, fontSize: 13, marginBottom: 20, color: 'rgba(255,255,255,0.6)', letterSpacing: '0.08em' }}>EVIDENCE SIGNALS</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {Object.entries(result.evidenceScores).map(([label, score]) => (
                  <div key={label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>{label}</span>
                      <span style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 13, color: cfg.color }}>{score}%</span>
                    </div>
                    <AnimatedBar score={score} color={cfg.color} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Why section */}
        <div style={{
          opacity: loaded ? 1 : 0, transition: 'all 0.6s ease 0.5s',
          padding: '28px 24px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, marginBottom: 24
        }}>
          <h3 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 18, marginBottom: 20 }}>
            Why did DeepShield flag this media?
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            {result.explanations.map((e, i) => (
              <div key={i} style={{
                padding: '16px 18px', borderRadius: 10,
                background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                animation: `fade-up 0.5s ease ${i * 100}ms both`
              }}>
                <div style={{ fontSize: 22, marginBottom: 8 }}>{e.icon}</div>
                <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{e.title}</div>
                <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 13, lineHeight: 1.6 }}>{e.detail}</div>
                <div style={{
                  marginTop: 10, display: 'inline-block',
                  padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 600,
                  background: e.strength === 'High' ? 'rgba(239,68,68,0.12)' : e.strength === 'Medium' ? 'rgba(245,158,11,0.12)' : 'rgba(16,185,129,0.12)',
                  color: e.strength === 'High' ? '#FCA5A5' : e.strength === 'Medium' ? '#FCD34D' : '#6EE7B7',
                }}>{e.strength} Signal</div>
              </div>
            ))}
          </div>
        </div>

        {/* Metadata + disclaimer */}
        <div style={{
          opacity: loaded ? 1 : 0, transition: 'all 0.6s ease 0.6s',
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20, marginBottom: 32
        }}>
          <div style={{ padding: '20px 24px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12 }}>
            <h4 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, fontSize: 13, color: 'rgba(255,255,255,0.5)', marginBottom: 14, letterSpacing: '0.06em' }}>FILE INFO</h4>
            {[
              ['File', result.metadata?.fileName],
              ['Type', result.metadata?.fileType],
              ['Input', result.metadata?.inputType],
              ['Model', result.modelVersion],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13 }}>{k}</span>
                <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: 500, maxWidth: '60%', textAlign: 'right', wordBreak: 'break-word' }}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{
            padding: '20px 24px', background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.15)', borderRadius: 12
          }}>
            <h4 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, fontSize: 13, color: '#FCD34D', marginBottom: 10, letterSpacing: '0.06em' }}>⚠ IMPORTANT DISCLAIMER</h4>
            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 13, lineHeight: 1.7 }}>
              DeepShield provides an automated assessment based on available visual evidence. Results are not absolute proof of authenticity or manipulation and should be considered alongside other evidence.
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div style={{
          opacity: loaded ? 1 : 0, transition: 'all 0.6s ease 0.7s',
          display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center'
        }}>
          <button className="btn-primary" onClick={handleDownload} style={{ padding: '13px 30px' }}>
            📋 Download Forensic Report
          </button>
          <button className="btn-secondary" onClick={() => navigate('/analyze')}>
            Analyze Another →
          </button>
          <button className="btn-secondary" onClick={() => navigate('/')}>
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  )
}
