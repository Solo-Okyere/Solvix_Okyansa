import { spawn } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = dirname(fileURLToPath(import.meta.url))
const appDir = join(rootDir, '..')

const commands = [
  ['client', join(appDir, 'client'), [join(appDir, 'node_modules', 'vite', 'bin', 'vite.js')]],
  ['server', join(appDir, 'server'), [join(appDir, 'node_modules', 'tsx', 'dist', 'cli.mjs'), 'watch', 'src/index.ts']],
]

const children = commands.map(([name, cwd, args]) => {
  const child = spawn(process.execPath, args, {
    cwd,
    stdio: 'inherit',
    env: process.env,
    windowsHide: true,
  })

  child.on('exit', (code, signal) => {
    if (code === 0 || signal) return
    console.error(`${name} exited with code ${code}`)
    shutdown(code || 1)
  })

  return child
})

let shuttingDown = false

function shutdown(code = 0) {
  if (shuttingDown) return
  shuttingDown = true

  for (const child of children) {
    if (!child.killed) {
      child.kill()
    }
  }

  process.exitCode = code
}

process.on('SIGINT', () => shutdown())
process.on('SIGTERM', () => shutdown())
