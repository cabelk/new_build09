const fs = require('fs')
const path = require('path')
const { JSDOM } = require('jsdom')

async function run() {
  const htmlPath = path.join(__dirname, '..', '..', 'client', 'index.html')
  if (!fs.existsSync(htmlPath)) {
    console.error('index.html not found')
    process.exit(2)
  }
  const html = fs.readFileSync(htmlPath, 'utf8')
  // remove script tags from HTML to avoid executing app scripts in JSDOM
  const cleaned = html.replace(/<script[\s\S]*?<\/script>/gi, '')
  const dom = new JSDOM(cleaned, { runScripts: 'dangerously', resources: 'usable' })
  // inject minimal viewport to satisfy some rules
  dom.window.innerWidth = 1024

  // axe-core requires a window and document
  const { window } = dom
  const { document } = window

  // run axe directly on the jsdom document
  const opts = {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
    rules: {
      'color-contrast': { enabled: false }
    }
  }
  // axe-core expects global window/document; set them temporarily
  const prev = { window: global.window, document: global.document, Node: global.Node, HTMLElement: global.HTMLElement, navigator: global.navigator }
  global.window = window
  global.document = document
  global.Node = window.Node
  global.HTMLElement = window.HTMLElement
  global.navigator = window.navigator
  // require axe after globals are present
  const axeCore = require('axe-core')
  const results = await axeCore.run(document, opts)
  // restore globals
  global.window = prev.window
  global.document = prev.document
  global.Node = prev.Node
  global.HTMLElement = prev.HTMLElement
  global.navigator = prev.navigator

  const outDir = path.join(__dirname, '..', '..', 'reports')
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true })
  const outPath = path.join(outDir, 'a11y.json')
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2), 'utf8')

  const violations = results.violations ? results.violations.length : 0
  const passes = results.passes ? results.passes.length : 0
  const score = Math.max(0, Math.round((passes / (passes + violations || 1)) * 100))

  console.log(`a11y: violations=${violations} passes=${passes} score=${score}`)
  // append audit run to LOM ledger (if instrument available)
  try {
    const crypto = require('crypto')
    const report = fs.readFileSync(outPath)
    const hash = crypto.createHash('sha256').update(report).digest('hex')
    const instrumentPath = path.join(__dirname, '..', '..', '..', 'lom', 'runtime', 'ledger', 'instrument.js')
    if (fs.existsSync(instrumentPath)) {
      const ledgerInstrument = require(instrumentPath)
      const evt = {
        action: 'a11y_audit',
        actor: process.env.LOM_ACTOR || 'developer',
        score,
        violations,
        passes,
        details: {
          report_path: '/reports/a11y.json',
          report_hash: hash,
          ruleset: ['wcag2a', 'wcag2aa']
        },
        _ts: new Date().toISOString()
      }
      try { ledgerInstrument.appendEvent(evt) } catch (e) { console.warn('ledger append failed', e && e.message) }
    } else {
      console.warn('LOM ledger instrument not found; skipping ledger append')
    }
  } catch (e) { console.warn('failed to append a11y evidence to ledger', e && e.message) }

  process.exit(0)
}

run().catch(e=>{ console.error(e); process.exit(3) })
