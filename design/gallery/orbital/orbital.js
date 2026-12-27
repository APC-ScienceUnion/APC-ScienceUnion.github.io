import {createSurface, drawSky, drawMoon} from './space.js'
const $ = query=>document.querySelector(query)
const sky=$('#sky'), ground=$('#surface'), moon=$('#moon')
const root=$('main')
const title=$('#name'), content=$('.content'), dialog=$('dialog')
const items=window.TERM_WIKI.items
const tide=items.find(i=>i.id==='tide')
function show (key) {
  title.textContent = key==='index' ? '词条目录' : tide.name
  content.innerHTML = key==='index'
    ? items.map(t=>`<a href="../#geography/${t.id}"><b>${t.volume}</b>${t.name}</a>`).join('')
    : tide.sections.map(s=>`<h3>${s.title}</h3><p>${s.text}</p>`).join('')+
      '<a href="../#geography">进入互动地球 ↗</a>'+
      [1,2].map(n=>`<img alt="潮汐 · 第 ${n} 页" loading="lazy" src="/gallery/GeographyCard/assets/cards/tide-0${n}.png">`).join('')
  dialog.showModal()
  dialog.scrollTop=0
}
for(const btn of document.querySelectorAll('[data-show]')) btn.onclick=()=>show(btn.dataset.show)
$('.bar button').onclick=()=>dialog.close()
dialog.addEventListener('click',e=>{if(e.clientX<dialog.getBoundingClientRect().left) dialog.close()})
drawMoon(moon)
const map=await fetch('../assets/land-50m.json').then(r=>r.json())
const paint=createSurface(ground,map)
let timeout
function resize () {
  const w=root.clientWidth,h=root.clientHeight
  if(rendered===w+'x'+h) return
  rendered=w+'x'+h
  const ratio=Math.min(2, devicePixelRatio, 2250/w,1800/h)
  const width=Math.round(w*ratio),height=Math.round(h*ratio)
  const horizon=w>760 ? .64 : .65
  sky.width=ground.width=width
  sky.height=ground.height=height
  drawSky(sky)
  const [x,y]=paint(horizon,w<761)
  $('.place').style.cssText=`left:${100*x}%; top:${100*y}%`
}
let rendered=''
resize()
new ResizeObserver(()=>{
  if (timeout!==undefined) clearTimeout(timeout)
  timeout=setTimeout(resize,170)
}).observe(root)
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
root.onpointermove=e=>{
  if (quiet.matches || e.pointerType==='touch') return
  const x=e.clientX/root.clientWidth-.5, y=e.clientY/root.clientHeight-.5
  moon.style.transform=`translate(${x*14}px,${y*11}px)`
  sky.style.transform=`translate(${-x*7}px,${-y*5}px)`
}
