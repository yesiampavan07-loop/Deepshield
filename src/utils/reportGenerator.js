// PDF Forensic Report Generator using jsPDF

export async function generateReport(result, imgUrl) {
  try {
    const { jsPDF } = await import('jspdf')
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
    const W = 210
    const margin = 20

    // Colors
    const purple = [139, 92, 246]
    const white = [255, 255, 255]
    const dark = [15, 15, 25]
    const muted = [100, 100, 120]
    const red = [239, 68, 68]
    const green = [16, 185, 129]
    const amber = [245, 158, 11]

    const verdictColors = {
      likely_manipulated: red,
      likely_authentic: green,
      inconclusive: amber,
    }
    const verdictLabels = {
      likely_manipulated: 'LIKELY MANIPULATED',
      likely_authentic: 'LIKELY AUTHENTIC',
      inconclusive: 'INCONCLUSIVE',
    }

    // Background
    doc.setFillColor(...dark)
    doc.rect(0, 0, W, 297, 'F')

    // Header bar
    doc.setFillColor(...purple)
    doc.rect(0, 0, W, 32, 'F')

    // Title
    doc.setTextColor(...white)
    doc.setFontSize(22)
    doc.setFont('helvetica', 'bold')
    doc.text('DEEPSHIELD', margin, 18)
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(200, 180, 255)
    doc.text('AI-POWERED DIGITAL FORENSICS REPORT', margin, 25)

    // Date top right
    doc.setFontSize(8)
    doc.setTextColor(...white)
    doc.text(new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), W - margin, 18, { align: 'right' })
    doc.text(result.modelVersion || 'DeepShield v1.0', W - margin, 25, { align: 'right' })

    let y = 44

    // Verdict box
    const vc = verdictColors[result.verdict] || amber
    doc.setFillColor(vc[0], vc[1], vc[2], 0.15)
    doc.setFillColor(20, 15, 35)
    doc.roundedRect(margin, y, W - margin * 2, 22, 4, 4, 'F')
    doc.setDrawColor(...vc)
    doc.setLineWidth(0.5)
    doc.roundedRect(margin, y, W - margin * 2, 22, 4, 4, 'S')

    doc.setTextColor(...vc)
    doc.setFontSize(14)
    doc.setFont('helvetica', 'bold')
    doc.text(verdictLabels[result.verdict] || 'INCONCLUSIVE', W / 2, y + 9, { align: 'center' })
    doc.setFontSize(10)
    doc.text(`Confidence: ${result.confidence}%`, W / 2, y + 17, { align: 'center' })

    y += 30

    // Section helper
    const section = (title) => {
      doc.setFillColor(...purple)
      doc.rect(margin, y, 3, 6, 'F')
      doc.setTextColor(...purple)
      doc.setFontSize(9)
      doc.setFont('helvetica', 'bold')
      doc.text(title, margin + 6, y + 5)
      y += 10
    }

    // File info
    section('FILE INFORMATION')
    const info = [
      ['File Name', result.metadata?.fileName || 'N/A'],
      ['File Type', result.metadata?.fileType || 'N/A'],
      ['Input Type', result.metadata?.inputType || 'N/A'],
      ['Analysis Date', result.metadata?.analysisDate ? new Date(result.metadata.analysisDate).toLocaleString() : 'N/A'],
    ]
    info.forEach(([k, v]) => {
      doc.setFontSize(8)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(...muted)
      doc.text(k + ':', margin, y)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(...white)
      doc.text(v, margin + 35, y)
      y += 7
    })

    y += 6
    section('EVIDENCE SCORES')
    Object.entries(result.evidenceScores || {}).forEach(([label, score]) => {
      doc.setFontSize(8)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(...muted)
      doc.text(label, margin, y)
      doc.setTextColor(...vc)
      doc.setFont('helvetica', 'bold')
      doc.text(`${score}%`, W - margin, y, { align: 'right' })

      // Bar
      doc.setFillColor(30, 25, 50)
      doc.roundedRect(margin + 45, y - 4, W - margin * 2 - 55, 4, 2, 2, 'F')
      doc.setFillColor(...vc)
      doc.roundedRect(margin + 45, y - 4, (W - margin * 2 - 55) * score / 100, 4, 2, 2, 'F')
      y += 10
    })

    y += 6
    section('FORENSIC EVIDENCE')
    result.explanations?.forEach((e, i) => {
      doc.setFillColor(25, 20, 40)
      doc.roundedRect(margin, y, W - margin * 2, 18, 2, 2, 'F')
      doc.setFontSize(8)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(...white)
      doc.text(e.title, margin + 4, y + 6)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(...muted)
      const lines = doc.splitTextToSize(e.detail, W - margin * 2 - 8)
      doc.text(lines[0] || '', margin + 4, y + 12)
      y += 22
    })

    if (result.manipulationType) {
      y += 4
      section('MANIPULATION TYPE')
      doc.setFontSize(10)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(...vc)
      doc.text(result.manipulationType, margin, y)
      y += 10
    }

    y += 6
    section('DISCLAIMER')
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(...muted)
    const disclaimer = 'DeepShield provides an automated assessment based on available visual evidence. Detection results are not absolute proof of authenticity or manipulation and should be considered alongside other evidence. Results produced using demo data — connect a real AI backend for live detection.'
    const dLines = doc.splitTextToSize(disclaimer, W - margin * 2)
    doc.text(dLines, margin, y)

    // Footer
    doc.setFillColor(...purple)
    doc.rect(0, 285, W, 12, 'F')
    doc.setTextColor(...white)
    doc.setFontSize(7)
    doc.text('DeepShield — AI-Powered Digital Forensics | Built for responsible media verification', W / 2, 292, { align: 'center' })

    doc.save(`deepshield-report-${Date.now()}.pdf`)
  } catch (err) {
    console.error('Report generation failed:', err)
    alert('Could not generate PDF. Please try again.')
  }
}
