// Each point represents an example or an observing site, not the extent of a phenomenon.
// Positions are approximate. The term text and its two original plates stay in the site's data.
const examples = {
  'lingxun': [118.3, 37.5, '黄河利津段', '河面封冻或解冻时，碎冰在狭窄处堆积成坝。上游来水受阻，水位便会迅速抬升。'],
  'offshore-wind': [-118.5, 34, '加利福尼亚南岸', '从陆地吹向水面的风叫作离岸风。风带走海面上的水，深处的冷水便有机会涌上来。'],
  'headward-erosion': [110.45, 36.1, '黄河壶口瀑布', '流水不断冲刷瀑布下方的岩石，崖壁随之崩落。瀑布年复一年地向上游退去。'],
  'stationary-front': [114.3, 30.6, '长江中游', '冷暖气团势均力敌，交界处的锋面移动缓慢。长江流域的绵绵梅雨就与它有关。'],
  'rip-current': [-80.05, 26.9, '佛罗里达朱诺海滩', '海浪把水推上岸，水再沿着狭窄的通道向海中退去，形成一股流速很快的离岸水流。'],
  'pressure-gradient-force': [110.8, 19.6, '海南文昌', '在同一高度上，水平气压梯度力垂直于等压线，指向气压较低的一侧。'],
  'mineralization': [97, 33, '巴颜喀拉山', '在地质作用下，分散的元素逐渐迁移、沉淀并富集，在岩石中留下寻找矿体的线索。'],
  'step-pool': [104.1, 31.6, '四川绵竹文家沟', '山溪的河床有时像一段楼梯。水流过石坎，跌进深潭，再流向下一级。'],
  'twilight': [23.7, 68.4, '北欧 · 北极圈内', '太阳已在地平线以下，阳光仍经大气散射照亮天空。这段明暗交替的时光，就是晨昏蒙影。'],
  'lagoon': [12.35, 45.4, '威尼斯潟湖', '沙洲、沙坝或珊瑚礁把一片浅水和外海隔开，只留下有限的通道。威尼斯就坐落在这样的水域中。'],
  'obliquity': [133.9, -23.44, '澳大利亚 · 南回归线', '黄道面与赤道面之间约有 23.4° 的夹角。它让太阳直射点在南北回归线之间往返。'],
  'zonal-differentiation': [85, 47, '亚洲内陆', '从湿润的沿海走向内陆，森林逐渐过渡到草原和荒漠。水热条件在地表划出一条条自然带。'],
  'light-pillars': [126.6, 45.8, '东北平原 · 哈尔滨', '夜空中悬浮的冰晶像无数面小镜子，把地面的灯光反射到人眼中，叠成一根根明亮的光柱。'],
  'subtropical-high': [159, 29, '西北太平洋', '在南北回归线附近的副热带地区，常有大范围的暖性高压。西太平洋副高的移动牵动着东亚雨带。'],
  'tide': [120.6, 30.4, '中国 · 钱塘江口', '月球和太阳的引潮力使海面周期性地升降。潮水涌入喇叭形的钱塘江口，汇成壮观的涌潮。'],
  'thermal-circulation': [72.8, 19, '印度 · 孟买海岸', '海陆升温与降温的快慢不同，空气随之升降、流动。白天和夜晚，海边的风向由此交替。'],
  'thermocline': [-145, 0, '赤道太平洋', '从温暖的海面潜向深海，会经过一层水温随深度迅速降低的水体。它隔开了上暖下冷的两层水。'],
  'gravity-anomaly': [71, -73, '东南极洲', '实际测到的重力与参考值之间存在差异。研究这些差异，有助于理解地球内部物质的分布。'],
  'base-level': [112.38, 34.9, '黄河小浪底', '河流向下切割河床有一个高度下限。海平面、湖面或下游的水坝都能影响这个下限。'],
  'mantle-plume': [-155.5, 19.5, '夏威夷群岛', '高温地幔物质从地球深处向上涌升。上方的板块缓缓移动，海面上便可能留下一串火山岛。'],
  'continental-shelf': [124, 27, '东海大陆架', '大陆延伸到海面之下，形成一片水浅而平缓的平台。沿平台向外，海底才逐渐转向陡峭的大陆坡。'],
  'ekman-transport': [-124, 37.5, '北美洲西岸', '风吹过海面，在地球自转的影响下，海水的净输送方向会偏离风向。'],
  'river-capture': [87.3, 27.8, '喜马拉雅山 · 科西河流域', '一条河向源头侵蚀，越过分水岭，截走另一条河的上游。两条河的流域边界也随之改变。'],
  'fujiwhara-effect': [132, 22, '菲律宾海', '两个热带气旋靠得足够近时，彼此的环流会改变各自的路径。有时它们还会绕着共同的中心旋转。'],
  'mid-ocean-ridge': [-104.3, 9.8, '东太平洋海隆', '在板块分离的海底，岩浆不断上涌、冷却，形成新的洋壳和连绵数千公里的海底山脉。']
}

// Undirected edges describe shared processes or comparisons, not necessarily causation.
const edges = [
  ['tide', 'continental-shelf', '浅海潮波'], ['tide', 'lagoon', '潮水交换'],
  ['tide', 'rip-current', '近岸水流'], ['tide', 'gravity-anomaly', '引力现象'],
  ['lagoon', 'continental-shelf', '浅水环境'], ['lagoon', 'rip-current', '海岸地形'],
  ['continental-shelf', 'thermocline', '海水分层'], ['continental-shelf', 'mid-ocean-ridge', '海底地貌'],
  ['thermocline', 'ekman-transport', '沿岸上升流'], ['thermocline', 'offshore-wind', '深层冷水'],
  ['offshore-wind', 'ekman-transport', '风生流'], ['offshore-wind', 'thermal-circulation', '海陆风'],
  ['offshore-wind', 'rip-current', '风与流辨析'], ['thermal-circulation', 'pressure-gradient-force', '空气运动'],
  ['thermal-circulation', 'subtropical-high', '大气环流'], ['pressure-gradient-force', 'fujiwhara-effect', '台风系统'],
  ['pressure-gradient-force', 'stationary-front', '天气系统'], ['subtropical-high', 'stationary-front', '梅雨带'],
  ['subtropical-high', 'fujiwhara-effect', '台风路径'], ['stationary-front', 'lingxun', '洪涝成因'],
  ['lingxun', 'base-level', '河道水位'], ['lingxun', 'light-pillars', '低温结冰'],
  ['light-pillars', 'twilight', '大气光学'], ['twilight', 'obliquity', '昼夜长短'],
  ['obliquity', 'zonal-differentiation', '热量分布'], ['zonal-differentiation', 'subtropical-high', '气候分带'],
  ['mineralization', 'mid-ocean-ridge', '热液活动'], ['mineralization', 'gravity-anomaly', '矿体勘探'],
  ['mantle-plume', 'mid-ocean-ridge', '岩浆活动'], ['mantle-plume', 'gravity-anomaly', '地幔物质'],
  ['headward-erosion', 'river-capture', '越过分水岭'], ['headward-erosion', 'base-level', '河床下切'],
  ['headward-erosion', 'step-pool', '流水侵蚀'], ['river-capture', 'base-level', '河流比降'],
  ['step-pool', 'base-level', '河床演变'], ['river-capture', 'gravity-anomaly', '地壳均衡'],
  ['base-level', 'continental-shelf', '海平面']
]

export const terms = window.geography.items.map(item => {
  const [lng, lat, place, intro] = examples[item.id]
  const related = edges.filter(([a,b]) => a === item.id || b === item.id)
    .map(([a,b,why]) => ({ id: a === item.id ? b : a, why }))
  return { ...item, lng, lat, place, intro, related }
})

// A branching view inside the article keeps the globe visible while following a link.
export function network (item) {
  const n = item.related.length
  const paths = item.related.map((_, i) => {
    const y = (i+.5)*100/n
    return `<path d="M0 50 C48 50 52 ${y} 100 ${y}" vector-effect="non-scaling-stroke"/>`
  })
  return `<section class="related"><h3>关系网</h3>
    <div class="branches"><strong>${item.name}</strong>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${paths.join('')}</svg>
      <div>${item.related.map(({id,why})=>`<button data-term="${id}"><span>${terms.find(t=>t.id===id).name}</span><small>${why}</small>↗</button>`).join('')}</div>
    </div></section>`
}
