import { terms } from '../atlas.js'

const el = s => document.querySelector(s)
const entries = window.geography.categories
const sphere = el('#sphere')
const ctx = sphere.getContext('2d')
const map = el('#map')
const target = el('#target')
const { PI, round, min, max, sqrt, sin, cos, atan2, asin } = Math
const DEG = PI / 180
const W = 2880, H = 1440
const clamp = (n,lo,hi) => max(lo,min(n,hi))
let current = terms.findIndex(t=>t.id==='tide')
let pixels, distance, lng, lat, drag, frame
let radius = 0
const zoom = 2.36
const slope = -18*DEG
const cs = cos(slope), sn = sin(slope)

// Project a vector coastline mask and its surrounding contours. The contours
// here illustrate distance from the coast, not measured water depths.
function raster ({arcs,objects,transform:{scale,translate}}) {
  const mask = document.createElement('canvas')
  mask.width=W; mask.height=H
  const m = mask.getContext('2d')
  const paths = arcs.map(points=>{
    let px=0,py=0
    return points.map(([x,y])=> [((px+=x)*scale[0]+translate[0]+180)*8,(90-(py+=y)*scale[1]-translate[1])*8])
  })
  for(const polygon of objects.land.geometries[0].arcs){
    m.beginPath()
    for(const ring of polygon) {
      let first=true
      for(const a of ring) {
        const path=a<0 ? paths[~a].slice().reverse() : paths[a]
        for(const [x,y] of path) {
          if(first) m.moveTo(x,y)
          else m.lineTo(x,y)
          first=false
        }
      }
      m.closePath()
    }
    m.fill('evenodd')
  }
  const image = m.getImageData(0,0,W,H).data
  pixels = new Uint8Array(W*H)
  distance = new Float32Array(W*H).fill(999)
  for(let i=0;i<W*H;i++){
    pixels[i]=image[i*4+3]>110
    if((i>W && pixels[i]!==pixels[i-W]) || (i%W && pixels[i]!==pixels[i-1])) distance[i]=0
  }
  // First measure distance along each row, wrapping across the date line.
  for(let y=0;y<H;y++){
    const row=y*W
    for(let x=1;x<W;x++) distance[row+x]=min(distance[row+x],distance[row+x-1]+1)
    distance[row+W-1]=min(distance[row+W-1],distance[row]+1)
    for(let x=W-2;x>=0;x--) distance[row+x]=min(distance[row+x],distance[row+x+1]+1)
    distance[row]=min(distance[row],distance[row+W-1]+1)
    for(let x=1;x<W;x++) distance[row+x]=min(distance[row+x],distance[row+x-1]+1)
  }
  // Every sample in a column defines a parabola for squared distance. Store
  // their lower envelope, then evaluate it once down each column.
  const sites=new Int32Array(H), breaks=new Float32Array(H+1), squares=new Float32Array(H)
  for(let x=0;x<W;x++){
    for(let y=0;y<H;y++) squares[y]=distance[y*W+x]**2
    let k=0
    sites[0]=0
    breaks[0]=-Infinity
    breaks[1]=Infinity
    for(let y=1;y<H;y++) {
      let intercept
      for(;;){
        const p=sites[k]
        intercept=(squares[y]+y*y-squares[p]-p*p)/(2*(y-p))
        if(intercept>breaks[k]) break
        k--
      }
      sites[++k]=y
      breaks[k]=intercept
      breaks[k+1]=Infinity
    }
    k=0
    for(let y=0;y<H;y++) {
      while(breaks[k+1]<y) k++
      distance[y*W+x]=sqrt(squares[sites[k]]+(y-sites[k])**2)
    }
  }
}

function center () {
  const term = terms[current]
  lng=term.lng+22
  lat=clamp(term.lat-20,-74,70)
}

function draw (draft=false) {
  if (!pixels || !radius) return
  const rr = draft ? 240 : radius
  const size = round(zoom*rr), half = size/2
  if(sphere.width!==size) sphere.width=sphere.height=size
  const frame = ctx.createImageData(size,size)
  const data = frame.data
  const b = lat*DEG, cp=cos(b),sp=sin(b)
  const left=round(half-rr), right=round(half+rr)
  for(let j=left;j<=right;j++){
    const y=(half-j)/rr
    for(let i=left;i<=right;i++){
      const x=(i-half)/rr, sq=1-x*x-y*y
      if (sq<0) continue
      const z=sqrt(sq)
      const u=x*cs-y*sn, v=x*sn+y*cs
      const lon=((lng+180+atan2(u,z*cp-v*sp)/DEG)%360+360)%360
      const latitude=clamp(90-asin(clamp(v*cp+z*sp,-1,1))/DEG,0,179.87)
      const a=lon*8, t=latitude*8
      const ix=a|0, iy=t|0, idx=iy*W+ix, et=a-ix, f=t-iy
      const d=(distance[idx]*(1-et)+distance[idx+1]*et)*(1-f)+(distance[idx+W]*(1-et)+distance[idx+W+1]*et)*f
      const land = pixels[idx]===1
      const shade = clamp(.32+.5*z-.19*x+.2*y,0,1)
      let tone
      if(land) {
        // Cream land, gently engraved and darkened at the coasts.
        tone=.77+shade*.23-.075*max(0,sin((u*.4+v)*590))
        if(d<1.2) tone=.1
        else if(d<12) tone -= .18*max(0,cos(d*2.07))
      } else {
        const wave=sin(13*u+3*y+5*z)+sin(15*v+u*7)+.3*sin(27*u+18*v)
        const phase=d*.82+wave*2*min(1,d/22)
        const trace=powLine(phase)
        const current=powLine(316*(v*.7+.12*u+.046*sin(u*7+v*5)+.02*sin(u*9-v*13)))
        tone=.024 + .058*shade + .69*trace + .18*current*shade
        if(d<.75) tone=0
      }
      const offset=4*(j*size+i)
      data[offset]=8 + (241-8)*tone
      data[offset+1]=32 + (240-32)*tone
      data[offset+2]=102 + (227-102)*tone
      data[offset+3]=255
    }
  }
  ctx.putImageData(frame,0,0)
  ctx.save()
  ctx.translate(half,half)
  ctx.scale(rr,rr)
  ctx.rotate(slope)
  function project (L,B) {
    const p=B*DEG, q=(L-lng)*DEG
    const dep=cos(p)*cos(q)
    return [cos(p)*sin(q),dep*sp-sin(p)*cp,dep*cp+sin(p)*sp]
  }
  ctx.lineWidth=.001
  ctx.strokeStyle='#091a47'
  ctx.beginPath(); ctx.arc(0,0,1,0,PI*2); ctx.stroke()
  function curve (point) {
    let begin = true
    for(let n=0;n<=256;n++){
      const [x,y,z]=point(n/256)
      if(z<0) { begin=true; continue }
      if(begin) ctx.moveTo(x,y)
      else ctx.lineTo(x,y)
      begin=false
    }
  }
  ctx.beginPath()
  for(let i=0;i<24;i++) curve(k=>project(15*i,k*180-90))
  for(let i=1;i<12;i++) curve(k=>project(360*k,15*i-90))
  ctx.lineWidth=.00115
  ctx.strokeStyle='rgba(10,25,67,.48)'
  ctx.stroke()
  ctx.lineWidth=.0006
  ctx.strokeStyle='rgba(249,247,235,.37)'
  ctx.stroke()
  ctx.beginPath()
  curve(k=>project(360*k,0))
  ctx.strokeStyle='#f54027'
  ctx.setLineDash([.01,.007])
  ctx.lineWidth=.0017
  ctx.stroke()
  ctx.setLineDash([])
  // Degree marks and an outer instrument scale.
  ctx.strokeStyle='#162449'
  ctx.beginPath()
  for(let i=0;i<720;i++){
    const angle=i*PI/360
    const len=i%60===0?.039:i%10===0?.023:.009
    ctx.moveTo(1.02*cos(angle),1.02*sin(angle))
    ctx.lineTo((1.02+len)*cos(angle),(1.02+len)*sin(angle))
  }
  ctx.lineWidth=.00135; ctx.stroke()
  ctx.fillStyle='#122044'; ctx.font='.022px Consolas,monospace'; ctx.textAlign='center'
  for(let i=0;i<12;i++){
    if (i===0) {
      ctx.save()
      ctx.fillStyle='#ed331b'
      ctx.font='bold .032px Arial,sans-serif'
      ctx.fillText('N',0,-1.074)
      ctx.beginPath(); ctx.moveTo(-.012,-1.02); ctx.lineTo(.012,-1.02); ctx.lineTo(0,-1.06)
      ctx.fill()
      ctx.restore()
    } else ctx.fillText((i*30)+'°',0,-1.075)
    ctx.rotate(PI/6)
  }
  ctx.restore()
  const {lng:L,lat:B} =terms[current]
  const [sx,sy,z]=project(L,B)
  const dx=sx*cs-sy*sn,dy=sx*sn+sy*cs
  target.hidden=z<0
  target.classList.toggle('flip',map.getBoundingClientRect().left+map.clientWidth*(.5+dx*.5)>innerWidth*.65)
  target.style.left=(50+dx*50)+'%'
  target.style.top=(50+dy*50)+'%'
}

function powLine (phase) {
  const x=max(0,cos(phase))
  return x*x*x*x
}

function show () {
  const item=terms[current]
  center()
  const title=el('h1')
  title.textContent=item.name
  title.className=item.name.length>3 ? 'long' : item.name.length>2 ? 'medium' : ''
  el('#english').textContent=item.en
  el('#english').className=item.en.length>8?'long':''
  el('#category').textContent=entries.find(c=>c.id===item.category).label
  el('#intro').textContent=item.intro
  el('.tag strong').textContent=item.place.split(' · ').pop()
  el('.tag small').textContent=Math.abs(item.lat)+'°'+(item.lat>=0?'N':'S')+'　'+Math.abs(item.lng)+'°'+(item.lng>=0?'E':'W')
  el('#count').textContent=String(current+1).padStart(2,'0')
  document.title=item.name+' · APC 科普画廊'
  target.classList.remove('flip')
  for(const link of document.querySelectorAll('.read,.tag,.spot')) link.href='../#geography/'+item.id
  el('.ruler').style.setProperty('--position',100*current/(terms.length-1)+'%')
  draw()
}
function change (n) { current=(current+terms.length+n)%terms.length; show() }
el('.next').onclick=()=>change(1)
el('.prev').onclick=()=>change(-1)
document.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight') change(1)
  if(e.key==='ArrowLeft') change(-1)
  if(e.key==='Home') show()
})

sphere.onpointerdown = e=>{
  sphere.setPointerCapture(e.pointerId)
  drag=[e.clientX,e.clientY,lng,lat]
}
sphere.onpointermove = e=>{
  if(!drag) return
  const dx=(e.clientX-drag[0])*135/map.clientWidth
  const dy=(e.clientY-drag[1])*135/map.clientWidth
  lng=drag[2]-dx*cs-dy*sn
  lat=clamp(drag[3]+dy*cs-dx*sn,-85,85)
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(()=>draw(true))
}
sphere.onlostpointercapture=()=>{
  drag=null
  cancelAnimationFrame(frame)
  draw()
}
const observer = new ResizeObserver(()=>{
  radius=round(min(900,map.clientWidth*max(.92,devicePixelRatio/2)))
  draw()
})
observer.observe(map)
show()
fetch('../assets/land-50m.json').then(r=>r.json()).then(topology=>{raster(topology); draw()})
