import React, { Suspense, lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import Navigation from './components/navigation/Navigation'
import SplashCursor from './components/ui/SplashCursor'

const Home = lazy(() => import('./pages/Home'))
const Analyze = lazy(() => import('./pages/Analyze'))
const Results = lazy(() => import('./pages/Results'))

function LoadingScreen() {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#09090F',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 9999
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: 48, height: 48, borderRadius: '50%',
          border: '2px solid rgba(139,92,246,0.2)',
          borderTop: '2px solid #8B5CF6',
          animation: 'spin-slow 1s linear infinite',
          margin: '0 auto 16px'
        }} />
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, fontFamily: 'Space Grotesk, sans-serif' }}>
          LOADING DEEPSHIELD
        </p>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <>
      <SplashCursor
  RAINBOW_MODE={true}
  DENSITY_DISSIPATION={6}
  VELOCITY_DISSIPATION={4}
  SPLAT_RADIUS={0.1}
  SPLAT_FORCE={2000}
  CURL={1}
  TRANSPARENT={true}
/>
      <Navigation />
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/analyze" element={<Analyze />} />
          <Route path="/results" element={<Results />} />
        </Routes>
      </Suspense>
    </>
  )
}
