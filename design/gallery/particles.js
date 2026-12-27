// Positions live in a unit sphere, sizes are in pixels at an 800 px diameter.
// Additive point sprites give the same shapes to all four scenes without image textures.
export const TAU = 2 * Math.PI
export function randomSequence (seed) {
  return () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function cloud (seed) {
  const rand = randomSequence(seed)
  const data = []
  const pick = colors => colors[Math.floor(rand()*colors.length)]
  const noise = () => (rand()+rand()+rand()-1.5)*2
  function put (x,y,z,color,size,power,kind=0,angle=rand()*TAU) {
    data.push(x,y,z,(color>>16)/255,((color>>8)&255)/255,(color&255)/255,
      size,power,kind,angle)
  }
  return {rand,noise,pick,put,finish:()=>new Float32Array(data)}
}

const vertex = `
attribute vec3 pos;
attribute vec3 tint;
attribute vec4 spec;
uniform vec4 view;
uniform vec2 pitch;
uniform float scale;
uniform float time;
uniform float planet;
uniform vec2 cursor;
varying vec3 hue;
varying vec3 shape;
void main(){
  float seed = spec.w;
  vec3 p = pos;
  float f = time * .74;
  p += (1.-planet) * .009 * sin(6.*pos.yzx + f + 1.6 * pos.xyz);
  float a = dot(p.xz,view.xy);
  float b = dot(p.xz,view.zw);
  float h = dot(vec2(p.y,b),pitch);
  float depth = b*pitch.x - p.y*pitch.y;
  vec2 xy = vec2(a,h);
  vec2 diff = xy - cursor;
  xy += (1.-planet) * diff * .23 * exp(-dot(diff,diff)*22.);
  float light = mix(.87+.14*depth, smoothstep(-.055,.055,depth),planet);
  if(planet>.5 && spec.z>1.5 && spec.z<2.5) light = smoothstep(-.16,.16,depth);
  float flicker = .87+.13*sin(time*1.7+seed*14.+p.z*20.);
  float diameter = spec.x * scale * (1. + .28 * (1. - smoothstep(.37,.75,scale)));
  shape = vec3(spec.z, seed+f*.13, max(1.,diameter));
  hue = tint * spec.y * light * flicker * min(1.,diameter*diameter);
  gl_Position = vec4(xy/1.5,0.,1.);
  gl_PointSize = max(1.,diameter);
}`
const fragment = `
precision mediump float;
varying vec3 hue;
varying vec3 shape;
void main(){
  vec2 p = 2.*gl_PointCoord - 1.;
  float r = length(p);
  float k;
  if(shape.x<.5) {
    k = 1.-smoothstep(.18,1.05,r);
  } else if(shape.x<1.5){
    float a = shape.y;
    vec2 v = mat2(cos(a),sin(a),-sin(a),cos(a))*p;
    k = 1.-smoothstep(.12,1.,length(v * vec2(1.,2.35)));
  } else if(shape.x<2.5){
    k = pow(max(0.,1.-r),3.);
  } else {
    k = pow(max(0.,1.-r),2.) * (.35 + 1.8*exp(-min(abs(p.x),abs(p.y))*27.));
  }
  gl_FragColor = vec4(k*hue,1.);
}`

function gpu (canvas, data, planet) {
  const gl = canvas.getContext('webgl',{alpha:false,antialias:false,depth:false})
  if (!gl) return null
  const prog = gl.createProgram()
  for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(prog,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog))
  gl.useProgram(prog)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
  for (const [key,length,offset] of [['pos',3,0],['tint',3,12],['spec',4,24]]) {
    const loc = gl.getAttribLocation(prog,key)
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc,length,gl.FLOAT,false,40,offset)
  }
  const u = Object.fromEntries(['scale','time','planet','cursor','view','pitch'].map(k=>[k,gl.getUniformLocation(prog,k)]))
  gl.uniform1f(u.planet, planet ? 1 : 0)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE,gl.ONE)
  return {
    draw (ca,sa,cb,sb,t,mx,my) {
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform1f(u.scale,canvas.width/1200)
      gl.uniform1f(u.time,t)
      gl.uniform4f(u.view,ca,-sa,sa,ca)
      gl.uniform2f(u.pitch,cb,-sb)
      gl.uniform2f(u.cursor,mx,my)
      gl.drawArrays(gl.POINTS,0,data.length/10)
    },
    release () {
      gl.deleteBuffer(buffer)
      gl.deleteProgram(prog)
      gl.getExtension("WEBGL_lose_context")?.loseContext()
    }
  }
}

// A cached sprite strip preserves colour and geometry on machines without GPU support.
function software (canvas, data, planet) {
  const ctx = canvas.getContext('2d')
  const tiles = new Map()
  const sprites = []
  for (let i=0; i<data.length; i+=10) {
    const type=data[i+8]
    const rgb=[3,4,5].map(k=>Math.round(data[i+k]*255)).join(',')
    const key = rgb+'-'+type
    if (!tiles.has(key)) {
      const tile=document.createElement('canvas')
      tile.width=tile.height=48
      const c=tile.getContext('2d')
      if (type === 1) {
        c.fillStyle='rgb('+rgb+')'
        c.beginPath(); c.ellipse(24,24,18,8,data[i+9],0,TAU); c.fill()
      } else {
        const g=c.createRadialGradient(24,24,1,24,24,24)
        g.addColorStop(0,'rgb('+rgb+')')
        g.addColorStop(.5,'rgba('+rgb+','+(type===2?.14:.66)+')')
        g.addColorStop(1,'transparent')
        c.fillStyle=g; c.fillRect(0,0,48,48)
      }
      tiles.set(key,tile)
    }
    sprites.push(tiles.get(key))
  }
  ctx.globalCompositeOperation='lighter'
  return {
    draw (ca,sa,cb,sb) {
      const size=canvas.width
      ctx.clearRect(0,0,size,size)
      ctx.globalCompositeOperation='lighter'
      for(let i=0;i<data.length;i+=10) {
        const z=sa*data[i]+ca*data[i+2]
        if(planet && z*cb+data[i+1]*sb<0) continue
        const w=data[i+6]*size/1200
        ctx.globalAlpha=Math.min(1,data[i+7])
        ctx.drawImage(sprites[i/10],size/2+(ca*data[i]-sa*data[i+2])*size/3-w/2,
          size/2-(data[i+1]*cb-z*sb)*size/3-w/2,w,w)
      }
    },
    release () {}
  }
}

export function renderer (host, data, planet = false) {
  const canvas = host.querySelector('canvas')
  const view = gpu(canvas,data,planet) || software(canvas,data,planet)
  let yaw=0, tilt=0
  function resize () {
    const pixels = Math.round(Math.min(2420,host.clientWidth * 1.5 * Math.min(2,devicePixelRatio || 1)))
    if (canvas.width!==pixels) canvas.width = canvas.height = pixels
    draw(0)
  }
  function draw (t, mx=5, my=5) {
    view.draw(Math.cos(yaw),Math.sin(yaw),Math.cos(tilt),Math.sin(tilt),t,mx,my)
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()
  return {
    render (a,b,t,x,y) { yaw=a; tilt=b; draw(t,x,y) },
    destroy () { observer.disconnect(); view.release() }
  }
}

export function sculpture (host, data, label, action) {
  host.innerHTML = `<button class="sculpture" aria-label="${label}" data-action="${action}"><canvas></canvas></button>`
  const button=host.firstElementChild
  const scene=renderer(button,data)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let targetX=0,targetY=0, x=0,y=0, mx=5,my=5, frame, last=-Infinity
  button.onpointermove = e => {
    const box = button.getBoundingClientRect()
    mx = (e.clientX-box.left)/box.width*2-1
    my = 1-(e.clientY-box.top)/box.height*2
    targetX = mx*.13
    targetY = my*.10
  }
  button.onpointerleave = () => { targetX=targetY=0; mx=my=5 }
  function tick (now) {
    if (!reduced.matches) frame=requestAnimationFrame(tick)
    if (now-last < 32 || document.querySelector('dialog[open]')) return
    last=now
    x+=(targetX-x)*.085; y+=(targetY-y)*.085
    const t=now*.001
    scene.render(x+Math.sin(t*.32)*.08,y+Math.sin(t*.48)*.029,t,mx,my)
  }
  tick(0)
  return { destroy () { cancelAnimationFrame(frame); scene.destroy() } }
}
