import React, { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { analyzeMedia } from '../services/analysisApi'

const ANALYSIS_STAGES = [
  { label: 'Uploading media', icon: '⬆' },
  { label: 'Preparing media', icon: '🔧' },
  { label: 'Detecting faces & regions', icon: '🔍' },
  { label: 'Analyzing texture patterns', icon: '🔬' },
  { label: 'Checking for manipulation', icon: '🎭' },
  { label: 'Generating evidence map', icon: '🗺' },
  { label: 'Building assessment', icon: '📊' },
]

function UploadZone({ onFile, mode, setMode }) {
  const [dragOver, setDragOver] = useState(false)
  const [preview, setPreview] = useState(null)
  const [file, setFile] = useState(null)
  const [error, setError] = useState(null)
  const fileRef = useRef()
  const navigate = useNavigate()

  const ACCEPTED = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  const MAX_SIZE = 20 * 1024 * 1024 // 20MB

  const handleFile = useCallback((f) => {
    setError(null)
    if (!f) return
    if (!ACCEPTED.includes(f.type)) {
      setError('Unsupported format. Please upload JPG, PNG, or WEBP.')
      return
    }
    if (f.size > MAX_SIZE) {
      setError('File too large. Maximum size is 20 MB.')
      return
    }
    setFile(f)
    const url = URL.createObjectURL(f)
    setPreview(url)
    onFile(f)
  }, [onFile])

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    handleFile(f)
  }, [handleFile])

  return (
    <div style={{ maxWidth: 560, margin: '0 auto' }}>
      {/* Mode selector */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        {[['image', '🖼', 'Image'], ['social', '📱', 'Social Screenshot']].map(([m, ic, label]) => (
          <button key={m} onClick={() => setMode(m)}
            style={{
              flex: 1, padding: '12px 16px', borderRadius: 10, cursor: 'pointer',
              background: mode === m ? 'rgba(139,92,246,0.2)' : 'rgba(255,255,255,0.04)',
              border: `1px solid ${mode === m ? 'rgba(139,92,246,0.6)' : 'rgba(255,255,255,0.08)'}`,
              color: mode === m ? '#C4B5FD' : 'rgba(255,255,255,0.5)',
              fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, fontSize: 14,
              transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
            }}>
            <span>{ic}</span> {label}
          </button>
        ))}
      </div>

      {/* Upload area */}
      <div
        onClick={() => !preview && fileRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        style={{
          position: 'relative', borderRadius: 16, minHeight: 280,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          cursor: preview ? 'default' : 'pointer',
          background: dragOver ? 'rgba(139,92,246,0.1)' : 'rgba(255,255,255,0.025)',
          border: `1.5px dashed ${dragOver ? '#8B5CF6' : preview ? 'rgba(139,92,246,0.4)' : 'rgba(255,255,255,0.12)'}`,
          transition: 'all 0.25s ease',
          transform: dragOver ? 'scale(1.01)' : 'scale(1)',
          overflow: 'hidden'
        }}>
        {preview ? (
          <>
            <img src={preview} alt="Preview" style={{
              maxWidth: '100%', maxHeight: 260, objectFit: 'contain',
              borderRadius: 12, padding: 16
            }} />
            <div style={{ display: 'flex', gap: 10, padding: '0 16px 16px' }}>
              <button onClick={() => { setFile(null); setPreview(null); onFile(null) }}
                className="btn-secondary" style={{ fontSize: 13, padding: '8px 16px' }}>
                ✕ Remove
              </button>
              <button onClick={() => fileRef.current?.click()}
                className="btn-secondary" style={{ fontSize: 13, padding: '8px 16px' }}>
                ↺ Replace
              </button>
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <div style={{
              width: 60, height: 60, borderRadius: '50%',
              background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 24, margin: '0 auto 20px',
              animation: dragOver ? 'pulse-ring 1s infinite' : 'none'
            }}>+</div>
            <p style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, fontSize: 18, marginBottom: 8 }}>
              Drop media here
            </p>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14, marginBottom: 4 }}>
              {mode === 'image' ? 'JPG, PNG, WEBP up to 20MB' : 'Social media screenshot — JPG, PNG'}
            </p>
            <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13 }}>or click to browse</p>
          </div>
        )}
        <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }}
          onChange={e => handleFile(e.target.files[0])} />
      </div>

      {error && (
        <div style={{
          marginTop: 12, padding: '12px 16px', borderRadius: 8,
          background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
          color: '#FCA5A5', fontSize: 14
        }}>{error}</div>
      )}
    </div>
  )
}

function AnalysisProgress({ stage }) {
  return (
    <div style={{ maxWidth: 480, margin: '0 auto', textAlign: 'center' }}>
      {/* Central spinner */}
      <div style={{ position: 'relative', width: 120, height: 120, margin: '0 auto 40px' }}>
        <svg viewBox="0 0 120 120" style={{ position: 'absolute', inset: 0, animation: 'spin-slow 3s linear infinite' }}>
          <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(139,92,246,0.2)" strokeWidth="2" />
          <circle cx="60" cy="60" r="52" fill="none" stroke="#8B5CF6" strokeWidth="2"
            strokeDasharray="80 246" strokeLinecap="round" />
        </svg>
        <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: 10, animation: 'spin-slow 5s linear infinite reverse' }}>
          <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(103,232,249,0.3)" strokeWidth="1.5" />
          <circle cx="50" cy="50" r="44" fill="none" stroke="#67E8F9" strokeWidth="1.5"
            strokeDasharray="40 236" strokeLinecap="round" />
        </svg>
        <div style={{
          position: 'absolute', inset: 30, borderRadius: '50%',
          background: 'rgba(139,92,246,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 24
        }}>
          {ANALYSIS_STAGES[stage]?.icon}
        </div>
      </div>

      <h3 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 22, marginBottom: 8 }}>
        Analyzing Media
      </h3>
      <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: 40 }}>
        {ANALYSIS_STAGES[stage]?.label || 'Processing...'}
      </p>

      {/* Stage list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'left' }}>
        {ANALYSIS_STAGES.map((s, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', borderRadius: 8,
            background: i < stage ? 'rgba(16,185,129,0.08)' : i === stage ? 'rgba(139,92,246,0.12)' : 'transparent',
            border: `1px solid ${i < stage ? 'rgba(16,185,129,0.2)' : i === stage ? 'rgba(139,92,246,0.3)' : 'transparent'}`,
            transition: 'all 0.4s ease'
          }}>
            <span style={{ fontSize: 14 }}>
              {i < stage ? '✓' : i === stage ? '⟳' : '○'}
            </span>
            <span style={{
              fontSize: 13, fontFamily: 'Space Grotesk, sans-serif',
              color: i < stage ? '#6EE7B7' : i === stage ? '#C4B5FD' : 'rgba(255,255,255,0.3)',
              fontWeight: i === stage ? 600 : 400
            }}>{s.label}</span>
          </div>
        ))}
      </div>

      <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: 12, marginTop: 32 }}>
        Demo analysis — connect real FastAPI backend for live detection
      </p>
    </div>
  )
}

export default function Analyze() {
  const [file, setFile] = useState(null)
  const [mode, setMode] = useState('image')
  const [analyzing, setAnalyzing] = useState(false)
  const [stage, setStage] = useState(0)
  const navigate = useNavigate()

  const handleAnalyze = async () => {
    if (!file) return
    setAnalyzing(true)
    setStage(0)

    // Progress through stages
    for (let i = 0; i < ANALYSIS_STAGES.length; i++) {
      await new Promise(r => setTimeout(r, 400 + Math.random() * 300))
      setStage(i + 1)
    }

    try {
      const result = await analyzeMedia({ file, inputType: mode })
      // Store result and image URL
      const imgUrl = URL.createObjectURL(file)
      sessionStorage.setItem('deepshield_result', JSON.stringify(result))
      sessionStorage.setItem('deepshield_imgurl', imgUrl)
      navigate('/results')
    } catch (e) {
      setAnalyzing(false)
      setStage(0)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#09090F',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 'clamp(80px, 10vh, 120px) clamp(16px, 4vw, 40px)'
    }}>
      <div style={{ width: '100%', maxWidth: 620 }}>
        {!analyzing ? (
          <>
            <div style={{ textAlign: 'center', marginBottom: 40 }}>
              <h1 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 'clamp(24px, 4vw, 36px)', marginBottom: 10 }}>
                Analyze Media
              </h1>
              <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 15 }}>
                Upload an image or social-media screenshot for forensic analysis.
              </p>
            </div>

            <UploadZone onFile={setFile} mode={mode} setMode={setMode} />

            <div style={{ textAlign: 'center', marginTop: 28 }}>
              <button className="btn-primary"
                onClick={handleAnalyze}
                disabled={!file}
                style={{
                  opacity: file ? 1 : 0.45, cursor: file ? 'pointer' : 'not-allowed',
                  fontSize: 16, padding: '14px 48px'
                }}>
                🔍 Start Analysis
              </button>
            </div>

            <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.2)', fontSize: 12, marginTop: 20 }}>
              Automated assessment only — results are not absolute proof. See disclaimer.
            </p>
          </>
        ) : (
          <AnalysisProgress stage={stage} />
        )}
      </div>
    </div>
  )
}
