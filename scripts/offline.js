import { build } from 'esbuild'
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
const read = (path) => readFile('public/' + path, 'utf8')
const html = await read('index.html')
const css = await read('style.css')
const fontLicense = await read('art/LICENSE.txt')
const media = {}
for (const name of await readdir('public/art')) {
  if (!name.endsWith('.webp') && !name.endsWith('.woff2')) continue
  const bytes = await readFile('public/art/' + name)
  const mime = name.endsWith('webp') ? 'image/webp' : 'font/woff2'
  media[name.split('.')[0]] = 'data:' + mime + ';base64,' + bytes.toString('base64')
}
const output = await build({
  entryPoints: ['public/main.js'],
  bundle: true,
  format: 'esm',
  minify: true,
  write: false,
})
const script = output.outputFiles[0].text
const styles = `<script>
globalThis.astelArt=${JSON.stringify(media)};
const style=document.createElement('style');
style.textContent=${JSON.stringify(css)}.replace(/url\\(art\\/([\\w-]+)\\.\\w+\\)/g,(_,name)=>'url('+astelArt[name]+')');
document.head.appendChild(style);
</script>`
const result = html
  .replace(/<link[^>]+>/g, '')
  .replace('</head>', () => styles + '\n<!-- ' + fontLicense + ' -->\n</head>')
  .replace(
    /<script type="module" src="[^"]+"><\/script>/,
    () => '<script type="module">' + script + '</script>'
  )
await mkdir('dist', { recursive: true })
await writeFile('dist/Astel.html', result)
console.log('dist/Astel.html · ' + (Buffer.byteLength(result) / 1024 ** 2).toFixed(1) + ' MiB')
