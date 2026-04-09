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
  res.json(baseScore)
})

// evidence ledger under lom (local-only persistence)
const ledgerPath = path.join(__dirname, '..', '..', 'lom', 'runtime', 'ledger', 'ledger.jsonl')
fs.mkdirSync(path.dirname(ledgerPath), { recursive: true })
const ledgerInstrument = require(path.join(__dirname, '..', '..', 'lom', 'runtime', 'ledger', 'instrument.js'))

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

app.listen(PORT, () => {
  console.log(`new_build09 server listening on http://localhost:${PORT}`)
})
