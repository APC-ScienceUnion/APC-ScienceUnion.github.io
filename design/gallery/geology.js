// Original conceptual sections. Lengths are in diagram units, not measured depths.
const {sin,cos,exp,abs,max,min,hypot,floor}=Math
const sat=x=>max(0,min(1,x))
const bell=x=>exp(-x*x)
const mix=(a,b,t)=>a+(b-a)*t
const blend=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
const smooth=t=>t*t*(3-2*t)
const ramp=(a,b,x)=>smooth(sat((x-a)/(b-a)))
const grain=new Float32Array(65536)
let seed=3408
for(let i=0;i<grain.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  grain[i]=seed/2147483648-1
}
function noise(x,y){
  const ix=floor(x),iy=floor(y),n=ix+iy*256
  const u=smooth(x-ix),v=smooth(y-iy)
  return mix(mix(grain[n&65535],grain[(n+1)&65535],u),mix(grain[(n+256)&65535],grain[(n+257)&65535],u),v)
}
const fractal=(x,y)=>noise(x,y)+.52*noise(2.1*x,2.1*y)+.27*noise(4.3*x,4.3*y)+.145*noise(9.5*x,9.5*y)+.08*noise(19*x,19*y)
const light=(rgb,f)=>[rgb[0]*f,rgb[1]*f,rgb[2]*f]
const grainAt=(x,y)=>noise(x*.62,y*.56)
const islands=[[99,347,62,43],[211,301,66,51],[353,249,85,55],[485,190,89,61],[553,153,69,54],[735,20,164,108],[808,100,99,68]]
function hawaii(x,z) {
  const n=fractal(x*.044,z*.044)
  let h=0
  for(const [cx,cz,r,peak] of islands) {
    const d=hypot(x-cx,(z-cz)*1.07)/r
    if(d>1.22) continue
    const t=Math.atan2(z-cz,x-cx)
    const ridges=abs(sin(10*t+1.7*n))*.088+sin(4*t)*.094+.17*n
    const slope=sat(d*(1+ridges*ramp(.05,.54,d)))
    h=max(h,peak*(1-slope**1.34)**1.38)
  }
  // Summit depression on the youngest shield, with a broad submarine apron.
  return h-34-9*bell(hypot(x-735,z-20)/9)+n*3.3
}
function seafloor(x,z) {
  const n=fractal(x/30,z/30)
  const d=abs(x-500-15*sin(z/94)-4*n)
  return -127+78*exp(-d/192)+2.3*cos(d*.15+2*fractal(x/115,z/100))*ramp(0,60,d)+n*5+9*bell(d/8)
}
function shelf(x,z) {
  const n=fractal(x*.022,z*.022)
  const d=x+50*sin(z*.014)+13*n
  return -10+(76+22*n)*ramp(244,30,d)-d*.033-252*ramp(492,782,d)+n*3.5
}
function lagoon(x,z) {
  const n=fractal(x*.025,z*.025)
  const offset=x+55*cos(z*.01)+11*n
  const barrier=67*bell((offset-542)/73)*ramp(0,60,abs(z-287))
  return -42+95*ramp(230,30,offset)+barrier-188*ramp(612,954,offset)+n*6
}

function coast(topography,ridge) {
  return (x,z)=>{
    const y=topography(x,z)
    const n=grainAt(x,z)
    if(ridge) {
      // The ridge is entirely submerged. Remove seawater so the spreading axis is legible.
      const dx=(topography(x+2,z)-y)*.7,dz=(topography(x,z+2)-y)*.7
      const face=.79+(.43+.62*dx-.37*dz)/hypot(dx,dz,1)+n*.1
      const basalt=blend([28,54,76],[86,169,178],ramp(-129,-59,y))
      const fault=bell((x-500-15*sin(z/94))/3.4)
      return [y,...light(blend(basalt,[254,134,63],fault),face)]
    }
    if(y<0) {
      // Light attenuation and wave glints over the bathymetric relief.
      const ripple=fractal(.037*x,.27*z)
      const foam=bell((y+2+n*2)/3)
      const sparkle=max(0,ripple-.59)**3*94+foam*106
      const shallow=exp(y/29)
      const far=.64+.37*z/460
      return [0,10+sparkle*.87+shallow*17,39+140*shallow*far+sparkle+14*ripple,
        75+120*shallow*far+sparkle+18*ripple]
    }
    const dx=(topography(x+1,z)-y)*1.8, dz=(topography(x,z+1)-y)*1.8
    const normal=(.75+.75*dx-.48*dz)/hypot(dx,dz,1)
    let base=blend([205,190,141],[65,117,82],ramp(0,6,y+n))
    base=blend(base,[83,72,66],ramp(18,53,y+n*9))
    return [y,...light(base,.7+.61*normal+.24*n)]
  }
}
function waterColor(x,d,z) {
  const glow=exp(-d/46)
  const side=fractal(x*.015+z/30,d*.04)
  const caustic=glow*(10*side+8*sin(d*1.93+side))
  return [9+glow*8,36+glow*95+caustic,72+glow*103+caustic]
}

function geology(ridge) {
  const height=ridge?seafloor:hawaii
  function cut(x,y,z) {
    const d=-y
    const n=grainAt(x+z,y),m=fractal(x/39+z/47,y/26)
    const floor=-height(x,z)
    if(d<floor) return waterColor(x,d,z)
    const axis=ridge?500+15*sin(z/94):732
    const dx=x-axis
    const crust=(ridge?floor:34)+21+3*m
    const base=ridge?crust+9+95*ramp(12,515,abs(dx)):143+5*m+8*cos(x/176)
    const vein=sin(y*.79+4*fractal((x+z)/38,y/11))
    if(d<crust) {
      const c=d<35?[72,68,65]:[96,106,111]
      return light(c,.9+.17*m+.28*n+.13*vein)
    }
    if(d<base) {
      const seam=3*bell((base-d)/3)
      return light([41,49,58],1+.16*m+.2*n+.05*vein+.22*seam)
    }
    // Temperature anomaly in mostly solid material. Melt sites are drawn separately.
    const deep=sat((d-base)/320)
    const f=fractal((x+z)/110+deep*.5,d/58)+n*.08
    const channel=ridge?170+deep*160:58+116*exp(-((d-base)/64))
    const offset=dx+8*f+(ridge?0:18*sin(d/74))
    const heat=bell(offset/channel)*(ridge?.71:.96)
    const mantle=blend([62,41,55],[121,50,38],deep*.89+.1*f)
    const warm=blend(mantle,[230,82,29],heat)
    return light(blend(warm,[254,162,62],heat**3),1+.09*m+.08*n+.06*f)
  }
  return {surface:coast(height,ridge),cut}
}
function margin(barrier) {
  const height=barrier?lagoon:shelf
  function cut(x,y,z) {
    const floor=height(x,z)
    if(y>floor)return waterColor(x,-y,z)
    const n=fractal((x+z)/60,y/32),g=grainAt(x+z,y)
    const thick=floor-y
    const bands=cos((thick*.7-y*.3)*.23+n*1.3)
    const rock=blend([167,132,90],[48,47,55],ramp(0,208,thick))
    return light(rock,1+.08*n+.18*g+.1*bands)
  }
  return {surface:coast(height,false),cut}
}

// Longitudinal half-valley. The visible cut follows the river centreline at z=0.
export function stream (kind,x) {
  if(kind==='base-level')return max(-198,45-315*(1-exp(-x/380)))
  if(kind==='step-pool')return 28-.037*x-77*(ramp(204,251,x)+ramp(485,526,x)+ramp(763,806,x))
  return 20-x*.042-210*ramp(380,427,x)
}
function valley(kind) {
  const base=kind==='base-level',pool=kind==='step-pool'
  const falls=base?[]:pool?[230,507,786]:[406]
  function profile(x,z) {
    const s=stream(kind,x),n=fractal(x/51,z/51)
    const along=pool?11*sin(x/39):27*cos(x/95)
    const shore=138+along+13*n+(base?390*ramp(510,880,x):0)
    const plunge=falls.reduce((v,a)=>v+(pool?36:56)*bell((x-a-68)/55),0)
    const baseDepth=base?16+89*ramp(534,1000,x):18
    const depth=baseDepth+plunge+3*n
    const bed=s-depth+depth*ramp(shore-42,shore,z)
    const cliffs=ramp(shore-12,shore+150,z)
    const relief=cliffs*(57+16*n+z*.075+stream(kind,x+47*sin(z/66)+8*n)-s)
    return [s,bed+relief]
  }
  function surface (x,z) {
    const [s,y]=profile(x,z)
    const n=fractal(x*.052,z*.042),g=grainAt(x,z)
    if(y<=s) {
      const foam=falls.reduce((v,a)=>max(v,bell((x-a-18)/42)),0)
      const sparkle=fractal(x*.15,z*.025)
      const color=blend([11,65,81],[44,155,165],sat((y-s+60)/60))
      const water=blend(color,[216,248,244],sat(.7*foam+.29*foam*sparkle+.1*sparkle))
      return [s,...light(water,1+g*.1+.08*n)]
    }
    const dx=profile(x+1,z)[1]-y,dz=profile(x,z+1)[1]-y
    const f=1/hypot(dx,dz,1)
    const lightness=.66+(.45+.4*dx-.35*dz)*f+.12*g
    const hillside=blend([137,112,86],[64,102,64],ramp(.35,.86,f+n*.16))
    return [y,...light(hillside,lightness)]
  }
  function cut(x,y,z) {
    const [s,bed]=profile(x,z)
    if(y>=bed) return waterColor(x,s-y,z)
    const n=fractal((x+z)/67,y/37)
    const band=y+.024*x+7*sin(x/114)+n*2
    const shade=.86+.12*sin(band*.45)+.1*n+.2*grainAt(x+z,y)
    const col=blend([149,115,84],[53,54,62],ramp(0,270,bed-y))
    return light(col,shade*(band>-45?1.23:1))
  }
  return {surface,cut}
}

export const models = {
  'headward-erosion':{make:()=>valley('headward-erosion'),title:'瀑布后退',note:'河流向下游流动，瀑布下方的冲刷和崖壁崩落却使陡坎向上游迁移。模型用两支反向箭头区分水流和陡坎退移。'},
  'step-pool':{make:()=>valley('step-pool'),title:'山溪阶潭',note:'山溪中相对稳定的巨砾或基岩可构成陡坎，水流跌入下游的深潭。沿河床纵剖面，陡坎和平缓的潭段交替出现。'},
  'base-level':{make:()=>valley('base-level'),title:'局部侵蚀基准面',note:'河流汇入湖泊或水库时，受纳水面的高度影响上游河道能够下切到的深度。图中的水平虚线表示这一局部基准面。'},
  'mantle-plume':{make:()=>geology(false),title:'夏威夷热点',note:'在热点模型中，高温地幔岩石以固态为主，缓慢上涌。浅部的岩石发生部分熔融，岩浆上升形成火山。太平洋板块向西北移动，带走较老的火山，留下岛链。',source:['USGS · 夏威夷火山的演化','https://www.usgs.gov/observatories/hvo/evolution-hawaiian-volcanoes']},
  'mid-ocean-ridge':{make:()=>geology(true),title:'洋脊扩张',note:'两侧板块分离，下面的地幔随之上升。压力减小使部分岩石熔融，岩浆向脊轴汇聚、冷却，形成新的洋壳。这里移去了海水，便于观察脊轴。',source:['WHOI · 洋中脊','https://www.whoi.edu/ocean-learning-hub/ocean-topics/how-the-ocean-works/seafloor-below/mid-ocean-ridges/']},
  'continental-shelf':{make:()=>margin(false),title:'大陆边缘',source:['NOAA · 海底地貌','https://repository.library.noaa.gov/view/noaa/34929/noaa_34929_DS1.pdf#page=20'],note:'沿海岸向外，浅缓的大陆架延伸至陆架坡折。越过坡折，海底坡度增大，进入大陆坡。'},
  'lagoon':{make:()=>margin(true),title:'沙坝潟湖',source:['NOAA · 障壁岛','https://oceanservice.noaa.gov/facts/barrier-islands.html'],note:'沙坝将岸边浅水与外海隔开。切到俯视图，可以看到海水通过沙坝间的潮汐通道进出潟湖。'}
}
