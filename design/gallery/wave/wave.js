// Three-dimensional ribbons of particles. Each cross-section runs from
// the foreground through the hollow of the wave, over the crest and into the spray.
let seed = 19273
const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
const noise = () => random() + random() + random() - 1.5
const {sin, cos, pow, abs, PI} = Math
const mix = (a,b,t) => a+(b-a)*t
const clamp = a => Math.max(0,Math.min(1,a))
const blend = (a,b,t) => a.map((v,i) => mix(v,b[i],clamp(t)))
const ink = {
  peach: [1,.67,.23], gold: [1,.39,.043], red: [1,.078,.017], pink: [1,.047,.24],
  ice: [.04,.47,1], lilac: [.54,.078,1], pearl: [1,.86,.63], teal: [.009,.67,.8]
}
const field = []
const filaments = []
function dot (x,y,z,color,radius,strength,flow,looseness) {
  field.push(x,y,z,radius,color[0]*strength,color[1]*strength,color[2]*strength,flow,looseness)
}

// Cubic segments in a virtual 1600 × 900 camera.
function curve (coords, segment, t) {
  const k=segment*2, a=1-t
  return [0,1].map(i => a*a*a*coords[k+i]+3*a*a*t*coords[k+i+2]+
    3*a*t*t*coords[k+i+4]+t*t*t*coords[k+i+6])
}
function swell (z) {
  const inner = [-180,754, 228,676, 756,839, 1034,548,
    1253,317, 978,119, 837,277, 775,345, 816,436, 855,427]
  const outer = [-180,1424, 395,963, 1478,1207, 1698,608,
    1824,304, 1350,57, 1053,309, 979,379, 988,419, 1011,522]
  const bend = [0,0, -140,75, 80,-135, 16,-15,
    -46,-94, -107,-110, -167,-62, -115,-93, -81,-21, -106,-64]
  return inner.map((v,i)=>mix(v,outer[i],z)+bend[i]*sin(z*PI))
}
function buildWave () {
  for (let i=0;i<405;i++) {
    const z=(i+random())/405
    const depth=z+sin(z*47)*.012+sin(z*22)*.033
    const controls=swell(depth)
    const fog=random()<.098
    const vein=i%11===0
    const force=vein ? 1.02 : random()*.74+.21
    const blue=sin(z*25+1.4)>.77 || random()<.08
    const hot=sin(z*63+3.1)>.27
    const phase=random()*6
    const shift=noise()*13
    const count=vein?880:524
    for (let j=0;j<count;j++) {
      const u=(j+random()*.86)/count
      const crest=clamp((u-.53)*3.5)
      const mist=clamp((u-.77)*4.4)
      const segment=u<.43 ? 0 : u<.82 ? 3 : 6
      const t=segment===0 ? u/.43 : segment===3 ? (u-.43)/.39 : (u-.82)/.18
      let [x,y]=curve(controls,segment,t)
      const ripple=sin(u*33-z*14)+.49*sin(u*87+z*36)+.27*sin(u*211+z*51)
      const fibril=sin(u*31+phase)+.22*cos(u*112+phase*4)
      const spread=vein ? .2+mist*12 : fog ? 54 : 1.3+mist*30
      x+=shift+16*ripple+4*fibril+noise()*spread
      y+=shift+16*cos(z*24-u*22)+8*ripple+5*fibril+noise()*spread
      if (y>985 || x>1760) continue
      const main=blue?ink.lilac:hot?ink.red:ink.pink
      const hue=blend(blue?ink.ice:(hot?ink.gold:ink.pink),main,(u-.34)*5)
      const color=blend(hue,hot?ink.peach:ink.gold,crest*(.72+.24*sin(7*phase+u*33)))
      const sparkle=pow(random(),6)
      const power=force*(.23+.78*sparkle)*(fog ? .62 : 1)*(.37+.69*sin(u*PI))*(1-mist*.83)*(.77+.22*sin(27*z+u*51))
      const size=vein?2.5:1.42+random()*2.18+sparkle*.96
      dot(x,y,depth,color,size,power,u*44+z*12,fog?.77:.12)
      if (random()<.027) dot(x,y,depth,color,17+random()*32,power*.097,u*44+z*12,.1)
    }
  }
  // Individual jets detach from the rim and rain back down.
  for (let i=0;i<195;i++) {
    const z=random()
    const points=swell(z*.62)
    const t=.53+.44*random()
    const start=curve(points,3,t)
    const length=pow(random(),2)
    const reach=length*(50+random()*222)
    const lift=length*(83+random()*177)
    const phase=random()*6
    const hot=random()<.6
    for(let j=0;j<79;j++){
      const a=random()
      const x=start[0]-a*reach+noise()*(2+20*a)
      const y=start[1]+sin(z*43)*15-a*lift+a*a*length*214+noise()*(a*34+3)
      const hue=hot?ink.gold:ink.pearl
      const size=1+pow(random(),3)*2.8
      dot(x,y,z,hue,size,(1-a*.75)*(.29+.41*random()),a*8+phase,.4+a)
    }
  }
  // Fine countercurrents near the base.
  for(let i=0;i<172;i++) {
    const z=random(), phase=z*31
    const ice=sin(phase)>0
    const controls=[-120,752+182*z, 415,557+369*z, 760,1045-303*z, 1220,571+213*z,
      1503,280+486*z, 1560,265+247*z, 1850,430+136*z]
    for(let j=0;j<380;j++){
      const t=random()
      const [x,y]=t<.68 ? curve(controls,0,t/.68) : curve(controls,3,(t-.68)/.32)
      const h=sin(phase+t*35)*13+cos(phase*2+t*106)*3+noise()*4
      const hue=ice ? blend(ink.teal,ink.ice,t) : blend(ink.pink,ink.gold,t)
      dot(x,y+h,z,hue,1+random()*1.6,(.26+.48*t)*random(),t*41+phase,.24)
    }
  }
  for(let i=0;i<3800;i++){
    const x=random()*1720, y=random()*945
    const hue=random()<.85 ? ink.gold : ink.ice
    const size=1+pow(random(),6)*4
    const bright=pow(random(),3)*(.55+.39*x/1720)
    dot(x,y,random(),hue,size,bright,random()*8,2)
    if (bright>.58) dot(x,y,.5,hue,15,bright*.16,1,2)
  }
}
buildWave()

// Tangential threads follow the large-scale curl without the spray jitter.
for(let i=0;i<134;i++){
  const z=(i+random())/134
  const controls=swell(z)
  const phase=17*z+random()
  const hue=sin(z*26)>.83 ? ink.ice : sin(z*17)>0 ? ink.pink : ink.gold
  let previous
  for(let j=0;j<=268;j++){
    const u=j/268
    const seg=u<.49?0:3
    let [x,y]=curve(controls,seg,seg===0?u/.49:(u-.49)/.51)
    x+=22*sin(phase+u*21)+8*cos(phase*4+u*29)
    y+=26*cos(phase*1.8+u*17)+6*cos(phase*5+u*33)
    const strength=(.07+.30*pow(cos(u*8-phase*4),4))*sin(PI*u)
    const color=blend(hue,ink.peach,clamp(3*(u-.65)))
    const next=[x,y,z,1.5,...color.map(c=>c*strength),phase+u*16,.12]
    if(previous) filaments.push(...previous,...next)
    previous=next
  }
}

const vertex=`
uniform vec2 viewport;
attribute vec4 spot;
attribute vec3 hue;
attribute vec2 trail;
uniform float t;
uniform vec3 camera;
uniform vec2 pointer;
varying vec3 tint;
void main() {
  vec2 p=spot.xy;
  float z=spot.z, phase=trail.x;
  float fall=trail.y;
  float drift=sin(p.x*.005+p.y*.007+t+4.*z);
  p.x+=18.*drift+9.*cos(t*1.4+p.y*.018+7.*z);
  p.y+=16.*sin(p.x*.006+t*.84+z*2.) + 6.*cos(t*1.7+phase);
  p+=fall*vec2(12.*cos(phase*43.+t),17.*sin(phase*12.+t*1.47));
  p+=pointer*(z-.55)*31.;
  vec2 screen=(p-camera.xy)/camera.z;
  screen.y/=(viewport.y/viewport.x);
  gl_Position=vec4(screen.x,-screen.y,0.,1.);
  float diameter=spot.w*viewport.x*.5/camera.z;
  gl_PointSize=max(1.,diameter);
  float pulse=1.+.32*sin(t*3.2-phase*2.);
  float focus=smoothstep(100.,920.,p.x);
  float fade=mix(.14,1.,focus);
  tint=hue*pulse*fade*min(1.,diameter);
}`
const fragment=`
precision mediump float;
uniform bool line;
varying vec3 tint;
void main() {
  vec2 p=gl_PointCoord*2.-1.;
  float r=dot(p,p);
  gl_FragColor=vec4(line?tint:tint*max(0.,1.-r),1.);
}`

const canvas=document.querySelector('canvas')
const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false})
const small=matchMedia('(max-aspect-ratio:11/10), (max-width:810px)')
let camera = [800,430,800]
function webGL () {
  const program=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,src)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader)
  }
  gl.linkProgram(program)
  gl.useProgram(program)
  const buffer=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  const particles=field.length/9, lines=filaments.length/9
  const packed=new Float32Array(field.length+filaments.length)
  packed.set(field)
  packed.set(filaments,field.length)
  field.length=filaments.length=0
  gl.bufferData(gl.ARRAY_BUFFER,packed,gl.STATIC_DRAW)
  for(const [key,length,offset] of [['spot',4,0],['hue',3,4],['trail',2,7]]) {
    const attr=gl.getAttribLocation(program,key)
    gl.enableVertexAttribArray(attr)
    gl.vertexAttribPointer(attr,length,gl.FLOAT,false,36,offset*4)
  }
  const uniform=key=>gl.getUniformLocation(program,key)
  const line=uniform('line')
  const size=uniform('viewport'), view=uniform('camera'), pointer=uniform('pointer'), time=uniform('t')
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE,gl.ONE)
  return () => {
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform3fv(view,camera)
    gl.uniform2f(size,canvas.width,canvas.height)
    gl.uniform2f(pointer,mx,my)
    gl.uniform1f(time,t)
    gl.uniform1i(line,0)
    gl.drawArrays(gl.POINTS,0,particles)
    gl.uniform1i(line,1)
    gl.drawArrays(gl.LINES,particles,lines)
  }
}

function still () {
  const ctx=canvas.getContext('2d')
  const [cx,cy,r]=camera
  const s=canvas.width/(2*r)
  ctx.setTransform(s,0,0,s,canvas.width/2-cx*s,canvas.height/2-cy*s)
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<field.length;i+=9) {
    const x=field[i],y=field[i+1],w=field[i+3]
    const r=field[i+4],g=field[i+5],b=field[i+6]
    const k=180*clamp(x/940)
    ctx.fillStyle='rgb('+r*k+','+g*k+','+b*k+')'
    if (w>6) {
      ctx.beginPath()
      ctx.arc(x,y,w*.33,0,PI*2)
      ctx.fill()
    } else ctx.fillRect(x,y,w*.73,w*.73)
  }
}
const draw=gl?webGL():still
const play=document.querySelector('#play')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let t=0,last=0,paused=reduced.matches, frame=0,tx=0,ty=0,mx=0,my=0
function resize () {
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio,2)
  canvas.width=Math.round(w*dpr)
  canvas.height=Math.round(h*dpr)
  camera=small.matches ? [1110,390,Math.max(370,Math.min(575,513*w/h))] : [800,393,Math.max(800,430*w/h)]
  draw()
}
function tick (now) {
  frame=requestAnimationFrame(tick)
  if(now-last<32) return
  t+=Math.min(52,now-last)*.00059
  last=now
  mx+=(tx-mx)*.066
  my+=(ty-my)*.066
  draw()
}
function playback () {
  cancelAnimationFrame(frame)
  document.documentElement.toggleAttribute('data-paused',paused)
  play.title=paused?'播放波浪':'暂停波浪'
  play.setAttribute('aria-label',play.title)
  if (!paused) frame=requestAnimationFrame(tick)
}
new ResizeObserver(resize).observe(canvas)
document.addEventListener('pointermove',e=>{
  tx=e.clientX/window.innerWidth*2-1
  ty=e.clientY/window.innerHeight*2-1
})
play.querySelector('.spectrum').innerHTML=Array.from({length:25},(_,i)=>`<i style="--h:${6+14*abs(sin(i*.35))}px;--start:${-i*.18}s"></i>`).join('')
play.hidden=!gl
play.onclick=()=>{paused=!paused;playback()}
reduced.onchange=()=>{paused=reduced.matches;playback()}
if(gl) playback()
else document.documentElement.toggleAttribute('data-paused',true)
