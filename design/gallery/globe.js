import { cloud, renderer } from './particles.js'
import { terms } from './atlas.js'
import { mountStars } from './field.js'

const rad = Math.PI / 180
const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
const wrap = n => ((n % 360 + 540) % 360) - 180
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const land = fetch('./assets/land-50m.json').then(r => r.json()).then(sampleContinents)

// Rasterize the Natural Earth coastlines once to decide which samples are on land.
// The display uses only 3D points. Latitude rings contain fewer points near the poles.
function sampleContinents ({ arcs, objects, transform: { scale, translate } }) {
  const mask = document.createElement('canvas')
  mask.width = 2880
  mask.height = 1440
  const ctx = mask.getContext('2d')
  const paths = arcs.map(deltas => {
    let x = 0, y = 0
    return deltas.map(([dx,dy]) => [((x += dx) * scale[0] + translate[0] + 180) * 8,
      (90 - (y += dy) * scale[1] - translate[1]) * 8])
  })
  for (const polygon of objects.land.geometries[0].arcs) {
    ctx.beginPath()
    for (const ring of polygon) {
      let first = true
      for (const index of ring) {
        const arc = index < 0 ? paths[~index].toReversed() : paths[index]
        for (const [x,y] of arc) {
          if (first) ctx.moveTo(x,y)
          else ctx.lineTo(x,y)
          first = false
        }
      }
      ctx.closePath()
    }
    ctx.fill('evenodd')
  }
  const { data } = ctx.getImageData(0,0,2880,1440)
  const { put, pick, rand, noise, finish } = cloud(1207)
  function isLand (lng,lat) {
    const x = Math.floor((lng+540)%360 * 8)
    const y = Math.floor((90-lat)*8)
    return data[(y*2880+x)*4+3] > 100
  }
  const warm=[0xffc892,0xffdda2,0xffa269,0xffcf75,0xffefbf]
  const pearl=[0xaafde6,0xf0fffc,0x7fefe8,0x9af8ff,0xcffffa]
  const cool=[0x1a84d5,0x3093cc,0x2aeaea,0x2084db,0x57deed]
  // A second, finer pass catches peninsulas and island chains between glyphs.
  for (const rows of [190,440]) {
    const detail = rows === 440
    for (let i=1; i<rows; i++) {
      const lat=90-i*180/rows
      const n=Math.round(2*rows*Math.cos(lat*rad))
      for (let j=0;j<n;j++) {
        const lng=(j+.5*(i%2))*360/n-180
        const land=isLand(lng,lat)
        const coast = land && (!isLand(lng-.95,lat)||!isLand(lng+.95,lat)||!isLand(lng,lat-.8)||!isLand(lng,lat+.8))
        if (detail && !coast && rand() > (land ? .44 : .14)) continue
        const [x,y,z]=xyz(lng,lat)
        const m = Math.sin(7*y+z*3+Math.cos(12*x))+Math.sin(12*x-5*z)+.6*Math.cos(23*z-14*y)
        const band = Math.sin(x*14+y*9+Math.sin(z*7)*2)+.5*Math.sin(y*33-z*18)
        const jtr=detail ? .0036 : .0016
        const puff=coast && rand()>.85 ? .025 : 0
        const r=1 + puff*noise()+.002*noise()
        const a=x*r+noise()*jtr,b=y*r+noise()*jtr,c=z*r+noise()*jtr
        if (land) {
          const color=pick(coast && rand()>.32 ? warm : m<-.38 ? cool : pearl)
          if (detail) {
            put(a,b,c,color,.9+rand()*1.86,coast ? 1.35 : .43+rand()*.4)
            if (coast && rand()>.88) put(a,b,c,color,14+rand()*21,.19,2)
          } else {
            put(a,b,c,color,2.65+rand()*2.45,.83+rand()*.55,rand()<.28?1:0, band*.52+noise()*.25)
            if (rand()<.13) put(a,b,c,color,21,.063,2)
          }
        } else {
          const col=pick([0x338bbb,0x236cbd,0x267ebb,0x1ab8ff])
          if (detail) put(a,b,c,col,1.2+rand(),.18+rand()*.22)
          else put(a,b,c,col,band>.92 ? 3.7 : 2.7,band>.92 ? .49 : .31,band>.92 ? 1 : 0, band)
        }
      }
    }
  }
  // Fine meridians and drifting flecks above the surface.
  for(let i=0;i<12;i++){
    for(let j=0;j<620;j++){
      const lon=30*i
      const lat=j*180/620-90
      put(...xyz(lon,lat),0x8eafff,1.55,.35)
      if(i<6) put(...xyz(2*lat,30*i-75),0x77a6ff,1.65,.33)
    }
  }
  for (let i=0;i<7700;i++) {
    const [x,y,z]=xyz(rand()*360-180,Math.asin(rand()*2-1)/rad)
    const r=1+.12*Math.pow(rand(),5)
    put(x*r,y*r,z*r,pick(cool),1+rand()*2.4,.19+rand()*.42)
  }
  return finish()
}

function xyz (lng,lat) {
  const r = Math.cos(lat * rad)
  return [r * Math.sin(lng * rad), Math.sin(lat * rad), r * Math.cos(lng * rad)]
}

const priority = ['tide','obliquity','subtropical-high','thermal-circulation','mantle-plume',
  'twilight','light-pillars','river-capture','thermocline','zonal-differentiation','lagoon',
  'mid-ocean-ridge','gravity-anomaly','rip-current','ekman-transport','offshore-wind','fujiwhara-effect']
const ranked = [...new Set([...priority, ...terms.map(t => t.id)])].map(id => terms.find(t => t.id === id))

// The same rotation matrix is used for the globe, labels, and hit targets.
export function mountGlobe (host, item) {
  host.innerHTML = `<div class="earth-wrap">
    <canvas aria-hidden="true"></canvas>
    <div class="anchors"></div>
  </div>`
  const stage = host.firstElementChild
  const anchors = stage.querySelector('.anchors')
  const stars = mountStars(stage)
  let view
  let lng = item.lng - 6, lat = clamp(item.lat - 13,-68,68)
  let size, radius, anim = 0, drag, exploring = false
  const pins = ranked.map(term => {
    const button = document.createElement('button')
    button.dataset.term = term.id
    button.innerHTML = '<b></b><span>' + term.name + '</span>'
    button.title = term.name + ' · ' + term.place
    anchors.append(button)
    return { term, pos: xyz(term.lng, term.lat), button }
  })

  function paint () {
    if (!radius) return
    const now = performance.now()/1000
    const ca = Math.cos(lng*rad), sa = Math.sin(lng*rad)
    const cb = Math.cos(lat*rad), sb = Math.sin(lat*rad)
    const project = (x,y,z) => {
      const t = x*sa + z*ca
      return [x*ca - z*sa, t*sb - y*cb, t*cb + y*sb]
    }
    view?.render(lng*rad,lat*rad,now)
    const sites = pins.map(p => {
      const [a,b,z] = project(...p.pos)
      return {...p, x: a*radius, y: b*radius, z}
    })
    // On a manual rotation always show the closest point to the camera axis.
    // This lets neighbouring terms take turns in dense regions such as eastern China.
    const first = exploring ? sites.reduce((a,b) => a.z > b.z ? a : b).term : item
    sites.sort((a,b) => (b.term === first) - (a.term === first) || (b.term === item) - (a.term === item))
    const used = []
    const small = size < 470
    const halfWidth = host.clientWidth/2 + (small ? 28 : 46)
    for (const {term, x, y, z, button} of sites) {
      const active = term === item
      const w = (small ? 12 : 14) * term.name.length + (small ? 20 : 30) + (active ? 12 : 0)
      let dx = x < -radius * .34 ? -1 : 1
      const h = small ? 27 : 34
      const gap = small ? 12 : 17
      if (active && dx*x+w+gap > halfWidth) dx *= -1
      const box = { x: x + dx*(w/2 + gap), y: y - (active ? 15 : 0), w, h }
      const conflict = used.some(p => Math.abs(p.x-box.x) < (p.w+w)/2 + (small ? 16 : 32)
        && Math.abs(p.y-box.y) < h + (small ? 9 : 27))
      const clipped = Math.abs(box.x) + w/2 > halfWidth
      const crowded = used.length >= (small ? 4 : 6)
      button.hidden = z < .09 || (!active && (conflict || clipped || crowded))
      if (button.hidden) continue
      used.push(box)
      button.className = (active ? 'current ' : '') + (dx < 0 ? 'west' : '')
      button.style.transform = `translate(${x}px,${y}px)`
    }
  }

  function stop () {
    cancelAnimationFrame(anim)
    anim = 0
    drag = null
    stage.classList.remove('dragging')
  }

  function rotate (x, y) {
    if (radius) stars.pan(-wrap(x-lng)*rad*radius, (y-lat)*rad*radius)
    lng = wrap(x)
    lat = y
  }

  function focus (next, detail = false) {
    stop()
    exploring = false
    item = next
    const from = [lng,lat], delta = wrap(next.lng - (detail ? 0 : 6) - lng)
    const end = clamp(next.lat - (detail ? 0 : 13),-80,80)
    const start = performance.now()
    const tick = now => {
      const t = reduced.matches ? 1 : clamp((now-start)/650,0,1)
      const ease = t*t*(3 - 2*t)
      rotate(from[0] + delta*ease, from[1] + (end-from[1])*ease)
      paint()
      anim = t < 1 ? requestAnimationFrame(tick) : 0
    }
    tick(start)
  }

  // Integrate exponential drag in degrees/ms. Distance is independent of refresh rate.
  function coast (vx, vy) {
    const start = performance.now(), x = lng, y = lat
    const decay = 425
    const tick = now => {
      anim = 0
      if (reduced.matches || document.hidden || document.querySelector('dialog[open]')) return
      const speed = Math.exp(-Math.max(0,now-start)/decay)
      const travel = decay*(1-speed)
      const latitude = clamp(y+vy*travel,-86,86)
      rotate(x+vx*travel, latitude)
      paint()
      if (Math.hypot(vx, Math.abs(latitude) === 86 ? 0 : vy)*speed > .00055)
        anim = requestAnimationFrame(tick)
    }
    anim = requestAnimationFrame(tick)
  }

  stage.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0 || !radius || document.body.classList.contains('observing')) return
    stop()
    drag = { id:e.pointerId, x:e.clientX, y:e.clientY, time:e.timeStamp, vx:0, vy:0, moved:false }
    // Keep a tap on a label clickable until the pointer actually starts dragging.
    const target = e.target.closest('button') || stage
    target.setPointerCapture(e.pointerId)
  }
  stage.onpointermove = e => {
    if (drag?.id !== e.pointerId) return
    const dx = e.clientX-drag.x, dy = e.clientY-drag.y
    if (!drag.moved) {
      if (Math.hypot(dx,dy) < 4) return
      stage.setPointerCapture(e.pointerId)
      stage.classList.add('dragging')
      exploring = true
    }
    const dt = Math.max(6,e.timeStamp-drag.time)
    const mix = 1-Math.exp(-dt/40)
    const turn = -dx*75/radius, tilt = clamp(lat+dy*70/radius,-86,86)-lat
    drag.vx += (turn/dt-drag.vx)*mix
    drag.vy += (tilt/dt-drag.vy)*mix
    drag.x = e.clientX
    drag.y = e.clientY
    drag.time = e.timeStamp
    drag.moved = true
    rotate(lng+turn,lat+tilt)
    if (!anim) anim = requestAnimationFrame(() => { anim = 0; paint() })
  }
  stage.onpointerup = e => {
    if (drag?.id !== e.pointerId) return
    const { moved, time, vx, vy } = drag
    stop()
    if (!moved) return
    paint()
    // A pause before release means the user is placing the globe precisely.
    const speed = Math.hypot(vx,vy)
    const release = clamp((125-(e.timeStamp-time))/100,0,1)**2
    if (reduced.matches || speed*release < .005) return
    const gain = Math.min(release,.22/speed)
    coast(vx*gain,vy*gain)
  }
  stage.onpointercancel = stage.onlostpointercapture = e => {
    if (drag?.id === e.pointerId && !stage.hasPointerCapture(e.pointerId)) stop()
  }
  const observer = new ResizeObserver(() => {
    size = stage.clientWidth
    radius = size/2
    paint()
  })
  observer.observe(stage)
  land.then(points => {
    if (!stage.isConnected) return
    view = renderer(stage,points,true)
    if (size) paint()
  })
  const shimmer=setInterval(() => {
    if (!reduced.matches && !drag && !anim && !document.hidden && !document.querySelector('dialog[open],body.observing') && size) paint()
  },65)
  return { focus, destroy () { clearInterval(shimmer); observer.disconnect(); stop(); stars.destroy(); view?.destroy() } }
}
