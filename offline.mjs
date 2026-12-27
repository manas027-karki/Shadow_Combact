// Inline the production bundle so Play.html works without a local server.
import { readFileSync, writeFileSync } from 'node:fs'
const asset = (name) => readFileSync('dist' + name, 'utf8')
const html = asset('/index.html')
  .replace(
    /<script type="module" crossorigin src="([^"]+)"><\/script>/,
    (_, name) =>
      '<script type="module">' + asset(name).replace(/<\/script/gi, '<\\/script') + '</script>',
  )
  .replace(
    /<link rel="stylesheet" crossorigin href="([^"]+)">/,
    (_, name) =>
      '<style>' +
      asset(name).replace(
        /url\(([^)]+\.woff2)\)/g,
        (_, font) => 'url(data:font/woff2;base64,' + readFileSync('dist' + font, 'base64') + ')',
      ) +
      '</style>',
  )
writeFileSync('Play.html', html)
