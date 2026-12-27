const symbols = `H He
Li Be B C N O F Ne
Na Mg Al Si P S Cl Ar
K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr
Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe
Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn
Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og`
const names = [...'氢氦锂铍硼碳氮氧氟氖钠镁铝硅磷硫氯氩钾钙钪钛钒铬锰铁钴镍铜锌镓锗砷硒溴氪铷锶钇锆铌钼锝钌铑钯银镉铟锡锑碲碘氙铯钡镧铈镨钕钷钐铕钆铽镝钬铒铥镱镥铪钽钨铼锇铱铂金汞铊铅铋钋砹氡钫镭锕钍镤铀镎钚镅锔锫锎锿镄钔锘铹𬬻𬭊𬭳𬭛𬭶鿏𫟼𬬭鿔鿭𫓧镆𫟷鿬鿫']
// Each article can be in multiple reading lists. Keep the primary biography first.
const themes = {
  'bronsted-lowry': ['H'],
  'hydrogen-bond': ['H','N','O','F'],
  'alkali-metals': ['Li','Na','K','Rb','Cs','Fr']
}
const cards = {
  N: [null,'Nitrogen','氨分子中的氮与氢以共价键相连。相邻分子之间还可以通过氢键相互吸引。'],
  O: [null,'Oxygen','一个水分子的氢和相邻水分子的氧之间，可以形成氢键。'],
  F: [null,'Fluorine','在氟化氢中，氟原子强烈吸引共用电子，相邻分子之间可以形成氢键。'],
  H: ['hydrogen','Hydrogen','氢是宇宙中最常见的元素。它的原子只有一个质子，最常见的同位素甚至没有中子。'],
  Li: ['lithium','Lithium','银白色的锂是最轻的金属。从矿石中的一抹红色焰光，到口袋里的充电电池，都能找到它的踪迹。'],
  Na: ['sodium','Sodium','钠质地柔软，密度比水小。它的焰色是明亮的黄色，老式钠灯正是靠它照亮夜晚的街道。'],
  K: ['potassium','Potassium','钾与钠外观相似，却能在火焰中呈现淡紫色。透过蓝色钴玻璃，可以更清楚地辨别这种颜色。'],
  Rb: ['rubidium-caesium-francium','Rubidium','铷是稀有的碱金属，常作为开采锂矿的伴生产品被发现。它与同族的铯、钫收在同一篇卡片中。'],
  Cs: ['rubidium-caesium-francium','Caesium','不同于许多银白色的碱金属，铯呈淡金色。铯原子的跃迁频率还用于定义时间单位秒。'],
  Fr: ['rubidium-caesium-francium','Francium','钫位于元素周期表第 1 族的最下方，是一种极为稀少的放射性元素。它与铷、铯合在一篇卡片中。']
}
export const elements = []
symbols.split('\n').forEach((line, i) => {
  const row = line.split(' ')
  row.forEach((symbol, j) => {
    const series = row.length === 32 && j >= 2 && j <= 16
    const group = j === 0 || (i && j === 1) ? j+1 : 19-row.length+j
    const x = series ? j+2 : group
    const y = series ? i+3 : i+1
    const n = elements.length+1
    const [id,en,intro] = cards[symbol] || []
    const articles = [id,...Object.keys(themes).filter(key=>themes[key].includes(symbol))]
      .map(key=>window.TERM_WIKI.items.find(t=>t.id===key)).filter(Boolean)
    elements.push({ symbol, n, x, y, articles, en: en || symbol, name: names[n-1],
      place: '原子序数 ' + n + ' · 第 ' + (i+1) + ' 周期 · ' + (series ? (i === 5 ? '镧系' : '锕系') : '第' + x + '族'),
      intro: intro || '这个元素还没有专题卡片。' })
  })
})
export const published = elements.filter(e => e.articles.length)

export function table (item) {
  return `<div class="periodic">
    <div class="table-scroll"><div class="table-sheet"><div class="table-grid">
      <div class="model">
        <h1>元素周期表</h1><em>Periodic Table</em>
      </div>
      <span style="grid-area:6/3">57–71</span><span style="grid-area:7/3">89–103</span>
      ${elements.map(e => `<button style="grid-area:${e.y}/${e.x}" data-symbol="${e.symbol}"
        title="${e.n} · ${e.name}${e.articles.length ? ' · '+e.articles.length+' 篇词卡' : ''}" aria-label="${e.n} ${e.symbol} ${e.name}"
        aria-pressed="${e === item}" class="${e.articles.length ? 'published' : ''}"><small>${e.n}</small>${e.symbol}</button>`).join('')}
    </div></div></div>
    <div class="legend"><span>有关联词卡</span><span>基础信息</span>
      <button data-action="expand" aria-expanded="false">放大周期表</button>
    </div>
  </div>`
}
