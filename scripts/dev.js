import { spawn, spawnSync } from 'node:child_process'
import { watch } from 'chokidar'

function build() {
  return spawnSync(process.execPath, ['scripts/build.js', '--drafts'], { stdio: 'inherit' }).status
}
if (build() !== 0) process.exit(1)
const server = spawn(
  'serve',
  ['dist', '-l', 'tcp://127.0.0.1:4321', '--no-clipboard', '--no-port-switching'],
  { stdio: 'inherit', env: { ...process.env, NO_UPDATE_CHECK: '1' } },
)
server.on('exit', (code) => process.exit(code ?? 0))
let timer
watch(['site.js', 'posts', 'src', 'public', 'about.md', 'scripts/build.js'], {
  ignoreInitial: true,
  usePolling: true,
  interval: 450,
}).on('all', () => {
  clearTimeout(timer)
  timer = setTimeout(build, 150)
})
