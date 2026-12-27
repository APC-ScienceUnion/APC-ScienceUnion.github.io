// The markup and desktop styling come from the built homepage.
export function siteHeader (search) {
  const nav = document.querySelector('#nav')
  const menu = nav.querySelector('.menus_items')
  const toggle = nav.querySelector('#toggle-menu a')
  const find = nav.querySelector('#search-button a')
  // Keep icon-only actions usable while the main site's icon font is loading or offline.
  const backup = (link, graphic) => link.insertAdjacentHTML('afterbegin',
    '<span class="icon-backup" aria-hidden="true">'+graphic+'</span>')
  const svg = d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${d}</svg>`
  backup(toggle,svg('<path d="M2 5H22M2 12H22M2 19H22"/>'))
  backup(find,svg('<circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/>'))
  backup(nav.querySelector('#language-switch a'),'EN')
  async function iconsReady () {
    try {
      const faces = await document.fonts.load('900 16px "Font Awesome 6 Free"')
      if (faces.length) nav.querySelectorAll('.icon-backup').forEach(s=>s.remove())
    } catch { /* Keep the local icons. */ }
  }
  if (document.readyState==='complete') iconsReady()
  else window.addEventListener('load',iconsReady,{once:true})
  find.href = '#search'
  find.setAttribute('aria-label','搜索')
  toggle.href = '#menu'
  toggle.setAttribute('aria-label','主站菜单')
  function close () {
    menu.classList.remove('open')
    toggle.setAttribute('aria-expanded','false')
    for (const el of nav.querySelectorAll('.group')) el.setAttribute('aria-expanded','false')
  }
  toggle.onclick = e => {
    e.preventDefault()
    toggle.setAttribute('aria-expanded',menu.classList.toggle('open'))
  }
  find.onclick = e => { e.preventDefault(); close(); search() }
  const galleries = { GeographyCard:'geography', ChemistryCard:'chemistry' }
  const links = [...nav.querySelectorAll('a.child[href^="/gallery/"]')]
  for (const link of links) {
    const page = galleries[link.pathname.split('/')[2]]
    if (page) link.href = '#'+page
  }
  links[0].closest('.menus_item').classList.add('gallery-menu')
  for (const el of nav.querySelectorAll('.group')) {
    el.setAttribute('aria-haspopup','true')
    el.onclick = e => {
      e.preventDefault()
      const open = el.getAttribute('aria-expanded')!=='true'
      for (const other of nav.querySelectorAll('.group')) other.setAttribute('aria-expanded',String(open && el===other))
    }
    el.parentElement.addEventListener('mouseleave',()=>el.setAttribute('aria-expanded','false'))
  }
  close()
  document.addEventListener('click',e=>{
    if (!nav.contains(e.target) || e.target.closest('a.child')) close()
  })
  document.addEventListener('keydown',e=>{ if (e.key==='Escape') close() })
  nav.addEventListener('focusout',e=>{ if (!nav.contains(e.relatedTarget)) close() })
  return page => {
    for (const link of links) {
      if (link.hash==='#'+page) link.setAttribute('aria-current','page')
      else link.removeAttribute('aria-current')
    }
  }
}

let posts
export async function siteResults (node, query) {
  if (!query) return
  posts ??= fetch('/search.xml').then(r=>r.text()).then(xml=>{
    const doc = new DOMParser().parseFromString(xml,'application/xml')
    return [...doc.querySelectorAll('entry')].map(entry=>({
      name:entry.querySelector('title')?.textContent || '',
      url:entry.querySelector('url')?.textContent || '',
      text:entry.querySelector('content')?.textContent.toLowerCase() || ''
    })).filter(p=>/^\/(?!\/)/.test(p.url))
  }).catch(()=>[])
  const matched=(await posts).filter(p=>p.name.toLowerCase().includes(query)||p.text.includes(query))
  if (!node.isConnected || !matched.length) return
  const heading=document.createElement('h3')
  heading.textContent='主站文章'
  node.append(heading)
  for (const post of matched.slice(0,35)) {
    const a=document.createElement('a')
    a.className='row'
    a.href=post.url
    a.textContent=post.name
    node.append(a)
  }
}
