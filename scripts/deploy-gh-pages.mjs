import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const ROOT_DIR = process.cwd()
const DIST_DIR = path.join(ROOT_DIR, 'dist')
const CACHE_DIR = path.join(ROOT_DIR, '.gh-pages-cache')
const REMOTE_URL = 'git@github.com:jonatasge/devocionais.git'
const BRANCH = 'gh-pages'

function git(args, cwd = CACHE_DIR) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  })
}

function clearWorkingTree(dir) {
  for (const entry of fs.readdirSync(dir)) {
    if (entry === '.git') continue
    fs.rmSync(path.join(dir, entry), { recursive: true, force: true })
  }
}

function copyDirContents(src, dest) {
  fs.mkdirSync(dest, { recursive: true })
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name)
    const destPath = path.join(dest, entry.name)
    if (entry.isDirectory()) {
      copyDirContents(srcPath, destPath)
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath)
    }
  }
}

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('Pasta dist/ não encontrada. Execute npm run build primeiro.')
  }

  if (!fs.existsSync(path.join(CACHE_DIR, '.git'))) {
    fs.rmSync(CACHE_DIR, { recursive: true, force: true })
    execFileSync(
      'git',
      [
        'clone',
        '--branch',
        BRANCH,
        '--single-branch',
        '--depth',
        '1',
        REMOTE_URL,
        CACHE_DIR,
      ],
      { cwd: ROOT_DIR, stdio: 'inherit' },
    )
  } else {
    git(['fetch', 'origin', BRANCH, '--depth', '1'])
    git(['reset', '--hard', `origin/${BRANCH}`])
  }

  clearWorkingTree(CACHE_DIR)
  copyDirContents(DIST_DIR, CACHE_DIR)

  const workflowDir = path.join(CACHE_DIR, '.github', 'workflows')
  fs.mkdirSync(workflowDir, { recursive: true })
  fs.writeFileSync(
    path.join(workflowDir, 'pages.yml'),
    `name: Deploy to GitHub Pages

on:
  push:
    branches: [gh-pages]

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Setup Pages
        uses: actions/configure-pages@v5
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: '.'
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
`,
    'utf8',
  )

  git(['add', '-A'])
  const changes = git(['status', '--porcelain']).trim()
  if (!changes) {
    console.log('Nenhuma alteração em dist/ para publicar no gh-pages.')
    return
  }

  const message = `deploy: ${new Date().toISOString()}`
  git(['commit', '-m', message])
  execFileSync('git', ['push', 'origin', BRANCH], {
    cwd: CACHE_DIR,
    stdio: 'inherit',
  })
  console.log('Deploy incremental concluído no branch gh-pages!')
}

main()
