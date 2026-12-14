import { readFileSync, writeFileSync } from 'node:fs'

const load = (path) => readFileSync('dist/' + path, 'utf8')
const html = load('index.html')
  .replace('<head>', '<head><meta name="chrome-and-triads-static" content="true">')
  .replace(/<link rel="stylesheet"[^>]+href="\/([^"]+)">/, (_, path) => '<style>' + load(path) + '</style>')
  .replace(
    /<script type="module"[^>]+src="\/([^"]+)"><\/script>/,
    (_, path) => '<script type="module">' + load(path).replaceAll('</script>', '<\\/script>') + '</script>',
  )
if (html.includes('src="/assets/') || html.includes('href="/assets/'))
  throw Error('Assets missing from offline build')
writeFileSync('dist/Neon-Syndicate.html', html)
writeFileSync('dist/Chrome-and-Triads.html', html)
