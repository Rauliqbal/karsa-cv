import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createCanvas, GlobalFonts } from '@napi-rs/canvas'
import * as fontkit from '@pdf-lib/fontkit'

/**
 * CV exports (PDF, PNG, DOCX) all use Inter so a downloaded file matches the
 * on-screen preview. The TTFs are bundled in `apps/api/assets/fonts`.
 */
export const CV_FONT_FAMILY = 'Inter'

const fontDir = resolve(import.meta.dir, '../../assets/fonts')
const regularPath = resolve(fontDir, 'Inter-Regular.ttf')
const boldPath = resolve(fontDir, 'Inter-Bold.ttf')

export type FontWeight = 'regular' | 'bold'

const files: Record<FontWeight, string> = {
  regular: regularPath,
  bold: boldPath
}

const fontCache = new Map<FontWeight, Uint8Array>()

/** Raw TTF bytes, memoised because exporters run once per request. */
export function loadCvFont(weight: FontWeight): Uint8Array {
  const cached = fontCache.get(weight)
  if (cached) return cached

  const bytes = new Uint8Array(readFileSync(files[weight]))
  fontCache.set(weight, bytes)
  return bytes
}

/**
 * Typographic punctuation that Inter renders fine but that some consumers
 * mangle, normalised to plain ASCII. Characters without a glyph (emoji, CJK,
 * …) are dropped so text never turns into tofu boxes.
 */
const replacements: Record<string, string> = {
  '\u2018': "'",
  '\u2019': "'",
  '\u201C': '"',
  '\u201D': '"',
  '\u2026': '...',
  '\u00A0': ' '
}

const glyphSupport = new Map<FontWeight, (codePoint: number) => boolean>()

function supports(weight: FontWeight): (codePoint: number) => boolean {
  const cached = glyphSupport.get(weight)
  if (cached) return cached

  const font = fontkit.create(loadCvFont(weight))
  const check = (codePoint: number) => font.hasGlyphForCodePoint(codePoint)
  glyphSupport.set(weight, check)
  return check
}

/** Text the embedded font can actually render, with safe punctuation. */
export function fitText(text: string, weight: FontWeight = 'regular'): string {
  const hasGlyph = supports(weight)
  let out = ''

  for (const char of text) {
    const codePoint = char.codePointAt(0)
    if (codePoint === undefined) continue
    if (codePoint === 0x0A || hasGlyph(codePoint)) {
      out += char
      continue
    }
    const replacement = replacements[char]
    if (replacement) out += replacement
  }

  return out
}

let registered = false

/** Registers Inter with `@napi-rs/canvas` for the PNG renderer and measuring. */
export function registerCvFonts() {
  if (registered) return
  if (existsSync(regularPath)) {
    GlobalFonts.registerFromPath(regularPath, CV_FONT_FAMILY, { weight: '400' })
  }
  if (existsSync(boldPath)) {
    GlobalFonts.registerFromPath(boldPath, CV_FONT_FAMILY, { weight: '700' })
  }
  registered = true
}

/** CSS font shorthand body shared by the canvas renderer and measurement. */
export function cvCanvasFont(size: number, bold: boolean): string {
  return `${bold ? 'bold ' : ''}${size}px ${CV_FONT_FAMILY}, sans-serif`
}

let measureContext: ReturnType<ReturnType<typeof createCanvas>['getContext']> | null = null

/** Measures text exactly like the PNG export so all formats wrap alike. */
export function measureCvText(text: string, size: number, bold: boolean): number {
  registerCvFonts()
  if (!measureContext) measureContext = createCanvas(16, 16).getContext('2d')
  measureContext.font = cvCanvasFont(size, bold)
  return measureContext.measureText(fitText(text, bold ? 'bold' : 'regular')).width
}
