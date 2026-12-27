// All lighting, stars, terrain and the lunar surface are drawn at runtime.
// Ground uses an orthographic projection of Natural Earth's land polygons.
const {sin,cos,abs,PI,exp,pow,sqrt,atan2,asin,min,max,floor}=Math
const D=PI/180
function randomStream(seed) {
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
const rand=randomStream(3201)
const noiseField=Float32Array.from({length:256*256},()=>rand())
const mix=(a,b,t)=>a+(b-a)*t
function noise(x,y) {
  const i=floor(x),j=floor(y)
  const left=i&255,right=(i+1)&255,top=(j&255)<<8,bottom=((j+1)&255)<<8
  const a=(x-i), b=(y-j)
  const u=a*a*(3-2*a),v=b*b*(3-2*b)
  return mix(mix(noiseField[top+left],noiseField[top+right],u),
    mix(noiseField[bottom+left],noiseField[bottom+right],u),v)
}
function rough(x,y) {
  return .42*noise(x,y)+.25*noise(2.1*x+113,2.1*y)+.15*noise(4.3*x,4.3*y)+.10*noise(9.6*x,9.6*y)+.08*noise(20*x,20*y)
}
function bloom (ctx,x,y,r,color,opacity) {
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'rgba('+color+','+opacity+')')
  g.addColorStop(.25,'rgba('+color+','+opacity*.35+')')
  g.addColorStop(1,'rgba('+color+',0)')
  ctx.fillStyle=g
  ctx.fillRect(x-r,y-r,2*r,2*r)
}

export function drawSky (canvas) {
  const {width:w,height:h}=canvas
  const ctx=canvas.getContext('2d')
  const rnd=randomStream(2218)
  const scale=min(1.8,max(.85,w/1400))
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<w*h*.0015;i++){
    const x=rnd()*w,y=rnd()*h
    const b=pow(rnd(),7)
    const color=i%7===0?'255,222,186':'185,218,255'
    const r=(.34+b*.75)*scale
    ctx.fillStyle='rgba('+color+','+(.12+rnd()*.51)+')'
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill()
    if(b>.91) bloom(ctx,x,y,6*r,color,.4)
  }
  for(let i=0;i<7;i++){
    const x=rnd()*w,y=(.14+rnd()*.49)*h
    const r=(rnd()+.75)*scale
    if (x>.34*w && x<.66*w && y>.18*h) continue
    const color='168,209,255'
    bloom(ctx,x,y,13*r,color,.19)
    bloom(ctx,x,y,4*r,color,.52)
    ctx.fillStyle='#ebf3ff'
    ctx.beginPath();ctx.arc(x,y,r*.84,0,PI*2);ctx.fill()
    ctx.fillStyle='rgba(155,212,255,.42)'
    ctx.fillRect(x-5*r,y-.5,10*r,1)
    ctx.fillRect(x-.5,y-5*r,1,10*r)
  }
}

export function drawMoon (canvas) {
  const ctx=canvas.getContext('2d')
  const size=canvas.width
  const pixels=ctx.createImageData(size,size),data=pixels.data
  const rnd=randomStream(298)
  for(let j=0;j<size;j++) for(let i=0;i<size;i++){
    const x=i*2/size-1,y=j*2/size-1
    const depth=1-x*x-y*y
    if(depth<=0) continue
    const z=sqrt(depth)
    const p=x*5+3.8*z,q=y*5-z*1.9
    const albedo=rough(p,q)
    const basins=rough(p*1.6,q*1.6)
    const crater=rough(p*13,q*13)
    const fine=rough(p*35,q*35)
    const shadow=max(0,-.72*x+.48*y+.39*z+(crater-.5)*.16)
    const terrain=albedo*.36+basins*.24+(crater-.5)*.45+(fine-.5)*.31
    const level = max(.17,min(1.4,terrain*1.6+.52+(albedo<.47&&basins<.58?-.38:0)))
    const a=shadow**.55*level*220
    const t=(i+size*j)*4
    data[t]=9+a
    data[t+1]=14+a*1.025
    data[t+2]=26+a*1.09
    data[t+3]=255
  }
  ctx.putImageData(pixels,0,0)
  ctx.beginPath();ctx.arc(size/2,size/2,size/2,0,PI*2);ctx.clip()
  for(let i=0;i<2100;i++){
    const x=rnd()-.5,y=rnd()-.5
    const r=1+17*rnd()**8
    if(x*x+y*y>.24||.72*x-.48*y>.10) continue
    ctx.fillStyle='rgba(5,18,44,.16)'
    ctx.beginPath();ctx.ellipse((x+.5)*size,(y+.5)*size,r*(1-abs(x)),r*(1-abs(y)),0,0,PI*2);ctx.fill()
    ctx.strokeStyle='rgba(255,255,255,.35)'
    ctx.beginPath();ctx.arc((x+.5)*size,(y+.5)*size,r*.8,-1.48,.45);ctx.stroke()
  }
}

function landMask ({arcs,objects,transform}) {
  const canvas=document.createElement('canvas')
  const w=canvas.width=3600,h=canvas.height=1800
  const ctx=canvas.getContext('2d')
  const {scale,translate}=transform
  const points=arcs.map(arc=>{
    let x=0,y=0
    return arc.map(([dx,dy])=>[(180+translate[0]+(x+=dx)*scale[0])*10,(90-translate[1]-(y+=dy)*scale[1])*10])
  })
  for(const polygon of objects.land.geometries[0].arcs) {
    ctx.beginPath()
    for(const ring of polygon) {
      let first=true
      for(const id of ring) {
        const arc=id<0 ? points[~id].toReversed() : points[id]
        for(const [x,y] of arc) {
          if(first)ctx.moveTo(x,y)
          else ctx.lineTo(x,y)
          first=false
        }
      }
      ctx.closePath()
    }
    ctx.fill('evenodd')
  }
  const raster=ctx.getImageData(0,0,w,h).data
  return (lon,lat)=>raster[(floor((90-lat)*10)*w+floor((lon+540)%360*10))*4+3]/255
}

export function createSurface (canvas,world) {
  const ctx=canvas.getContext('2d')
  const mask=landMask(world)
  return function draw (horizon,phone) {
    const {width:w,height:h}=canvas
    const r=max(.87*w,min(1.08*w,2.1*h)), oy=h*horizon+r, ox=w/2
    const cLat=30.4-asin(1-.115*h/r)/D, cLon=phone?119:109
    const A=cos(D*cLat), B=sin(D*cLat)
    const project = (lon,lat)=>{
      const angle=lat*D, delta=(lon-cLon)*D
      return [ox+r*cos(angle)*sin(delta),oy-r*(sin(angle)*A-cos(angle)*cos(delta)*B)]
    }
    const im=ctx.createImageData(w,h)
    const buf=im.data
    const rnd=randomStream(316)
    const atmosphere=phone?1.6:1
    for(let i=0;i<w;i++){
      const px=(i-ox)/r
      const rim=oy-r*sqrt(1-px*px)
      const offset=(i/w-.46)
      const glow=exp(-offset*offset*22)
      const hotspot=exp(-offset*offset*210)
      const scatter=exp(-offset*offset*900)
      const tone=.51+.49*glow
      for(let j=floor(h*.14);j<h;j++){
        const d=(rim-j)/h/atmosphere
        const id=(j*w+i)*4
        if(d>0) {
          const edge=exp(-d*390)
          const middle=exp(-d*100)*tone
          const air=exp(-d*25)*tone
          const flare=exp(-d*56)*hotspot
          const outer=exp(-d*10)*tone
          if(outer<.005) continue
          const jitter=rnd()*1.4
          buf[id]=jitter+edge*(100+90*glow)+47*middle+air*4+flare*120+outer*4
          buf[id+1]=jitter+edge*131+middle*119+air*39+flare*116+outer*20
          buf[id+2]=jitter+edge*88+middle*185+air*135+flare*103+outer*63
          buf[id+3]=255*min(1,outer*3.6)
          continue
        }
        const py=(oy-j)/r,z=sqrt(max(0,1-px*px-py*py))
        const lat=asin(py*A+z*B)/D
        const lon=atan2(px,z*A-py*B)/D+cLon
        const land=mask(lon,lat)
        const xx=lon*.89,yy=lat*.84
        const swirl=noise(xx*.33,yy*.33)*2.5
        const clouds=rough(xx+swirl,yy+swirl)
        const texture=rough(xx*2.8,yy*2.8)
        const sea=.4+texture*.85
        const mist=max(0,(clouds-.45)*2.5)
        const height=mist*(.3+texture*1.1)+texture*land*.13
        const horizonGlow=exp(d*28)*tone
        const lum=(.32+.68*glow)*exp(d*8)
        const peak=exp(d*95)*hotspot
        const edge=exp(d*370)
        const sparkle=scatter*exp(d*12)*sea*.6
        const blue=(.1+.9*height)*lum+sparkle
        const grain=rnd()*3
        buf[id]=grain+1.5+blue*124+horizonGlow*8+peak*144+166*edge
        buf[id+1]=grain+4+blue*157+horizonGlow*52+peak*140+150*edge
        buf[id+2]=grain+11+blue*195+horizonGlow*156+peak*151+140*edge+lum*15
        buf[id+3]=255
      }
    }
    ctx.putImageData(im,0,0)
    ctx.save()
    ctx.globalCompositeOperation='lighter'
    ctx.beginPath();ctx.arc(ox,oy,r,0,2*PI);ctx.clip()
    // Illustrative city glows. These are simulated lights, not a population map.
    const cities = [
      [121.5,31.3,1.7],[120.2,30.3,1.15],[118.8,32,1.1],[120.6,31.3,1.1],
      [121.55,29.87,.86],[120.7,28,.63],[118,24.5,.8],[119.35,26,.85],
      [117.3,31.85,.88],[116.4,39.9,1.54],[117.2,39.1,1.1],[111.6,40.8,.5],
      [114.5,38,.8],[117,36.7,1.0],[120.4,36.1,1.0],[114.3,30.6,1.5],
      [113.6,34.7,1.02],[112.9,28.2,1.0],[115.9,28.7,.68],[109,34.3,1.12],
      [104,30.65,1.36],[106.6,29.6,1.25],[102.7,25,.8],[106.7,26.65,.72],
      [113.3,23.1,1.6],[114.1,22.6,1.3],[114.2,22.27,1.3],[108.4,22.8,.6],
      [121.5,25.1,.97],[120.3,22.6,.7],[126.98,37.6,1.42],[129,35.1,.94],
      [123.4,41.8,1.1],[126.6,45.7,.89],[121.6,38.95,.7],[135.5,34.7,1.4],
      [139.7,35.7,1.7],[130.4,33.6,.91],[136.9,35.2,.91],[84,28,.33],
      [100,13.8,1.5],[105.8,21,.91],[89,23.8,.93],[90.4,23.8,1.32],
      [77.2,28.6,1.8],[75.8,26.9,.91],[80.9,26.8,.94],[74.4,31.6,1.42],
      [72.6,23.1,.97],[72.8,19.1,1.3],[88.35,22.56,1.3],[78.5,17.4,1.1],
      [85.1,25.6,.96],[67,24.9,1.23],[69.25,41.3,1.1],[74.6,42.9,.64]
    ]
    const warm='255,147,49', bright='255,214,138'
    const sc=max(.64,w/1510)
    for (const [lon,lat,size] of cities) {
      const [x,y]=project(lon,lat)
      const distance=(1-(oy-y)/r)
      if(y>h+50 || x<-50 || x>w+50 || lat>cLat+90-1) continue
      const visibility=min(1,distance*17+.16)*(phone?.46:1)
      ctx.save()
      ctx.translate(x,y);ctx.rotate((x-ox)/r); ctx.scale(1,.45)
      bloom(ctx,0,0,46*size*sc,warm,.22*visibility)
      bloom(ctx,0,0,15*size*sc,bright,.3*visibility)
      ctx.restore()
      for(let j=0;j<540;j++){
        const t=rnd()*PI*2, dist=size*(.08+rnd()*rnd()*2.75)
        const a=lon+dist*cos(t), b=lat+dist*sin(t)
        if(!mask(a,b)) continue
        const [px,py]=project(a,b)
        const width=(.67+rnd()*.72)*sc
        ctx.fillStyle='rgba('+(rnd()<.4?bright:warm)+','+(rnd()*.76*visibility)+')'
        ctx.fillRect(px,py,width,.68*width)
      }
      for(let a=0;a<21;a++){
        const th=rnd()*2*PI,len=size*(.27+pow(rnd(),2)*2.8)
        const ux=cos(th),uy=sin(th)
        const m=23*len
        for(let k=0;k<m;k++){
          const t=k/m, drift=sin(t*8+th*2)*.115+rnd()*.18
          const u=lon+ux*t*len+drift
          const v=lat+uy*t*len+drift
          if(!mask(u,v)||v>cLat+89.9) continue
          const [p,q]=project(u,v)
          const intensity=.15+.8*rnd()
          const power=visibility*.77*(1-.8*t)*intensity
          ctx.fillStyle='rgba('+(rnd()>.82?bright:warm)+','+power+')'
          const width=(.39+rnd()*.97)*sc
          ctx.fillRect(p,q,width,width*.59)
          if (rnd()>.89) bloom(ctx,p,q,width*4,warm,power*.37)
        }
      }
    }
    for(let i=0;i<24000;i++){
      const a=68+rnd()*75, b=21+rnd()*23
      if(!mask(a,b)||noise(a*.68,b*.61)<.57) continue
      const [px,py]=project(a,b)
      const width=(.59+rnd()*.98)*sc
      ctx.fillStyle='rgba('+(rnd()<.17?bright:warm)+','+rnd()*.6+')'
      ctx.fillRect(px,py,width,.75*width)
    }
    ctx.restore()
    const [x,y]=project(120.6,30.4)
    return [x/w,y/h]
  }
}
