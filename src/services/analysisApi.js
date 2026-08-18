// Mock analysis service — replace with real FastAPI backend when available

const DEMO_CASES = {
  manipulated_face: {
    verdict: 'likely_manipulated',
    confidence: 94.2,
    manipulationType: 'Face Swap',
    evidenceScores: {
      'Facial Analysis': 95,
      'Texture Analysis': 89,
      'Edge Analysis': 92,
      'AI Artifact Analysis': 87,
    },
    suspiciousRegions: [
      { label: 'Face Region', strength: 'High', x: 30, y: 20, w: 40, h: 50 },
      { label: 'Eye Area', strength: 'Medium', x: 35, y: 25, w: 30, h: 15 },
    ],
    explanations: [
      { icon: '🔬', title: 'Facial Texture Anomaly', detail: 'Unusual texture transitions detected around the face boundaries, inconsistent with surrounding skin.', strength: 'High' },
      { icon: '🖼', title: 'Boundary Inconsistency', detail: 'The transition between the face and surrounding hair/background appears artificially smooth.', strength: 'High' },
      { icon: '👁', title: 'Eye Region Anomaly', detail: 'Light reflection patterns in the eyes are inconsistent with the scene lighting.', strength: 'Medium' },
      { icon: '🔍', title: 'Compression Artifacts', detail: 'Double-compression signatures detected around facial boundaries, suggesting post-processing.', strength: 'Medium' },
    ],
    modelVersion: 'DeepShield v1.0 (Demo)',
    demo: true,
  },
  ai_generated: {
    verdict: 'likely_manipulated',
    confidence: 88.7,
    manipulationType: 'AI-Generated Image',
    evidenceScores: {
      'Facial Analysis': 82,
      'Texture Analysis': 91,
      'Edge Analysis': 85,
      'AI Artifact Analysis': 96,
    },
    suspiciousRegions: [
      { label: 'Background', strength: 'Medium', x: 0, y: 0, w: 100, h: 100 },
      { label: 'Hair Region', strength: 'High', x: 20, y: 0, w: 60, h: 30 },
    ],
    explanations: [
      { icon: '🤖', title: 'GAN Artifacts', detail: 'Characteristic generative model artifacts detected in fine texture patterns.', strength: 'High' },
      { icon: '🌀', title: 'Unnatural Patterns', detail: 'Background exhibits repetitive patterns not typical of real photography.', strength: 'High' },
      { icon: '💇', title: 'Hair Rendering', detail: 'Hair boundaries show AI-typical blending issues at high detail level.', strength: 'Medium' },
    ],
    modelVersion: 'DeepShield v1.0 (Demo)',
    demo: true,
  },
  authentic: {
    verdict: 'likely_authentic',
    confidence: 91.3,
    manipulationType: null,
    evidenceScores: {
      'Facial Analysis': 12,
      'Texture Analysis': 8,
      'Edge Analysis': 11,
      'AI Artifact Analysis': 6,
    },
    suspiciousRegions: [],
    explanations: [
      { icon: '✅', title: 'Consistent Lighting', detail: 'Lighting across facial regions is consistent with a single light source.', strength: 'Low' },
      { icon: '✅', title: 'Natural Texture', detail: 'Skin texture exhibits natural variation without AI-typical uniformity.', strength: 'Low' },
    ],
    modelVersion: 'DeepShield v1.0 (Demo)',
    demo: true,
  },
  inconclusive: {
    verdict: 'inconclusive',
    confidence: 51.0,
    manipulationType: 'Unknown',
    evidenceScores: {
      'Facial Analysis': 54,
      'Texture Analysis': 48,
      'Edge Analysis': 52,
      'AI Artifact Analysis': 50,
    },
    suspiciousRegions: [
      { label: 'Uncertain Region', strength: 'Low', x: 25, y: 30, w: 50, h: 40 },
    ],
    explanations: [
      { icon: '❓', title: 'Ambiguous Signals', detail: 'Evidence signals are mixed and do not clearly indicate manipulation or authenticity.', strength: 'Low' },
      { icon: '📊', title: 'Image Quality', detail: 'Low resolution or compression reduces analysis reliability.', strength: 'Low' },
    ],
    modelVersion: 'DeepShield v1.0 (Demo)',
    demo: true,
  }
}

export async function analyzeMedia({ file, inputType }) {
  // Simulate analysis delay
  await new Promise(r => setTimeout(r, 3500 + Math.random() * 1500))

  // Pick a demo result based on filename hint or randomly
  const name = (file?.name || '').toLowerCase()
  let result
  if (name.includes('fake') || name.includes('swap') || name.includes('deep')) {
    result = DEMO_CASES.manipulated_face
  } else if (name.includes('ai') || name.includes('gen') || name.includes('synth')) {
    result = DEMO_CASES.ai_generated
  } else if (name.includes('real') || name.includes('auth')) {
    result = DEMO_CASES.authentic
  } else {
    const keys = Object.keys(DEMO_CASES)
    result = DEMO_CASES[keys[Math.floor(Math.random() * keys.length)]]
  }

  return {
    ...result,
    metadata: {
      fileName: file?.name || 'unknown',
      fileSize: file?.size ? `${(file.size / 1024).toFixed(1)} KB` : 'N/A',
      fileType: file?.type || 'image/jpeg',
      inputType,
      analysisDate: new Date().toISOString(),
    }
  }
}

export const DEMO_RESULTS = DEMO_CASES
