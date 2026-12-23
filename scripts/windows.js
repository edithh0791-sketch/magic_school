// Stage a self-contained, static copy for Go's embed.FS. The Windows player
// needs neither Node.js nor an installed copy of the repository.
import { build } from 'esbuild'
import { copyFile, cp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'

const go = process.env.GO_BIN || 'go'
const run = (args, env = {}) =>
  execFileSync(go, args, { cwd: 'windows', env: { ...process.env, ...env }, stdio: 'inherit' })
const dir = 'windows/game'
await rm(dir, { recursive: true, force: true })
await mkdir(dir, { recursive: true })
await cp('public/art', dir + '/art', { recursive: true })
for (const name of ['index.html', 'style.css', 'star.svg'])
  await copyFile('public/' + name, dir + '/' + name)
await build({
  entryPoints: ['public/main.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  outfile: dir + '/main.js',
  banner: { js: "globalThis.astelArt={};globalThis.astelLife=new EventSource('/_life');" },
})
run([
  'run',
  'github.com/akavel/rsrc@v0.10.2',
  '-arch',
  'amd64',
  '-ico',
  'Astel.ico',
  '-o',
  'rsrc_windows_amd64.syso',
])
run(
  [
    'build',
    '-buildvcs=false',
    '-trimpath',
    '-ldflags=-s -w -H=windowsgui -buildid=',
    '-o',
    '../Astel.exe',
    '.',
  ],
  { GOOS: 'windows', GOARCH: 'amd64', CGO_ENABLED: '0' }
)
const size = (await stat('Astel.exe')).size
if (size >= 100 * 1024 * 1024) throw new Error('Windows package exceeds GitHub file size limit')
const hash = createHash('sha256')
  .update(await readFile('Astel.exe'))
  .digest('hex')
await writeFile('Astel.exe.sha256', hash + '  Astel.exe\n')
console.log('Astel.exe · ' + (size / 1024 ** 2).toFixed(1) + ' MiB · ' + hash)
