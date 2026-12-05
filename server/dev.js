import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const children = [
  spawn(process.execPath, ['server/index.js'], { cwd: root, stdio: 'inherit', env: process.env }),
  spawn(process.execPath, ['node_modules/vite/bin/vite.js'], { cwd: root, stdio: 'inherit', env: process.env }),
]
let shuttingDown = false
function stop(code = 0) {
  if (shuttingDown) return
  shuttingDown = true
  for (const child of children) if (!child.killed) child.kill()
  process.exitCode = code
}
for (const child of children) child.on('exit', (code) => { if (!shuttingDown && code) stop(code) })
process.on('SIGINT', () => stop())
process.on('SIGTERM', () => stop())
