# DeepShield — AI-Powered Deepfake & Digital Image Forensics

A premium, futuristic web application for analyzing suspicious images and social-media screenshots.

## Features

- **3D AI Core** — Three.js wireframe sphere with orbital rings and scanning animation
- **Particle Background** — WebGL-powered OGL particle system with mouse interaction
- **ParticleText Hero** — DEEPSHIELD title forms from scattered particles
- **Manipulation Detection** — Face Swap, AI-Generated, Splicing, Copy-Move
- **Explainable AI** — Evidence cards explaining *why* media was flagged
- **Heatmap Visualization** — Three view modes: Original / Highlighted / Heatmap
- **Social Media Mode** — Handles screenshots from Instagram, X, WhatsApp, etc.
- **Forensic Reports** — Download professional PDF reports
- **Demo Mode** — 4 sample cases (Manipulated, AI-Generated, Authentic, Inconclusive)
- **Responsive** — Works beautifully on desktop, tablet, and mobile

## Quick Start

### Prerequisites
- Node.js 18+ 
- npm 8+

### Development
```bash
npm install
npm run dev
```
Open http://localhost:5173

### Production Build
```bash
npm run build
npm run preview
```

## Deployment

### Netlify (Drag & Drop)
1. Run `npm run build`
2. Drag the `dist/` folder to netlify.com/drop
3. Done ✓

### Netlify CLI
```bash
npm install -g netlify-cli
npm run build
netlify deploy --prod --dir=dist
```

### Vercel
```bash
npm install -g vercel
vercel --prod
```

### GitHub Pages
```bash
npm run build
# Push dist/ to gh-pages branch
```

### Static Server (any VPS)
```bash
npm run build
# Serve the dist/ directory with nginx, Apache, or:
npx serve dist
```

### Docker
```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
```

## Architecture

```
src/
├── components/
│   ├── particles/       # WebGL OGL particle background
│   ├── particle-text/   # Canvas-based ParticleText hero
│   ├── three-d/         # Three.js AI Core (@react-three/fiber)
│   ├── navigation/      # Fixed transparent navbar
│   └── ui/              # Shared UI pieces
├── pages/
│   ├── Home.jsx         # Hero + How It Works + Features
│   ├── Analyze.jsx      # Upload experience + analysis progress
│   └── Results.jsx      # Full forensic dashboard
├── services/
│   └── analysisApi.js   # Mock service (replace with FastAPI)
└── utils/
    └── reportGenerator.js  # jsPDF forensic report
```

## Connecting a Real AI Backend

Replace `src/services/analysisApi.js` with a real fetch call:

```js
export async function analyzeMedia({ file, inputType }) {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('input_type', inputType)
  
  const res = await fetch('https://your-api.com/analyze', {
    method: 'POST',
    body: formData,
  })
  return res.json()
}
```

Expected response shape:
```json
{
  "verdict": "likely_manipulated | likely_authentic | inconclusive",
  "confidence": 94.2,
  "manipulationType": "Face Swap",
  "evidenceScores": { "Facial Analysis": 95, ... },
  "suspiciousRegions": [{ "label": "Face", "strength": "High", "x": 30, "y": 20, "w": 40, "h": 50 }],
  "explanations": [{ "icon": "🔬", "title": "...", "detail": "...", "strength": "High" }],
  "modelVersion": "DeepShield v1.0"
}
```

## Tech Stack

- **React 18** + Vite
- **Three.js** / @react-three/fiber — 3D AI Core
- **WebGL / OGL** — Particle background
- **Canvas API** — ParticleText
- **Framer Motion** — Scroll animations
- **jsPDF** — Forensic report generation
- **React Router** — Client-side routing

## Disclaimer

DeepShield provides automated assessments based on visual evidence. Results are not absolute proof of authenticity or manipulation. Always consider results alongside other evidence.
