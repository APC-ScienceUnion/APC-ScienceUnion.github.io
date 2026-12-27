import {randomSequence,TAU} from './particles.js'

function dot (ctx,x,y,radius) {
  ctx.beginPath()
  ctx.arc(x,y,radius,0,TAU)
  ctx.fill()
}

// Only the globe has moving stars. The fine background and dial stay on the static canvas.
export function mountStars (globe) {
  const canvas = document.createElement('canvas')
  canvas.className = 'backdrop starlight'
  canvas.setAttribute('aria-hidden','true')
  document.querySelector('.backdrop').after(canvas)
  const ctx = canvas.getContext('2d')
  const copy = [document.querySelector('.heading'),document.querySelector('#feature')]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let width, height, stars, frame, last, t = 0
  let offsetX = 0, offsetY = 0, targetX = 0, targetY = 0
  const wrap = (n, span) => ((n+16)%span + span)%span - 16
  function paint () {
    // Follow the CSS zoom as well as the normal globe position. Keep stars off the map.
    const bounds = canvas.getBoundingClientRect()
    const earth = globe.getBoundingClientRect()
    const r = earth.width/2
    const cx = earth.left-bounds.left+r, cy = earth.top-bounds.top+r
    const quiet = document.body.classList.contains('observing') ? [] : copy.map(el=>el.getBoundingClientRect())
    ctx.clearRect(0,0,width,height)
    ctx.fillStyle = '#d4efff'
    for (const s of stars) {
      const phase = s.phase+t*s.frequency
      const x = wrap(s.x+offsetX*s.depth+t*s.vx+Math.cos(phase*.23)*3, width+32)
      const y = wrap(s.y+offsetY*s.depth+t*s.vy+Math.sin(phase*.31)*4, height+32)
      const gap = Math.hypot(x-cx,y-cy)-r
      if (gap < 0) continue
      let light = Math.min(1,gap/18)
      for (const box of quiet) {
        const u = x+bounds.left, v = y+bounds.top
        const distance = Math.max(box.left-u,u-box.right,box.top-v,v-box.bottom)
        light = Math.min(light,Math.max(.28,distance/58))
      }
      const pulse = .5+.5*Math.sin(phase)
      ctx.globalAlpha = light*s.alpha*(.22+.78*pulse*pulse)
      dot(ctx,x,y,s.radius)
    }
  }
  function tick (now) {
    frame = requestAnimationFrame(tick)
    const dt = (now-last)/1000
    const moving = Math.abs(targetX-offsetX)+Math.abs(targetY-offsetY) > .2
    if (dt < (moving ? .014 : .032)) return
    last = now
    if (document.querySelector('dialog[open]')) return
    t += Math.min(.1,dt)
    const follow = 1-Math.exp(-dt*12)
    offsetX += (targetX-offsetX)*follow
    offsetY += (targetY-offsetY)*follow
    paint()
  }
  function resume () {
    cancelAnimationFrame(frame)
    if (!stars || document.hidden) return
    last = performance.now()
    paint()
    if (!reduced.matches) frame = requestAnimationFrame(tick)
  }
  const observer = new ResizeObserver(() => {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const d = Math.min(1.5,devicePixelRatio||1)
    canvas.width = width*d
    canvas.height = height*d
    ctx.setTransform(d,0,0,d,0,0)
    const rand = randomSequence(325)
    stars = Array.from({length:Math.min(720,Math.ceil(width*height/3300))}, () => {
      const near = rand() < .26
      const depth = near ? .09+rand()*.12 : .025+rand()*.05
      return {
        x:rand()*width, y:rand()*height, depth,
        vx:(rand()-.35)*55*depth, vy:-(.25+rand())*34*depth,
        phase:rand()*TAU, frequency:.85+rand()*1.58,
        radius:near ? .88+rand()*.54 : .48+rand()*.36,
        alpha:near ? .68+rand()*.32 : .42+rand()*.42
      }
    })
    resume()
  })
  observer.observe(canvas)
  // With animation disabled, redraw the exclusion area once when entering or leaving a term.
  const layout = new MutationObserver(() => {
    if (reduced.matches && stars) paint()
  })
  layout.observe(document.body,{attributeFilter:['class']})
  reduced.addEventListener('change',resume)
  document.addEventListener('visibilitychange',resume)
  return {
    pan (x,y) {
      if (reduced.matches) return
      targetX += x
      targetY += y
    },
    destroy () {
      observer.disconnect()
      layout.disconnect()
      reduced.removeEventListener('change',resume)
      document.removeEventListener('visibilitychange',resume)
      cancelAnimationFrame(frame)
      canvas.remove()
    }
  }
}

// Keep the measuring scale on the overview. The table and cutaways need a clear field.
export function field () {
  const canvas=document.querySelector('.backdrop')
  const ctx=canvas.getContext('2d')
  function paint () {
    const rand=randomSequence(134)
    const w=canvas.clientWidth, h=canvas.clientHeight
    const d=Math.min(2,devicePixelRatio||1)
    canvas.width=w*d; canvas.height=h*d
    ctx.setTransform(d,0,0,d,0,0)
    const mobile=w<=850
    ctx.fillStyle='#cae9fc'
    for (let i=0;i<w*h/510;i++) {
      const x=rand()*w, y=rand()*h
      ctx.globalAlpha=.07+rand()**9*.65
      dot(ctx,x,y,rand()**3*.68+.22)
    }
    const page=document.body.dataset.gallery
    if (page==='chemistry' || document.body.classList.contains('observing')) return
    const stage=document.querySelector('#stage')
    const radius=stage.clientWidth/2
    ctx.translate(stage.offsetLeft+radius,stage.offsetTop+stage.clientHeight/2)
    ctx.strokeStyle=ctx.fillStyle='#9edddc'
    ctx.lineWidth=.65
    ctx.globalAlpha=.32
    ctx.beginPath()
    ctx.arc(0,0,radius*1.065,0,TAU)
    ctx.stroke()
    for (let i=0;i<240;i++) {
      ctx.globalAlpha=i%10===0?.65:.3
      ctx.fillRect(-.5,radius*1.065+(mobile?2:5),i%10===0?1.1:.8,i%10===0?8:3)
      ctx.rotate(TAU/240)
    }
    if (page==='geography') return
    ctx.rotate(-.48)
    for(const delta of [1,1.034]){
      ctx.beginPath()
      ctx.globalAlpha=delta===1?.31:.105
      ctx.ellipse(0,0,radius*1.62*delta,radius*.52*delta,0,0,TAU)
      ctx.stroke()
    }
    for (const a of [.43,3.62,2.53]){
      ctx.globalAlpha=.82
      ctx.beginPath();ctx.arc(Math.cos(a)*radius*1.62,Math.sin(a)*radius*.52,3.1,0,TAU);ctx.fill()
    }
  }
  const observer=new ResizeObserver(paint)
  observer.observe(canvas)
  observer.observe(document.querySelector('#stage'))
  new MutationObserver(paint).observe(document.body,{attributeFilter:['data-gallery','class']})
}
