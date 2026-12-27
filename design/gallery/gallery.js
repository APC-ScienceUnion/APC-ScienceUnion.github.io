import { diagram, references, explanations } from './phenomena.js'
import { mountModel } from './model-view.js'
import { models } from './geology.js'
import { siteHeader, siteResults } from './header.js'
import { terms, network } from './atlas.js'
import { mountGlobe } from './globe.js'
import { published, elements, table } from './elements.js'
import { field } from './field.js'

field()

const paths = {
  search: '<circle cx="10.5" cy="10.5" r="7.4"/><path d="m16 16 5 5"/>',
  upRight: '<path d="M5 19 19 5M6 5h13v13"/>',
  arrow: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
  back: '<path d="M21 12H3m7-7-7 7 7 7"/>',
  close: '<path d="M5 5 19 19M19 5 5 19"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0"/><circle cx="12" cy="10" r="2.6"/>',
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  drag: '<path d="M5 10V7a2 2 0 0 1 4 0v4-7a2 2 0 0 1 4 0v7-6a2 2 0 0 1 4 0v6-3a2 2 0 1 1 4 0v6c0 5-3 8-8 8-3 0-5-1-7-4l-4-6c-1-2 1-3 3-2l2 2"/>',
  locate: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>'
}
const icon = name => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
const $ = s => document.querySelector(s)
const pad = n => String(n).padStart(2,'0')
const arrow = (dir,label) => `<button class="round" data-action="${dir}" aria-label="${label}">${icon(dir === 'prev' ? 'back' : dir === 'close' ? 'close' : 'arrow')}</button>`
const stage = $('#stage')
const panel = $('#panel')
const lightbox = $('#lightbox')
const chem = window.TERM_WIKI.items
const galleries = {
  geography:{ label:'地理名词卡片',   list:terms,    all:terms,   index:'词条目录', action:'阅读词条' },
  chemistry:{ label:'化学名词卡片',   list:published,all:chem,    index:'词条目录', action:'阅读词条' }
}
const originals = new Map([
  ['plants', {label:'植物卡片', url:'/gallery/PlantCard/'}],
  ['letters', {label:'Science & 三行情书', url:'/gallery/ScienceLetter/'}]
])
let originalIndex
const ids = Object.keys(galleries)
const chosen = { geography:terms.find(t=>t.id==='tide'), chemistry:published[0] }
let page, observing = false, globe, light, readingIndex = -1, expanded = false
const current = () => chosen[page]
const group = () => galleries[page]

document.querySelectorAll('[data-icon]').forEach(node => { node.outerHTML = icon(node.dataset.icon) })
const highlight = siteHeader(()=>catalogue(true))
const story = $('#story')
const scene = $('#phenomenon')
let releaseModel
const trail = $('.trail')
const imagePair = (item, source) => [1,2].map(i=>source.cardAssetBase+'/'+item.id+'-0'+i+'.png')
const thumb = (src,i) => `<button data-light="${i}" aria-label="放大第 ${i+1} 张"><img loading="lazy" alt="原版卡片 ${i+1}" src="${src}"></button>`
const prose = item => (item.sections || []).map(s=>`<h3>${s.title}</h3><p>${s.text}</p>`).join('')

function route () {
  const [hash, entry] = location.hash.slice(1).split('/')
  if (originals.has(hash)) return location.replace(originals.get(hash).url)
  page = ids.includes(hash) ? hash : 'geography'
  document.body.dataset.gallery = page
  panel.close()
  lightbox.close()
  highlight(page)
  const term = page==='geography' && terms.find(t=>t.id===entry)
  observing = Boolean(term)
  if (term) chosen.geography = term
  render()
  window.scrollTo(0,0)
}

function observe (item) {
  // One Back should always leave the close-up, even after following several edges.
  const method = observing ? 'replaceState' : 'pushState'
  history[method]({fromGlobe:!observing || Boolean(history.state?.fromGlobe)},'','#geography/'+item.id)
  route()
}
function overview () {
  if (history.state?.fromGlobe) history.back()
  else {
    history.replaceState(null,'','#geography')
    route()
  }
}

function detail (item, caption, n) {
  const model = models[item.id]
  const reference = model?.source || references[item.id]
  if (model) releaseModel = mountModel(scene,item)
  else scene.innerHTML = diagram(item)
  const images = imagePair(item,window.geography)
  light = { images, name:item.name, index:0 }
  story.innerHTML = `<div class="story-bar">
      <button data-action="overview">${icon('back')}返回地球</button>
      <span>${pad(n+1)} / ${pad(terms.length)}</span>
      ${arrow('prev','上一个词条')}${arrow('next','下一个词条')}
    </div>
    <div class="story-body">
      <div class="category">${caption}</div>
      <h1>${item.name}</h1><em>${item.en}</em>
      <div class="meta">${icon('pin')}${item.place} <small>${Math.abs(item.lat)}°${item.lat<0?'S':'N'}　${Math.abs(item.lng)}°${item.lng<0?'W':'E'}</small></div>
      <p>${model?.note || explanations[item.id] || item.intro}</p>
      ${reference ? `<a class="reference" href="${reference[1]}" target="_blank" rel="noopener">${reference[0]} ${icon('upRight')}</a>` : ''}
      ${network(item)}
      <h3>原版卡片</h3><div class="originals">${images.map(thumb).join('')}</div>
      ${prose(item)}
      <div class="reading-end"><button data-action="index">${icon('list')}词条目录</button><button data-action="next">下一篇${icon('arrow')}</button></div>
    </div>`
  story.scrollTop=0
}

function chemistryList (item) {
  return `<div class="identity"><strong>${item.symbol}</strong>
    <div>${item.name}<em>${item.symbol===item.en?'':item.en}</em></div></div>
    <div class="meta">${item.place}</div>
    <p>${item.intro}</p>
    ${item.articles.length ? `<div class="card-set">
      <h2>相关词卡 <small>${pad(item.articles.length)}</small></h2>
      ${item.articles.map(t=>`<button data-article="${t.id}"><small>${t.volume}</small><span>${t.name}</span>${icon('upRight')}</button>`).join('')}
    </div>` : `<button class="primary" data-action="first">从氢开始${icon('arrow')}</button>`}`
}

function render () {
  releaseModel?.()
  releaseModel=null
  const { list, all, index, action, label } = group()
  const item = current()
  const n = list.indexOf(item)
  document.title = (observing ? item.name+' · ' : '') + label + ' · 科普画廊 · 格物社'
  const { name:title, en } = item
  const caption = page==='geography' ? window.geography.categories.find(c=>c.id===item.category).label : '元素化学'
  document.body.classList.toggle('show-table',page==='chemistry')
  document.body.classList.toggle('observing',observing)
  document.body.classList.toggle('modelled',observing && Boolean(models[item.id]))
  story.hidden=scene.hidden=!observing
  if (!observing) { story.replaceChildren(); scene.replaceChildren() }
  trail.innerHTML=observing ? `<button data-action="index">${icon('grid')}词条目录</button>`
    : `<a href="/gallery/">科普画廊</a><span>/</span>${label}`
  $('.heading').innerHTML = `<div class="category">${caption}</div>
    <h1 class="${title.length>2?'long':''}">${title}</h1><em>${en}</em>`
  $('.contents span').innerHTML = `${index}<small>${pad(all.length)}</small>`
  $('#feature').innerHTML = page==='chemistry' ? chemistryList(item) : `
    <div class="meta">${icon('pin')}${item.place}</div>
    <p>${item.intro}</p>
    <div class="actions"><button class="primary" data-action="read">${action}${icon('arrow')}</button></div>`
  $('#pager').innerHTML = `${arrow('prev','上一项')}
    ${n < 0 ? '收录元素' : `<div class="position"><b>${pad(n+1)}</b><div class="ticks">${list.map((e,i)=>`<button title="${e.name}" data-tick="${i}" aria-label="${e.name}" aria-pressed="${i===n}"></button>`).join('')}</div>${pad(list.length)}</div>`}
    ${arrow('next','下一项')}`
  if (page!=='geography' && globe) { globe.destroy(); globe = null }
  const tools = $('#tools')
  if (page === 'geography') {
    if (!globe) globe = mountGlobe(stage,item)
    globe.focus(item,observing)
    if (observing) detail(item,caption,n)
    tools.innerHTML = `<span>${icon('drag')}拖动旋转</span><button aria-label="定位当前词条" title="定位当前词条" data-action="focus" class="round">${icon('locate')}</button>`
  } else {
    const offset = $('.table-scroll')?.scrollLeft
    stage.innerHTML = table(item)
    setTableScale(offset)
    tools.innerHTML = '<span>选择元素，查看相关词卡</span>'
  }
}

function setTableScale (offset) {
  const button = $('[data-action=expand]')
  button.textContent = expanded ? '缩回全表' : '放大周期表'
  button.setAttribute('aria-expanded', expanded)
  $('.periodic').classList.toggle('expanded', expanded)
  const scroller = $('.table-scroll')
  const active = scroller.querySelector('[aria-pressed=true]')
  scroller.scrollLeft = offset ?? active.offsetLeft - scroller.clientWidth/2
}

function change (by) {
  const { list, all } = group()
  if (lightbox.open) return zoom(light.index+by)
  if (panel.open) {
    if (readingIndex >= 0) openEntry(page, (readingIndex + by + all.length) % all.length)
    return
  }
  const start = list.indexOf(current())
  chosen[page] = list[(start < 0 && by < 0) ? list.length-1 : (start + by + list.length) % list.length]
  if (observing) return observe(current())
  render()
}

const topBar = (name,sub) => `<div class="bar"><div><small>${sub}</small><h2 id="panel-title">${name}</h2></div>${arrow('close','关闭')}</div>`
function showPanel (markup, type) {
  panel.className = type
  panel.innerHTML = markup
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
  panel.querySelector('input,button')?.focus({preventScroll:true})
}

function catalogue (global) {
  readingIndex = -1
  const {index, label} = group()
  showPanel(topBar(global ? '搜索' : index, global ? '科普画廊' : label) + `
    <label class="field">${icon('search')}<input type="search" placeholder="${global ? '搜索科普画廊和主站文章' : '按名称或关键词搜索'}" aria-label="搜索" /></label>
    <div id="results"></div>`, 'catalogue')
  const input = panel.querySelector('input')
  function search () {
    const query = input.value.trim().toLowerCase()
    const results = (global ? ids : [page]).map(key => {
      const { all, label } = galleries[key]
      const rows = all.map((t,i) => {
        const category = (key === 'geography' ? window.geography : window.TERM_WIKI).categories.find(c => c.id === t.category)
        const detail = category?.label || t.author || t.place
        const tags = [label, detail, t.name, t.en, t.keywords, t.place, t.intro].join(' ').toLowerCase()
        if (!tags.includes(query)) return ''
        return `<button class="row" data-open="${key}" data-index="${i}">
          <small>${pad(i+1)}</small>${t.name}<span>${detail}</span>${icon('upRight')}</button>`
      }).join('')
      return rows ? (global ? '<h3>'+label+'</h3>' : '') + rows : ''
    }).join('')
    const links = global ? [...originals.values()].filter(({label,keywords})=>label.toLowerCase().includes(query)||keywords?.includes(query))
      .map(({label,url})=>`<a class="row" href="${url}">${label} ${icon('upRight')}</a>`).join('') : ''
    $('#results').innerHTML=links+results+'<div id="posts"></div>'
    const posts=$('#posts')
    const empty=()=>{ if (!links && !results && !posts.childElementCount) posts.innerHTML='<p>没有找到匹配的作品，试试其他关键词。</p>' }
    if (global && query) siteResults(posts,query).then(empty)
    else empty()
  }
  input.oninput = search
  input.focus()
  search()
  // Keep names searchable without loading either original collection on the globe or table.
  if (global && !originalIndex) {
    originalIndex = fetch('./collection.json').then(r=>r.json()).then(({plants,letters})=>{
      originals.get('plants').keywords = plants.map(p=>p.name+' '+p.author).join(' ').toLowerCase()
      originals.get('letters').keywords = '2022 年夏 阿婆村 '+letters.map((_,i)=>'第 '+pad(i+1)+' 封信').join(' ')
      if (input.isConnected && input.value.trim()) search()
    }).catch(()=>{ originalIndex = null })
  }
}
function read (article) {
  if (page==='geography') return observe(article || current())
  const item = article || current()
  if (!item) return catalogue(false)
  const { all, label, index } = group()
  readingIndex = all.findIndex(t => item.id ? t.id === item.id : t.name === item.name)
  const images = imagePair(item,window.TERM_WIKI)
  light = { images, name:item.name, index:0 }
  showPanel(topBar(item.name,`${label}　${pad(readingIndex+1)} / ${pad(all.length)}`) + `<div class="reading">
    <div class="byline">${item.en}</div>
    ${item.summary ? '<p>'+item.summary+'</p>' : ''}
    ${prose(item)}
    <h3>原版卡片</h3>
    <div class="originals">${images.map(thumb).join('')}</div>
    <div class="reading-end">
      <button data-action="prev">${icon('back')}上一篇</button>
      <button data-action="index">${icon('list')}${index}</button>
      <button data-action="next">下一篇${icon('arrow')}</button>
    </div>
    </div>`, 'reader')
}

function zoom (index) {
  const {images, name} = light
  lightbox.classList.remove('zoomed')
  light.index = (index+images.length)%images.length
  lightbox.innerHTML = `<img src="${images[light.index]}" alt="${name}">
    <div>${images.length>1 ? arrow('prev','上一张') + (light.index+1)+' / '+images.length + arrow('next','下一张') : ''}${arrow('close','关闭预览')}</div>`
  if (!lightbox.open) lightbox.showModal()
}
function openEntry (key, i) {
  const item = galleries[key].all[i]
  if (page !== key) {
    history.pushState(null,'','#'+key)
    route()
  }
  if (key==='geography') return observe(item)
  const selected = current().articles.includes(item) ? current() : published.find(t=>t.articles.includes(item))
  if (selected && selected !== current()) { chosen[key] = selected; render() }
  read(item)
}

document.addEventListener('click', event => {
  const target = event.target
  if (target.closest('.model-controls')) return
  if (target.matches('#lightbox img')) {
    lightbox.classList.toggle('zoomed')
    if (lightbox.classList.contains('zoomed')) lightbox.scrollLeft = (lightbox.scrollWidth - lightbox.clientWidth)/2
    return
  }
  if (target === panel || target === lightbox) {
    const r = target.getBoundingClientRect()
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) target.close()
    return
  }
  const button = target.closest('button')
  if (!button) {
    if (observing && !target.closest('#story,header,dialog,a')) {
      const box = $('.earth-wrap').getBoundingClientRect()
      const radius = box.width/2
      if (Math.hypot(event.clientX-box.left-radius,event.clientY-box.top-radius)>radius) overview()
    }
    return
  }
  const d = button.dataset
  if (d.action === 'close') return button.closest('dialog').close()
  if (d.action === 'prev' || d.action === 'next') {
    return change(d.action === 'prev' ? -1 : 1)
  }
  if (d.tick) { chosen[page]=group().list[Number(d.tick)]; return render() }
  if (d.action === 'read') return read()
  if (d.action === 'overview') return overview()
  if (d.action === 'expand') { expanded = !expanded; return setTableScale() }
  if (d.action === 'first') { chosen.chemistry = published[0]; return render() }
  if (d.action === 'index' || d.action === 'search') return catalogue(d.action === 'search')
  if (d.action === 'focus') return globe.focus(current())
  if (d.open) return openEntry(d.open,Number(d.index))
  if (d.light) return zoom(Number(d.light))
  if (d.article) return read(chem.find(t => t.id === d.article))
  if (d.term) return observe(terms.find(t => t.id === d.term))
  if (d.symbol) chosen.chemistry = elements.find(e=>e.symbol===d.symbol)
  render()
})
document.addEventListener('keydown', e => {
  if (e.altKey || e.metaKey || e.ctrlKey || e.target.tagName === 'INPUT') return
  if (e.key==='Escape' && observing && !panel.open && !lightbox.open && !$('#nav .open')) return overview()
  if (e.key === '/' && !panel.open && !lightbox.open) { e.preventDefault(); catalogue(true) }
  if (['ArrowLeft','ArrowRight'].includes(e.key) && (!panel.open || readingIndex >= 0)) {
    e.preventDefault()
    change(e.key === 'ArrowLeft' ? -1 : 1)
  }
})
window.addEventListener('hashchange',route)
route()
