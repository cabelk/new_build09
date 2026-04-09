async function fetchJSON(url){
  const res = await fetch(url)
  return res.json()
}

function renderScore(data){
  const body = document.getElementById('scorecard-body')
  body.innerHTML = ''
  const title = document.createElement('div')
  title.innerHTML = `<div style="font-weight:600">App Score: ${data.app?.score||0}</div>`
  body.appendChild(title)

  const lom = document.createElement('div')
  lom.innerHTML = `<div style="margin-top:8px;font-weight:600">LOM Score: ${data.lom?.score||0}</div>`
  body.appendChild(lom)

  const list = document.createElement('div')
  list.innerHTML = '<hr />'
  (data.items||[]).forEach(it=>{
    const el = document.createElement('div')
    el.className = 'score-line'
    const evidence = it.evidence_url ? `<a href="${it.evidence_url}" target="_blank" rel="noopener">evidence</a>` : ''
    el.innerHTML = `<span>${it.name}</span><span>${it.value} ${evidence}</span>`
    list.appendChild(el)
  })
  body.appendChild(list)
}

async function init(){
  try{
    const data = await fetchJSON('/api/score')
    renderScore(data)
  }catch(e){ console.error(e) }

  // collapse toggle
  const collapse = document.getElementById('collapse')
  const card = document.getElementById('scorecard')
  collapse.addEventListener('click', ()=>{ card.classList.toggle('collapsed') })

  // simple drag
  let dragging=false, ox=0, oy=0
  const header = document.getElementById('scorecard-header')
  header.addEventListener('pointerdown', e=>{ dragging=true; ox=e.clientX; oy=e.clientY; header.setPointerCapture(e.pointerId) })
  window.addEventListener('pointermove', e=>{
    if(!dragging) return
    const dx = e.clientX-ox, dy = e.clientY-oy
    const rect = card.getBoundingClientRect()
    card.style.top = (rect.top+dy) + 'px'
    card.style.left = (rect.left+dx) + 'px'
    ox = e.clientX; oy = e.clientY
  })
  window.addEventListener('pointerup', ()=>{ dragging=false })
}

window.addEventListener('load', init)
