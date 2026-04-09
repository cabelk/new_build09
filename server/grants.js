const fs = require('fs')
const path = require('path')

const storePath = path.join(__dirname, '..', 'data', 'grants.json')
function load(){
  if (!fs.existsSync(storePath)) return []
  try { return JSON.parse(fs.readFileSync(storePath, 'utf8')) } catch(e){ return [] }
}
function save(items){
  fs.mkdirSync(path.dirname(storePath), { recursive: true })
  fs.writeFileSync(storePath, JSON.stringify(items, null, 2), 'utf8')
}

module.exports = function register(app){
  app.get('/api/grants', (req, res) => res.json({ items: load() }))

  app.post('/api/grants', (req, res) => {
    const items = load()
    const id = Date.now().toString(36)
    const g = Object.assign({ id, createdAt: new Date().toISOString() }, req.body || {})
    items.push(g); save(items)
    res.status(201).json(g)
  })

  app.put('/api/grants/:id', (req, res) => {
    const items = load()
    const i = items.findIndex(x=>x.id==req.params.id)
    if (i<0) return res.status(404).json({ error: 'not_found' })
    items[i] = Object.assign(items[i], req.body || {}, { updatedAt: new Date().toISOString() })
    save(items)
    res.json(items[i])
  })

  app.delete('/api/grants/:id', (req, res) => {
    let items = load()
    const before = items.length
    items = items.filter(x=>x.id!=req.params.id)
    if (items.length===before) return res.status(404).json({ error: 'not_found' })
    save(items)
    res.status(204).end()
  })
}
