import { relief, projection } from './relief.js'
import { models, stream } from './geology.js'

const presets = [[.32,.49],[0,0],[0,Math.PI/2]]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')

export function mountModel (scene,item) {
  const model=models[item.id]
  scene.innerHTML=`<div class="model-view">
    <div class="model-frame" role="img" aria-label="${item.name}三维示意模型。拖动旋转，下方也可以切换角度。">
      <canvas class="block"></canvas><canvas class="labels"></canvas>
    </div>
    <div class="model-caption">${model.title} · 非等比例示意　<span>拖动旋转</span></div>
    <div class="model-controls" role="group" aria-label="三维模型控制">
      <button data-angle="0" aria-pressed="true">立体</button>
      <button data-angle="1" aria-pressed="false">剖面</button>
      <button data-angle="2" aria-pressed="false">俯视</button>
      <i></i><button data-labels aria-pressed="true">标注</button>
      ${item.id!=='continental-shelf'?'<button data-pause></button>':''}
    </div>
  </div>`
  const frame=scene.querySelector('.model-frame')
  const base=frame.firstElementChild, overlay=frame.lastElementChild
  const ctx=overlay.getContext('2d')
  const angles=[...scene.querySelectorAll('[data-angle]')]
  const labels=scene.querySelector('[data-labels]'),pause=scene.querySelector('[data-pause]')
  let [yaw,pitch]=presets[0],drag,flight,request,view,renderer
  let playing=!!pause && !reduced.matches,show=true,time=0,last=0
  let w,h
  function draw (rotate=false) {
    if (!w||!h||!renderer) return
    if(rotate||!view){
      view=projection(yaw,pitch,w,h)
      renderer.draw(projection(yaw,pitch,base.width,base.height))
    }
    guides(ctx,view,w,h,time,pitch,item.id,show)
  }
  function tick(now) {
    request=0
    if(flight) {
      const q=clamp((now-flight.start)/510,0,1)
      const s=q*q*(3-2*q)
      yaw=flight.from[0]*(1-s)+flight.to[0]*s
      pitch=flight.from[1]*(1-s)+flight.to[1]*s
      draw(true)
      if(q===1) flight=null
    }else if(playing&&now-last>=40&&!document.hidden&&!document.querySelector('dialog[open]')){
      time+=min(.09,(now-last)*.001)
      last=now
      draw()
    }
    if(playing||flight)request=requestAnimationFrame(tick)
  }
  function schedule() {
    if(!request) request=requestAnimationFrame(tick)
  }
  function press(index) {angles.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===index))}
  angles.forEach((btn,i)=>{btn.onclick=()=>{
    press(i)
    if(reduced.matches) {
      yaw=presets[i][0]
      pitch=presets[i][1]
      draw(true)
    }else {
      flight={from:[yaw,pitch],to:presets[i],start:performance.now()}
      schedule()
    }
  }})
  labels.onclick=()=>{
    show=!show
    labels.setAttribute('aria-pressed',show)
    draw()
  }
  if(pause){
    const update=()=>{pause.textContent=playing?'暂停':'播放'}
    pause.onclick=()=>{playing=!playing;update();schedule()}
    update()
  }
  let dragged=false
  frame.onclick=e=>{ if(dragged) e.stopPropagation() }
  frame.onpointerdown=e=>{
    if(e.button!==0)return
    flight=null
    dragged=false
    drag=[e.clientX,e.clientY,yaw,pitch]
    frame.setPointerCapture(e.pointerId)
  }
  frame.onpointermove=e=>{
    if(!drag)return
    if(Math.hypot(e.clientX-drag[0],e.clientY-drag[1])>3) dragged=true
    yaw=clamp(drag[2]-(e.clientX-drag[0])*2.3/w,-.86,.86)
    pitch=clamp(drag[3]+(e.clientY-drag[1])*2.1/h,0,PI/2)
    press(-1)
    draw(true)
  }
  frame.onlostpointercapture=()=>{drag=null}
  const resize=new ResizeObserver(()=>{
    w=frame.clientWidth;h=frame.clientHeight
    const d=clamp(devicePixelRatio||1,1.5,2)
    base.width=overlay.width=Math.round(w*d)
    base.height=overlay.height=Math.round(h*d)
    ctx.setTransform(d,0,0,d,0,0)
    draw(true)
  })
  resize.observe(frame)
  const start=requestAnimationFrame(()=>{
    const {surface,cut}=model.make()
    renderer=relief(base,surface,cut)
    draw(true)
    if(playing)schedule()
  })
  return ()=>{
    cancelAnimationFrame(start)
    cancelAnimationFrame(request)
    resize.disconnect()
    renderer?.destroy()
  }
}

// Labels and motion follow projected coordinates. The copper streamlines show
// solid-state flow. Only isolated gold pockets and short veins indicate melt.
const warm='#ffd9a0',cool='#b4ebfa'
const {PI,sin,cos,abs,min,max}=Math
const clamp=(v,a,b)=>max(a,min(b,v))
function guides(ctx,camera,w,h,t,view,id,labels) {
  const {project:p,scale:k}=camera
  const size=clamp(w*.020,11,18)
  const small=w<500
  const map=view>1.14
  const inline=view<.1
  ctx.clearRect(0,0,w,h)
  ctx.lineCap='round'
  ctx.lineJoin='round'
  const tags=[]
  function label(location,caption,dx,dy,color=cool) {
    if(labels) tags.push([location,caption,dx,dy,color])
  }
  function dot(x,y,r,color) {
    ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fillStyle=color;ctx.fill()
  }
  function stroke(points,col,lw,opacity=1) {
    ctx.globalAlpha=opacity
    ctx.beginPath()
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
    ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.stroke()
    ctx.globalAlpha=1
  }
  function arrow(from,to,color) {
    const a=p(...from),b=p(...to),d=Math.atan2(b[1]-a[1],b[0]-a[0])
    const length=clamp(15*k,5,13)
    const wing=da=>[b[0]-length*cos(d+da),b[1]-length*sin(d+da)]
    stroke([a,b],'#08141590',4)
    stroke([a,b],color,1.6)
    stroke([wing(-.46),b,wing(.46)],color,1.85)
    const q=t*.24%1
    dot(a[0]*(1-q)+b[0]*q,a[1]*(1-q)+b[1]*q,2.1,color)
  }
  function halo(pos,r,color) {
    const [x,y]=p(...pos),g=ctx.createRadialGradient(x,y,0,x,y,r*k)
    g.addColorStop(0,color);g.addColorStop(1,'#ff4e0600')
    dot(x,y,r*k,g)
  }

  if(id==='mantle-plume'||id==='mid-ocean-ridge') {
    const ridge=id==='mid-ocean-ridge',axis=ridge?500:732
    if(!map) {
      const end=ridge?109:158
      const width=ridge?218:53
      // Upwelling broadens beneath the plate, unlike melt which separates and rises.
      for(let j=-12;j<=12;j++) {
        const path=q=>{
          const x=axis+j/12*(width+(ridge?155:121)*q**4)+sin(q*5+j*.1)*(ridge?4:14)
          return p(x,-444+(444-end)*(1-(1-q)**1.65)-abs(j)*.84,0)
        }
        const line=Array.from({length:32},(_,i)=>path(i/31))
        stroke(line,'#ffb07c',.72,.28)
        for(let b=0;b<4;b++) {
          const q=(t*.094+j*9.342+120+b*.25)%1
          stroke([path(q),path(min(1,q+.032))],'#ffce88',max(.68,1.42*k),.72*sin(q*PI))
        }
      }
      if(!ridge)arrow([722,-389,0],[722,-281,0],'#ffe5b4')
      // A finite partial melting zone with separate pockets of buoyant melt.
      const pool=ridge?145:189
      for(let j=0;j<94;j++) {
        const a=j*2.39996, f=Math.sqrt((j+.2)/95)
        const v=sin(a)*f
        const x=axis+cos(a)*f*(ridge?110+66*v:84)
        const y=-pool-v*(ridge?48:31)
        const [u,b]=p(x,y,0)
        ctx.globalAlpha=.68+.3*sin(j*45+t*1.3)
        dot(u,b,k*(1.35+(j%6)*.47),'#fff9a8')
      }
      ctx.globalAlpha=1
      for(let j=-2;j<=2;j++) {
        const root=axis+j*(ridge?41:29)
        const tip=ridge?-42:57
        const path=q=>{
          const x=axis+(root-axis)*(1-q)**2+sin(q*19+j*.4)*6+sin(q*49+j*.83)*2.2
          return p(x,-pool+(pool+tip)*q,0)
        }
        const vein=Array.from({length:48},(_,i)=>path(i/47))
        stroke(vein,'#ff6322',max(.75,k*3.2),.77)
        stroke(vein,'#ffb231',max(.6,k*1.6),.92)
        const q=(t*.19+4.2+j*.23)%1
        stroke([path(q),path(min(1,q+.07))],'#fffaa0',2)
      }
      halo([axis,-pool,0],103,'#fff0827a')
      if(ridge) {
        for(const sign of [-1,1])arrow([500+sign*82,-126,0],[500+sign*281,-146,0],cool)
        label([500,-166,0],'减压熔融',-135,85,warm)
        label([500,-350,0],'地幔上升',166,12,warm)
        label([230,-141,0],'板块分离',-68,77)
        label([518,-59,0],'新生洋壳',134,-71)
      }else{
        arrow([494,-93,0],[132,-93,0],cool)
        label([309,-93,0],small?'向西北':'太平洋板块向西北移动',-20,84)
        label([700,-189,0],'部分熔融',-177,24,warm)
        label([702,-353,0],'地幔热柱',-207,-5,warm)
        label([739,-71,0],'岩浆上升',107,-12,warm)
      }
    }
    if(ridge) {
      if(!inline)label([505,-46,265],'洋脊轴部',63,-101)
      if(map) {
        arrow([410,-74,181],[118,-110,181],cool)
        arrow([590,-74,181],[882,-110,181],cool)
        label([764,-98,195],'海底扩张',-2,104)
      }
    }else{
      halo([735,65,20],36,'#ff894ebf')
      const [a,b]=p(735,65,20)
      dot(a,b,2.5,'#ffe299')
      label([735,65,20],small?'活火山':'热点上方的活火山',45,-115,warm)
      label([350,17,249],'较老的火山岛',-58,-136)
      if(map) arrow([570,4,292],[259,4,419],cool)
    }
  }else if(id==='headward-erosion'||id==='step-pool'||id==='base-level'){
    const flowPos=(x,z)=>p(x,stream(id,x)+3,z)
    const length=id==='base-level'?602:980
    for(const z of inline?[0]:[16,46,76]){
      for(let i=0;i<13;i++){
        const x=(i*94+z*5+80*t)%length
        const pts=Array.from({length:7},(_,j)=>flowPos(min(length,x+3*j),z))
        stroke(pts,'#c9fbff',1.35,.83)
      }
    }
    const z=inline?0:53
    if(id==='headward-erosion'){
      arrow([32,26,z],[313,14,z],cool)
      arrow([556,90,z],[252,90,z],warm)
      label([101,26,z],'水流',-4,64)
      label([389,90,z],'陡坎退移',-57,-60,warm)
      label([439,-222,0],'冲刷潭',139,51)
    }else if(id==='step-pool'){
      label([230,stream(id,230),z],'陡坎',42,-85)
      label([294,stream(id,294)-39,0],'深潭',-63,85)
      label([513,stream(id,513),z],'跌水',91,-91)
      arrow([565,stream(id,565)+10,z],[734,stream(id,734)+10,z],cool)
    }else{
      arrow([148,-32,z],[303,-107,z],cool)
      if(!map){
        ctx.setLineDash([5,5])
        stroke([p(20,-198,0),p(987,-198,0)],warm,1.6)
        ctx.setLineDash([])
        label([202,-198,0],small?'基准面':'局部侵蚀基准面',-16,107,warm)
      }
      label([790,-198,inline?0:180],'水库水面',28,-121)
      label([227,-96,z],'河流',121,-56)
    }
  }else if(id==='continental-shelf') {
    label([336,-20,0],'大陆架',-41,-108)
    label([507,-32,0],'陆架坡折',80,-109)
    if(!map) {
      label([656,-175,0],'大陆坡',-131,61)
      label([880,-293,0],'深海盆地',56,-112)
    }
  }else{
    label([341,-16,map?159:0],'潟湖',-23,-128)
    label([537,22,map?100:0],'沙坝',76,inline?-79:70)
    label([794,0,210],'外海',51,-64)
    if(!inline) {
      arrow([652,2,288],[411,2,288],cool)
      label([532,0,287],'潮汐通道',-39,-132)
    }
  }
  ctx.font='500 '+size+'px "Microsoft YaHei",sans-serif'
  ctx.textBaseline='middle'
  const used=[]
  for(const [at,name,dx,dy,col] of tags) {
    const [x,y]=p(...at)
    const width=ctx.measureText(name).width
    const left=dx<0
    const tx=clamp(x+k*dx+(left?-width-9:9),6,w-width-6)
    let ty=clamp(y+k*dy,size,h-size)
    for(const other of used){
      if(tx<other.end+4 && tx+width>other.start-4 && abs(ty-other.y)<size*1.55)
        ty=clamp(other.y+(dy>0?1:-1)*size*1.65,size,h-size)
    }
    const edge=left?tx+width+5:tx-5
    const line=[[x,y],[x+(edge-x)*.65,ty],[edge,ty]]
    stroke(line,'#05111ae0',2)
    stroke(line,col,1,.9)
    dot(x,y,3,'#06202d')
    dot(x,y,1.95,col)
    ctx.shadowColor='#000';ctx.shadowBlur=5
    ctx.lineWidth=3.2;ctx.strokeStyle='#07151dc7';ctx.strokeText(name,tx,ty)
    ctx.fillStyle=col===warm?'#ffe6bd':'#f0fbff';ctx.fillText(name,tx,ty)
    ctx.shadowBlur=0
    used.push({start:tx,end:tx+width,y:ty})
  }
}
