const path = require('path')
const express = require('express')
const fs = require('fs')
const app = express()
const PORT = process.env.PORT || 4000

app.use(express.json())
app.use(express.static(path.join(__dirname, '..', 'client')))

// simple score source (static fallback)
const scoreFile = path.join(__dirname, '..', 'client', 'scorecard.json')
let baseScore = {}
try { baseScore = require(scoreFile) } catch (e) { baseScore = { score: 0 } }

app.get('/api/score', (req, res) => {
  try {
    // compute heuristic scores
    const ledgerBody = fs.existsSync(ledgerPath) ? fs.readFileSync(ledgerPath, 'utf8') : ''
    const rows = ledgerBody.trim() ? ledgerBody.trim().split('\n').map(l=>JSON.parse(l)) : []

    // app heuristics
    const hasTests = fs.existsSync(path.join(__dirname, '..', 'test', 'sample.test.js'))
    const hasLint = fs.existsSync(path.join(__dirname, '..', '.eslintrc.json'))
    // prefer a11y report if available
    let accessibility = 85 // placeholder
    try {
      const a11yPath = path.join(__dirname, '..', 'reports', 'a11y.json')
      if (fs.existsSync(a11yPath)) {
        const ares = JSON.parse(fs.readFileSync(a11yPath, 'utf8'))
        const violations = ares.violations ? ares.violations.length : 0
        const passes = ares.passes ? ares.passes.length : 0
        accessibility = Math.max(0, Math.round((passes / (passes + violations || 1)) * 100))
      }
    } catch (e) { accessibility = 70 }
    const testsScore = hasTests ? 78 : 20
    const lintScore = hasLint ? 80 : 40
    const securityScore = 65

    const appScore = Math.round((accessibility + testsScore + lintScore + securityScore) / 4)

    // LOM heuristics
    const evidenceCount = rows.length
    const lastTs = rows.length ? new Date(rows[rows.length-1]._ts) : null
    const now = new Date()
    let lomScore = 50
    if (evidenceCount > 10) lomScore += 25
    if (lastTs && (now - lastTs) < (1000 * 60 * 60 * 24)) lomScore += 15
    lomScore = Math.min(100, lomScore)

    const items = [
      { name: 'Accessibility (WCAG automated)', value: `A11Y: ${accessibility}`, evidence_url: '/api/evidence' },
      { name: 'Tests', value: `Coverage estimate: ${testsScore}%`, evidence_url: hasTests ? '/api/evidence' : null },
      { name: 'Security (SAST placeholder)', value: `SAST: ${securityScore}`, evidence_url: null },
      { name: 'Lint', value: `Lint health: ${lintScore}`, evidence_url: fs.existsSync(path.join(__dirname, '..', '.eslintrc.json')) ? '/.eslintrc.json' : null }
    ]

    res.json({ app: { score: appScore }, lom: { score: lomScore }, items })
  } catch (e) { res.status(500).json({ error: 'score_compute_failed' }) }
})

// evidence ledger under lom (local-only persistence)
const ledgerPath = path.join(__dirname, '..', '..', 'lom', 'runtime', 'ledger', 'ledger.jsonl')
fs.mkdirSync(path.dirname(ledgerPath), { recursive: true })
const ledgerInstrument = require(path.join(__dirname, '..', '..', 'lom', 'runtime', 'ledger', 'instrument.js'))
// register grants api
try{ require('./grants')(app) }catch(e){ console.warn('grants module load failed', e && e.message) }

app.get('/api/evidence', (req, res) => {
  try {
    const body = fs.existsSync(ledgerPath) ? fs.readFileSync(ledgerPath, 'utf8') : ''
    const rows = body.trim() ? body.trim().split('\n').map(l=>JSON.parse(l)) : []
    res.json({ items: rows })
  } catch (e) { res.status(500).json({ error: 'read_failed' }) }
})

app.post('/api/evidence', (req, res) => {
  const item = req.body || {}
  item._ts = new Date().toISOString()
  try {
    // use the ledger instrumentation helper so entries are appended with chain hashes
    const r = ledgerInstrument.appendEvent(item)
    if(!r.ok) throw new Error(r.error || 'append_failed')
    res.status(201).json({ ok: true })
  } catch (e) { res.status(500).json({ error: 'append_failed' }) }
})

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`new_build09 server listening on http://localhost:${PORT}`)
  })
}

module.exports = app
