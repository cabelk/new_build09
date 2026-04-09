const http = require('http')
const { spawn } = require('child_process')
const path = require('path')

const PORT = process.env.PORT || 4000
const BASE = `http://localhost:${PORT}`

function wait(ms){ return new Promise(r=>setTimeout(r,ms)) }

async function run(){
  console.log('Starting new_build09 server...')
  const server = spawn('node', ['server/index.js'], { cwd: path.join(__dirname, '..'), stdio: ['ignore','pipe','pipe'] })
  server.stdout.on('data', d=>process.stdout.write(`[server] ${d}`))
  server.stderr.on('data', d=>process.stderr.write(`[server.err] ${d}`))

  await wait(800)

  try{
    const score = await httpGet('/api/score')
    console.log('GET /api/score OK', score)

    const postBody = JSON.stringify({ test: true, message: 'new_build09 smoke' })
    await httpPost('/api/evidence', postBody)
    console.log('POST /api/evidence OK')

    const evidence = await httpGet('/api/evidence')
    console.log('GET /api/evidence OK — items:', evidence.items ? evidence.items.length : 0)

    console.log('Smoke test PASSED')
    process.exitCode = 0
  }catch(e){
    console.error('Smoke test FAILED:', e && e.message ? e.message : e)
    process.exitCode = 2
  }finally{ server.kill('SIGINT') }
}

function httpGet(pathname){
  return new Promise((resolve, reject)=>{
    http.get(BASE+pathname, res=>{
      let b=''
      res.on('data',d=>b+=d)
      res.on('end', ()=>{ try{ resolve(JSON.parse(b)) }catch(e){ reject(new Error('invalid_json')) } })
    }).on('error', reject)
  })
}

function httpPost(pathname, body){
  return new Promise((resolve,reject)=>{
    const req = http.request(BASE+pathname, { method: 'POST', headers: { 'Content-Type':'application/json','Content-Length':Buffer.byteLength(body) } }, res=>{
      let b=''
      res.on('data',d=>b+=d)
      res.on('end', ()=>{ resolve(b) })
    })
    req.on('error', reject)
    req.write(body)
    req.end()
  })
}

run()
