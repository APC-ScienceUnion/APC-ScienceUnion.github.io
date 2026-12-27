// Run from the repository with node design/gallery/preview.cjs
// Only the local preview uses this server. The site's source and build stay untouched.
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '../..')
const prefix = '/gallery-preview/'
const port = Number(process.env.PORT || 4000)
const exhibits = new Map([
  ['/gallery/GeographyCard/', 'geography'],
  ['/gallery/ChemistryCard/', 'chemistry']
])
const types = {
  html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json', xml: 'application/xml',
  css: 'text/css', svg: 'image/svg+xml', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
  woff2: 'font/woff2', ico: 'image/x-icon', txt: 'text/plain; charset=utf-8'
}

// Use the generated Butterfly navigation, including the site's own menu and icons.
// Only serve the header rules, so article typography cannot affect the exhibits.
function withSiteHeader (file) {
  const read = name => fs.readFileSync(path.join(root, 'public', name), 'utf8')
  const home = read('index.html')
  const nav = home.match(/<nav id="nav">[\s\S]*?<\/nav>/)[0]
  const icons = home.match(/<link [^>]*fontawesome-free[^>]*>/)?.[0] || ''
  const rules = read('css/index.css').match(/^#nav[^{}]+\{[^{}]*\}/gm).join('\n')
  const custom = read('css/background.css')
  const brand = custom.match(/^(?:#page-header\.full_page[^{}]+\{[^{}]*\}|@media[^{}]+\{\s*#page-header\.full_page[^{}]+\{[^{}]*\}\s*\})/gm).join('\n')
  return fs.readFileSync(file,'utf8')
    .replace('<!-- site-styles -->', () => icons + '<style>' + rules + brand + '</style>')
    .replace('<!-- site-nav -->', () => nav)
}

function collection () {
  const read = name => fs.readFileSync(path.join(root, 'source/gallery', name, 'index.md'), 'utf8')
  const images = text => [...text.matchAll(/!\[\]\((\/gallery\/[^\s)]+)\)/g)].map(m => m[1])
  const plants = read('PlantCard').split('{% note').slice(1).map(block => ({
    name: block.match(/\*\*(.+?)\*\*/)[1],
    author: block.match(/制作人：(.+)/)[1].trim(),
    images: images(block)
  }))
  return { plants, letters: images(read('ScienceLetter')) }
}

http.createServer((req, res) => {
  try {
    const url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    // Follow the site's original menu links in the local demo only.
    const exhibit = exhibits.get(url)
    if (exhibit) return res.writeHead(302, { Location: prefix + '#' + exhibit, 'Cache-Control': 'no-store' }).end()
    if (url === prefix + 'collection.json') {
      res.setHeader('Content-Type', types.json)
      return res.end(JSON.stringify(collection()))
    }
    if (url === prefix.slice(0, -1)) return res.writeHead(302, { Location: prefix }).end()
    let base = path.join(root, 'public')
    let name = url.slice(1)
    if (url.startsWith(prefix)) {
      base = __dirname
      name = url.slice(prefix.length)
    } else if (/^\/gallery\/(Chemistry|Geography)Card\/(data\.js|assets\/)/.test(url)) {
      base = path.join(root, 'source/gallery')
      name = url.slice('/gallery/'.length)
    }
    const file = path.resolve(base, name.endsWith('/') || !name ? name + 'index.html' : name)
    const type = types[path.extname(file).slice(1)]
    if (!type || !file.startsWith(base + path.sep) || !fs.statSync(file).isFile()) throw Error()
    if (file === path.join(__dirname, 'index.html')) {
      const html = withSiteHeader(file)
      return res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' }).end(html)
    }
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' })
    fs.createReadStream(file).on('error', () => res.destroy()).pipe(res)
  } catch {
    res.writeHead(404).end('Not found')
  }
}).listen(port, '127.0.0.1', () => console.log('http://localhost:' + port + prefix))
