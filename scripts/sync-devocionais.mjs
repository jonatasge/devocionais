import fs from 'node:fs'
import path from 'node:path'

const ROOT_DIR = process.cwd()
const RAW_DIR = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(ROOT_DIR, 'raw-files')
const PUBLIC_BASE = path.join(ROOT_DIR, 'public', 'devocionais')
const HTML_OUT = path.join(PUBLIC_BASE, 'html')
const AUDIO_OUT = path.join(PUBLIC_BASE, 'audio')
const MANIFEST_PATH = path.join(PUBLIC_BASE, 'manifest.json')
const MIN_TOTAL_DAYS = 148

const AUDIO_EXTENSIONS = ['.mp3.mpeg', '.mp3', '.mpeg', '.m4a', '.ogg', '.wav']

function extractDayNumber(fileName) {
  const match = fileName.match(/(?:dia|day)[\s_-]*0*(\d+)/i)
  if (!match) return null
  const num = Number.parseInt(match[1], 10)
  return Number.isFinite(num) && num > 0 ? num : null
}

function isAudioFile(fileName) {
  const lower = fileName.toLowerCase()
  return AUDIO_EXTENSIONS.some((ext) => lower.endsWith(ext))
}

function padDay(day) {
  return String(day).padStart(3, '0')
}

function main() {
  fs.mkdirSync(HTML_OUT, { recursive: true })
  fs.mkdirSync(AUDIO_OUT, { recursive: true })

  const entriesByDay = new Map()
  let maxDay = MIN_TOTAL_DAYS

  if (fs.existsSync(RAW_DIR)) {
    const files = fs.readdirSync(RAW_DIR).sort()

    for (const fileName of files) {
      const fullPath = path.join(RAW_DIR, fileName)
      if (!fs.statSync(fullPath).isFile()) continue

      const day = extractDayNumber(fileName)
      if (!day) continue

      if (day > maxDay) maxDay = day

      if (!entriesByDay.has(day)) {
        entriesByDay.set(day, {
          day,
          htmlPath: null,
          audioPath: null,
          htmlFileName: null,
          audioFileName: null,
        })
      }

      const entry = entriesByDay.get(day)
      const lower = fileName.toLowerCase()

      if (lower.endsWith('.html') || lower.endsWith('.htm')) {
        const targetName = `dia-${padDay(day)}.html`
        const rawHtml = fs.readFileSync(fullPath, 'utf8')
        const cleanedHtml = rawHtml.replace(
          /<div\s+class=["']nav["'][^>]*>[\s\S]*?<\/div>/gi,
          '',
        )
        fs.writeFileSync(path.join(HTML_OUT, targetName), cleanedHtml, 'utf8')
        entry.htmlPath = `/devocionais/html/${targetName}`
        entry.htmlFileName = fileName
      } else if (isAudioFile(fileName)) {
        const targetExt = lower.endsWith('.mp3.mpeg') || lower.endsWith('.mp3')
          ? '.mp3'
          : path.extname(fileName).toLowerCase()
        const targetName = `dia-${padDay(day)}${targetExt}`
        fs.copyFileSync(fullPath, path.join(AUDIO_OUT, targetName))
        entry.audioPath = `/devocionais/audio/${targetName}`
        entry.audioFileName = fileName
      }
    }
  }

  const days = []
  for (let day = 1; day <= maxDay; day += 1) {
    days.push(
      entriesByDay.get(day) ?? {
        day,
        htmlPath: null,
        audioPath: null,
        htmlFileName: null,
        audioFileName: null,
      },
    )
  }

  const manifest = {
    totalDays: maxDay,
    days,
  }

  fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')
  console.log(
    `Manifesto gerado em ${MANIFEST_PATH} (${days.length} dias, ${entriesByDay.size} dias com arquivos).`,
  )
}

main()
