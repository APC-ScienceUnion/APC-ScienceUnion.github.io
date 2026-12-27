// Local SVG cross-sections and animated flow lines. No external graphics.
const ice='#96efff', fire='#ffae6a', mint='#95f0ce'
const each=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const shape=(d,fill='none',edge='none',w=1,extra='')=>`<path d="${d}" fill="${fill}" stroke="${edge}" stroke-width="${w}" ${extra}/>`
const line=(d,color=ice,w=1.2,extra='')=>shape(d,'none',color,w,extra)
const circle=(x,y,r,fill,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`
const ellipse=(x,y,a,b,fill,extra='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" ${extra}/>`
const text=(x,y,label,align='middle')=>`<text x="${x}" y="${y}" text-anchor="${align}">${label}</text>`
function callout(x,y,dx,dy,label,col=ice) {
  const k=dx<0?-1:1
  return circle(x,y,3,col)+line(`M${x} ${y} l${dx*.55} ${dy} h${dx*.45}`,col,1.2)+text(x+dx+6*k,y+dy+5,label,dx<0?'end':'start')
}
function flow(d,col=ice,w=2) {
  return line(d,col,w,'opacity=".42" marker-end="url(#tip)"')+line(d,col,w,'class="moving"')
}
function gradient(id,colors,vertical=true) {
  return `<linearGradient id="${id}" x2="${vertical?0:1}" y2="${vertical?1:0}">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
}
const defs=`<defs>
  ${gradient('sea',['#43bbcc','#146387','#0f395a','#051d31'])}
  ${gradient('land',['#97c39d','#366361','#183f48','#0c2735'])}
  ${gradient('basalt',['#779598','#294052','#182433','#0f1d2b'])}
  ${gradient('sky',['#0a1a3300','#245487','#f88265','#ffcf7e'])}
  <radialGradient id="flare"><stop stop-color="#ffe693"/><stop offset=".28" stop-color="#ff7426" stop-opacity=".74"/><stop offset="1" stop-color="#ff4215" stop-opacity="0"/></radialGradient>
  <pattern id="ripple" patternUnits="userSpaceOnUse" width="54" height="13"><path d="M2 2h19M12 7h30M36 3h8" fill="none" stroke="#bdfcff" opacity=".19"/></pattern>
  <filter id="grain" x="0%" y="0%" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".17 .3" numOctaves="4" seed="8"/>
    <feColorMatrix type="saturate" values="0"/>
  </filter>
  <pattern id="stone" patternUnits="userSpaceOnUse" width="600" height="520"><rect width="600" height="520" opacity=".34" filter="url(#grain)"/></pattern>
  <marker id="tip" markerWidth="7" markerHeight="7" refX="5.5" refY="3" orient="auto"><path d="M0 0L6 3 0 6 1.8 3Z" fill="#e5fcff"/></marker>
</defs>`
const sea='url(#sea)', land='url(#land)', rock='url(#basalt)', glow='url(#flare)'
const texture=(d,fill,material='stone')=>shape(d,fill)+shape(d,`url(#${material})`)
const water=(d)=>texture(d,sea,'ripple')
const ground=(d)=>texture(d,land)
function layer(d,depth=12) {
  return each(depth,i=>line(d,'#ffd991',.85,`opacity=".21" transform="translate(0 ${i*11})"`))
}

// Paths are sampled from the same functions as their arrows and labels.
const pathThrough = points => 'M'+points.map(p=>p.join(' ')).join('L')
const curve = (n,f) => pathThrough(Array.from({length:n+1},(_,i)=>f(i/n)))
const dash = 'stroke-dasharray="4 6"'
function tide () {
  const level=q=>[98+404*q,113+38*Math.cos(4*Math.PI*q)]
  const tideLine=curve(160,level)
  // The curve is a single harmonic at one station. The plan below is spatial.
  const edge=(x,side)=>326+side*(16+96*((500-x)/421)**1.6)
  const bank=s=>curve(80,u=>[79+421*u,edge(79+421*u,s)])
  const waterway=bank(-1)+'L'+curve(80,u=>[500-421*u,edge(500-421*u,1)]).slice(1)+'Z'
  return line('M92 165V52M92 113H523',ice,1.2,'marker-end="url(#tip)"')+
    text(62,80,'潮位')+text(501,141,'时间')+
    each(4,i=>line('M'+(199+i*101)+' 76v74','#6ca9c3',.8,dash))+
    shape(tideLine+'V167H98Z','#51d3ef17')+line(tideLine,ice,2.7)+
    circle(...level(.25),4,'#ffe4ab')+text(199,59,'高潮')+
    circle(...level(.5),4,'#ffe4ab')+text(300,176,'低潮')+
    (matchMedia('(prefers-reduced-motion: reduce)').matches?'':'<circle r="4.5" fill="#fff9cc"><animateMotion dur="12s" repeatCount="indefinite" path="'+tideLine+'"/></circle>')+
    ground(bank(-1)+'V283Q298 208 79 187Z')+
    ground(bank(1)+'V367Q286 445 79 454Z')+
    water(waterway)+line(bank(1),mint)+line(bank(-1),mint)+
    each(6,i=>{
      const x=115+i*54
      return line('M'+x+' '+edge(x,-1)+' Q'+(x+25)+' 326 '+x+' '+edge(x,1),'#defaff',1.6,'opacity=".65"')
    })+
    flow('M122 326H461','#fff',2.4)+text(145,300,'外海')+text(301,313,'涨潮方向')+
    callout(391,330,35,-78,'涌潮前缘')+text(434,409,'河口收窄')
}

function ekman () {
  // Ideal constant-eddy-viscosity solution. Positive depth is in Ekman depth units.
  const velocity=q=>[281+167*Math.exp(-q)*Math.cos(q-Math.PI/4),268+167*Math.exp(-q)*Math.sin(q-Math.PI/4)]
  const tip=velocity(0)
  return each(3,i=>circle(281,268,55*(i+1),'none','stroke="#5e8fa3" opacity=".45" '+dash))+
    line('M281 64V412M135 268H511','#6399ad',1,dash)+
    flow('M160 264V92',fire,2.4)+text(160,77,'风向')+
    line(curve(100,q=>velocity(q*4.7)),ice,1.2,'opacity=".7"')+
    each(8,i=>line(pathThrough([[281,268],velocity(i*.39)]),ice,1.8,'marker-end="url(#tip)"'))+
    line('M281 206A62 62 0 0 1 324.8 224.2',fire,1.7)+text(311,196,'45°')+
    circle(...tip,3,ice)+text(418,133,'表层流速')+
    flow('M282 268H510',mint,3)+text(462,298,'净输送')+
    callout(...velocity(1.56),-82,85,'深层流速')+text(304,437,'水深增加，流速减小并向右偏转')
}

function isobars () {
  return each(6,i=>{
    const x=102+78*i
    return line('M'+x+' 123V395',i<3?fire:ice,1.7)+text(x,104,String(1020-4*i))
  })+text(297,60,'等压线 / hPa')+text(138,171,'高压')+text(454,171,'低压')+
    line('M258 265h13v-13',mint,1.3)+circle(258,252,4,mint)+
    line('M258 252H438',mint,3,'marker-end="url(#tip)"')+
    text(353,233,'气压梯度力')+text(300,433,'同一高度，方向垂直于等压线')
}

function pillars () {
  // Equal source and observer heights place all specular points at the midpoint.
  return line('M61 390H539','#91a8c5')+
    ellipse(103,169,19,125,glow,'opacity=".8"')+
    line('M103 71V268','#ffd068',1.6)+
    each(3,i=>{
      const y=213+46*i
      return line('M103 351L300 '+y+' 497 351','#ffd899',1.2)+
        line('M300 '+y+'L497 351','#fff2ab',2,'class="moving"')+
        line('M285 '+y+'h30',ice,4)+
        line('M300 '+(y-31)+'v68',ice,.9,dash)+
        line('M300 '+y+'L103 '+(2*y-351),ice,1,dash)+circle(103,2*y-351,3,'#fff7ad')
    })+line('M103 351V390M497 351V390',ice,3)+
    circle(103,351,31,glow)+circle(103,351,7,'#ffe6ae')+
    ellipse(497,351,13,6,'none','stroke="#a2edff" stroke-width="2"')+circle(497,351,4,ice)+
    text(101,417,'光源')+text(495,417,'观察者')+
    callout(312,213,69,-47,'水平片状冰晶')+
    text(414,263,'反射光')+text(118,51,'灯柱虚像')+text(239,112,'视线反向延长')+
    text(151,287,'入射光')
}

const horizon=water('M65 232Q180 226 302 232T535 232V421H65Z')
const coast=ground('M65 218L106 158 155 203 179 193 248 255 313 410H65Z')
function marine (kind) {
  if (kind==='thermocline') return water('M65 105Q180 100 302 105T535 105V421H65Z')+
    shape('M65 104H535V190H65Z','#ffa75666')+
    shape('M65 190H535V294H65Z','#6fcedb57')+
    each(2,i=>line('M65 '+(190+i*104)+'H535','#ffffff',1,'stroke-dasharray="4 6"'))+
    line('M65 101V423',ice,1.8,'marker-end="url(#tip)"')+text(46,260,'深')+text(46,281,'度')+line('M65 82H526',fire,2,'marker-end="url(#tip)"')+text(295,66,'水温升高')+
    line('M432 105C432 171 427 182 406 190C358 209 275 258 199 294C167 309 164 387 159 421','#ffdca2',4)+
    circle(292,246,6,'#fff4bb','class="hot"')+text(213,151,'表层暖水')+text(387,246,'温跃层')+text(348,371,'深层冷水')
  if (kind==='rip') return water('M74 90H526V405H74Z')+
    ground('M74 350Q182 314 292 374T526 349V427H74Z')+
    each(4,i=>line('M80 0Q154 -25 240 4M353 4Q430 18 520 0','#c3ffff',2.7,`transform="translate(0 ${215+i*30})"`))+
    flow('M128 149V254Q130 307 218 309C280 310 289 251 289 179Q289 122 224 115',ice,3)+flow('M457 153V277Q456 320 374 328C306 333 309 229 309 179Q309 122 372 115',ice,3)+
    text(300,92,'离岸流扩散')+text(475,135,'向岸浪')+text(184,400,'海滩')
  if (kind==='ekman') return ekman()
  if (kind==='wind') return horizon+coast+
    each(3,i=>flow(`M${143+i*37} ${96+i*39}Q245 ${89+i*36} 487 ${121+i*36}`,ice))+
    flow('M269 256H495',mint,3)+flow('M432 378Q290 374 278 279',ice,3)+
    text(345,77,'离岸风')+text(420,352,'冷水上涌')+text(130,300,'陆地')
  return horizon+coast+circle(140,98,48,glow)+circle(140,98,20,'#ffdc8e')+
    flow('M215 211C180 133 268 100 387 129',fire,3)+flow('M391 130Q450 148 413 206',ice,3)+
    flow('M407 213H224',ice,3)+text(296,96,'高空回流')+text(311,195,'海风')+
    text(145,287,'陆地升温快')+text(402,300,'海水升温慢')
}

const river=ground('M61 105H539V423H61Z')
function rivers (kind) {
  if(kind==='capture') return river+
    line('M354 116Q297 229 334 400','#dfd994',2,'stroke-dasharray="6 6"')+
    line('M130 115Q235 180 218 281T159 405',ice,14)+
    line('M477 123Q457 193 392 203T222 282',ice,9)+
    line('M400 207Q383 249 435 284T460 404','#99c7ce',4,'stroke-dasharray="6 10"')+
    flow('M467 130Q446 193 387 208T239 268','#fff',3)+
    flow('M205 293Q190 347 163 389',ice,3)+callout(391,208,-65,-40,'袭夺弯')+text(425,355,'原河道')+text(129,294,'袭夺河')
  return river+water('M64 127Q236 99 329 201T537 246V318Q439 367 333 282T64 365Z')+
    each(32,i=>{
      const x=116+Math.sin(i*1.8)*45+(i%6)*21, y=186+(i*37)%79
      return shape(`M${x} ${y}l16 -5 10 12 -17 9 -10 -5Z`,i%3?'#dbedf5':'#a2c5ed','#6598b1')
    })+each(7,i=>shape(`M${297+i*5} ${197+i*10}l22 -8 8 10 -21 12Z`,'#f4faff','#6598b1'))+
    flow('M107 294L281 245',ice,3)+callout(322,224,51,-58,'冰坝')+text(144,142,'上游壅水')+text(445,298,'下游')
}

function weather (kind) {
  if(kind==='pair') {
    const vortex=(x,y)=>`<g transform="translate(${x} ${y})"><g class="turn">
      ${each(12,i=>line('M10 0Q24 67 -85 84Q-12 65 10 0',ice,i%2?4:2,`opacity="${i%3?.68:.95}" transform="rotate(${i*30})"`))}
      ${circle(0,0,8,'#1b3a58')}</g></g>`
    return '<g class="binary">'+vortex(185,213)+vortex(415,314)+'</g>'+flow('M432 181Q328 75 199 125',fire,3)+
      flow('M169 340Q254 446 406 399',fire,3)+text(300,87,'相互绕转')+circle(300,264,5,fire)
  }
  if(kind==='front')return shape('M73 398V230Q105 183 153 183Q339 190 471 398Z','#337ca6cc')+
    shape('M153 183Q339 190 471 398L526 398V158Q319 99 153 183Z','#bc5d47cc')+
    line('M153 183Q339 190 471 398','#ffe9da',2)+flow('M147 324H302',ice,3)+flow('M465 259H390',fire,3)+
    text(204,297,'冷气团')+text(413,225,'暖气团')+
    each(12,i=>ellipse(145+i*16,147+Math.sin(i*5)*12,32,17,'#ecf7ffb5'))+
    each(11,i=>line(`M${126+17*i} 181l-27 78`,ice,1.6,`class="moving" style="animation-delay:-${i*.3}s"`))+text(226,99,'持续降水')
  if(kind==='high') return shape('M65 61H535V362H65Z','url(#sky)')+
    water('M65 362H535V421H65Z')+
    each(4,i=>flow(`M${261+i*26} 116V225Q${261+i*26} ${278+i%2*37} ${i<2?115:470} ${290+i%2*40}`,ice,2.2))+
    text(301,91,'下沉气流')+text(300,346,'近地面高压')+circle(432,102,24,'#ffd276')
  return isobars()
}
function optics(kind) {
  if (kind==='tilt') {
    return circle(300,261,154,sea,'stroke="#bcf2fe" stroke-width="1.3"')+
      each(9,i=>ellipse(300,261,22+i*16,154,'none',`stroke="#85d4ed" opacity=".35" transform="rotate(23.44 300 261)"`))+
      line('M76 261H524','#ffcb71',2)+line('M300 64V447','#ffcb71',1,'stroke-dasharray="4 5"')+
      line('M91 170L505 350M383 70L220 445',ice,2)+
      line('M401 261A101 101 0 0 1 393 301','#ffdc91',3)+text(440,298,'23.4°')+
      text(473,241,'黄道面')+text(466,366,'赤道面')+text(411,94,'地轴')
  }
  if(kind==='pillars')return pillars()
  // The horizon is tangent to the Earth at the observer. The incident light
  // skims the limb and reaches a scattering volume above the observer.
  return shape('M62 316Q258 157 538 201V438H62Z','url(#sky)')+
    shape('M62 419Q288 300 473 300H538V438H62Z',rock)+
    line('M90 300H538',ice,1,dash)+text(149,283,'地平线')+
    circle(85,358,48,glow)+circle(85,358,13,'#ffd785')+
    line('M85 358L473 300','#f1ad66',1,dash)+
    flow('M97 349L330 210L473 300','#ffefaf',2.8)+circle(330,210,26,glow)+
    text(330,169,'大气散射')+circle(473,300,5,'#fff')+text(473,335,'观测点')+
    text(133,410,'日落后')
}
function terrain (kind) {
  if (kind==='zones') {
    const slope='M82 327Q131 313 164 253T234 222Q264 209 309 261T435 267Q466 232 531 247L531 421H82Z'
    const woods=each(72,i=>{
      const x=159+i*1.58, y=283-43*Math.sin((x-132)/42)+(i*13%31)
      const h=12+9*Math.sin(2.1*i)
      return shape('M'+x+' '+y+'l5 -'+h+' 5 '+h+'Z',i%2?'#508a68':'#225d56')
    })
    return water('M55 313H182V421H55Z')+ground(slope)+woods+
      shape('M286 284Q322 250 370 265L417 281L403 301Q345 316 286 284Z','#afaf5d')+
      shape('M397 283Q457 223 531 247V311L396 300Z','#d6a465')+
      each(21,i=>line('M'+(296+i*4)+' 288l-4 -11m4 11l4 -10','#d9d58e',1))+
      each(3,i=>line('M83 '+(96+i*15)+'H'+(399-i*74),ice,2,'opacity=".7" marker-end="url(#tip)"'))+
      each(13,i=>line('M'+(161+i*10)+' 147l-10 '+(59-i*2),ice,1.25,'class="moving"'))+
      text(251,71,'湿润气流')+text(112,361,'海洋')+text(205,341,'森林')+text(339,341,'草原')+text(477,341,'荒漠')+
      line('M174 373H499',fire,1.6,'marker-end="url(#tip)"')+text(335,401,'向内陆，水分减少')
  }
  const crust=ground('M63 209L150 174 245 224 313 205 430 235 536 199V427H63Z')+
    layer('M64 237Q207 215 279 259T535 245',12)
  if(kind==='gravity') return crust+ellipse(301,324,88,59,rock,'stroke="#9dbfca"')+
    text(299,331,'高密度体')+line(curve(90,q=>[78+443*q,151-74/(1+((443*q-223)/96)**2)**1.5]),fire,3)+
    line('M78 151H521',ice,1,'stroke-dasharray="4 6"')+text(300,54,'重力异常')+text(463,178,'参考值')+
    each(7,i=>flow(`M${153+i*50} 168v${49+50*Math.sin(i*Math.PI/6)}`,ice,2))
  return crust+shape('M151 426L276 321 300 219 367 226 330 349 205 426Z',rock)+
    each(62,i=>{
      const x=329+20*Math.cos(i*6.8)-i*.51,y=237+i*1.55
      return shape('M'+x+' '+y+'l4 -7 4 5 -1 7 -4 3 -3 -3Z',i%2?'#ffd064':'#dc762b','#fda53c',.45,`class="hot" style="animation-delay:-${i*.25}s"`)
    })+
    flow('M203 401L299 334 315 269',fire,2.7)+callout(317,258,54,-104,'矿物富集')+
    text(174,320,'热液迁移')
}

// Explanatory sections and plans. Geometry and timings are schematic.
const illustrations = {
  tide:['理想半日潮与河口涨潮',tide],
  thermocline:['水温随深度变化',()=>marine('thermocline')],
  'rip-current':['近岸水流俯视',()=>marine('rip')],
  'ekman-transport':['北半球理想艾克曼螺旋俯视',()=>marine('ekman')],
  'offshore-wind':['离岸风与沿岸补偿流',()=>marine('wind')],
  'thermal-circulation':['白昼海陆环流',()=>marine('breeze')],
  'river-capture':['河流改道俯视',()=>rivers('capture')],
  lingxun:['河道冰堵俯视',()=>rivers('ice')],
  'fujiwhara-effect':['北半球双气旋相互绕转',()=>weather('pair')],
  'stationary-front':['冷暖空气交界',()=>weather('front')],
  'subtropical-high':['气流下沉与辐散',()=>weather('high')],
  'pressure-gradient-force':['等压线与受力方向',()=>weather('pressure')],
  obliquity:['地球倾角',()=>optics('tilt')],
  'light-pillars':['灯柱的冰晶反射光路',()=>optics('pillars')],
  twilight:['暮光',()=>optics('twilight')],
  'zonal-differentiation':['从沿海到内陆',()=>terrain('zones')],
  'gravity-anomaly':['高密度体引起的正重力异常',()=>terrain('gravity')],
  mineralization:['热液矿化',()=>terrain('ore')]
}
export function diagram (item) {
  const [caption,draw]=illustrations[item.id]
  return `<svg viewBox="0 0 600 520" role="img" aria-label="${item.name} · ${caption}示意图">
    ${defs}<g stroke-linecap="round" stroke-linejoin="round">${draw()}</g>
    <g opacity=".8">${text(300,490,caption+' · 示意图')}</g></svg>`
}

export const references = {
  'ekman-transport':['NOAA · 艾克曼螺旋','https://tidesandcurrents.noaa.gov/glossary'],
  'light-pillars':['NWS · 冰晶与灯柱','https://www.weather.gov/owlie/weird-weather'],
  twilight:['NWS · 晨昏蒙影','https://www.weather.gov/fsd/twilight'],
  'pressure-gradient-force':['NWS · 气压梯度力','https://forecast.weather.gov/glossary.php?word=pressure+gradient+force'],
  'fujiwhara-effect':['NWS · 藤原效应','https://www.weather.gov/news/fujiwhara-effect'],
  'rip-current':['NOAA · 离岸流','https://www.noaa.gov/jetstream/ocean/rip-currents'],
  tide:['NOAA · 潮汐','https://oceanservice.noaa.gov/education/tutorial_tides/tides01_intro.html'],
  thermocline:['NOAA · 温跃层','https://oceanservice.noaa.gov/facts/thermocline.html']
}

export const explanations = {
  'tide':'月球和太阳的引潮力使海面周期性升降。上图是一个地点的理想半日潮曲线，下图展示钱塘江口收窄的地形。这里的潮水向上游推进，可能形成涌潮。',
  'ekman-transport':'图中以北半球理想深水条件为例。向上指的箭头是风向。随深度增加，流速减小，流向逐渐向右偏转。将各层输送叠加，净输送方向在风向右侧 90°。',
  'light-pillars':'近乎水平的片状冰晶将灯光反射到观察者眼中。图中把灯和眼睛设在同一高度。沿不同高度的反射光线反向延长，看到的虚像上下排列，形成灯柱。',
  'pressure-gradient-force':'在同一高度上，水平气压梯度力垂直于等压线，指向气压较低的一侧。图中气压值为示例，箭头表示受力方向。',
}
