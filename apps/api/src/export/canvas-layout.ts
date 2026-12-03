import type { CanvasBlock } from '../templates'
import type { CvModel } from './cv-model'

/** A4 in PostScript points, matching the studio's `aspect-[1/1.414]` paper. */
export const PAGE_WIDTH_PT = 595.28
export const PAGE_HEIGHT_PT = 841.89

/**
 * The studio sizes canvas text relative to a 620px-wide preview, so font sizes
 * stored on blocks are "pixels at 620px". Scale them onto the real page.
 */
const DESIGN_WIDTH_PX = 620

export const toPt = (px: number) => (px * PAGE_WIDTH_PT) / DESIGN_WIDTH_PX

const BODY = '#46504B'
const META = '#68716C'
const INK = '#171B19'

export type CanvasAlign = 'left' | 'center' | 'right'

type TextItem = {
  kind: 'text'
  text: string
  size: number
  color: string
  bold: boolean
  align: CanvasAlign
  lineHeight: number
  spaceBefore: number
  spaceAfter: number
  right?: { text: string, size: number, color: string }
}

type RuleItem = {
  kind: 'rule'
  color: string
  thickness: number
  spaceBefore: number
  spaceAfter: number
}

type CanvasItem = TextItem | RuleItem

export type CanvasBlockPlan = {
  id: string
  /** Page-relative geometry in points. */
  x: number
  y: number
  w: number
  h: number
  background: string | null
  items: CanvasItem[]
}

export type CanvasLine = {
  text: string
  x: number
  /** Alphabetic baseline, measured from the top of the page. */
  baseline: number
  size: number
  color: string
  bold: boolean
  align: CanvasAlign
  right?: { text: string, x: number, size: number, color: string }
  /** Set when a hairline rule follows this line (section headings). */
  underline?: string
}

export type CanvasRule = { x: number, y: number, w: number, thickness: number, color: string }

/** Final, clipped geometry for one canvas block. */
export type CanvasBlockLayout = {
  id: string
  x: number
  y: number
  w: number
  h: number
  background: string | null
  lines: CanvasLine[]
  rules: CanvasRule[]
}

export type CanvasLayout = { blocks: CanvasBlockLayout[] }

const sectionLabels: Partial<Record<CanvasBlock['type'], string>> = {
  summary: 'PROFIL',
  experience: 'PENGALAMAN',
  education: 'PENDIDIKAN',
  projects: 'PROYEK',
  skills: 'KEAHLIAN'
}

const clean = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

const splitLines = (value: string) => value
  .split(/\r?\n/)
  .map(line => line.trim())
  .filter(Boolean)

function percentX(value: number) {
  return (Math.min(100, Math.max(0, value)) / 100) * PAGE_WIDTH_PT
}

function percentY(value: number) {
  return (Math.min(100, Math.max(0, value)) / 100) * PAGE_HEIGHT_PT
}

/**
 * Turns the free-positioned canvas blocks of a template into positioned text
 * runs, mirroring `CanvasBlockContent.vue` so previews and exports agree.
 */
export function buildCanvasPlan(model: CvModel): CanvasBlockPlan[] {
  const blocks = model.template.canvas ?? []
  const accent = model.template.accent

  return blocks.map((block) => {
    const base = toPt(block.fontSize ?? 10)
    const color = block.color || accent
    const align = block.align ?? 'left'
    const bold = block.weight === 'bold' || block.weight === 'semibold'
    const items: CanvasItem[] = []

    const push = (text: string, options: Partial<TextItem> = {}) => {
      const value = clean(text)
      if (!value) return
      items.push({
        kind: 'text',
        text: value,
        size: base,
        color,
        bold,
        align,
        lineHeight: 1.35,
        spaceBefore: 0,
        spaceAfter: 0,
        ...options
      })
    }

    const gap = (amount: number) => {
      const last = items[items.length - 1]
      if (last?.kind === 'text') last.spaceAfter = amount
    }

    const pushHeading = () => {
      push(block.label || sectionLabels[block.type] || '')
      items.push({
        kind: 'rule',
        color,
        thickness: toPt(1),
        spaceBefore: base * 0.4,
        spaceAfter: base * 0.5
      })
    }

    switch (block.type) {
      case 'name':
        push(model.name)
        break

      case 'headline':
        push(model.headline)
        break

      case 'contact':
        push(model.contact.join('  ·  '))
        break

      case 'text':
        push(block.text || block.label || '')
        break

      case 'divider':
        items.push({ kind: 'rule', color, thickness: toPt(1), spaceBefore: 0, spaceAfter: 0 })
        break

      case 'summary': {
        const paragraphs = splitLines(model.summary)
        if (paragraphs.length) {
          pushHeading()
          for (const paragraph of paragraphs) {
            push(paragraph, { size: base * 0.86, color: BODY, bold: false, spaceAfter: base * 0.3 })
          }
        }
        break
      }

      case 'experience': {
        if (model.details.experiences.length) {
          pushHeading()
          for (const item of model.details.experiences) {
            push(item.role, {
              color: INK,
              bold: true,
              right: item.dates ? { text: item.dates, size: base * 0.74, color: META } : undefined
            })
            push([item.company, item.location].filter(Boolean).join(' · '), {
              size: base * 0.8,
              color: accent,
              bold: false
            })
            for (const bullet of item.bullets) {
              push(`• ${bullet}`, {
                size: base * 0.78,
                color: BODY,
                bold: false,
                spaceBefore: base * 0.15
              })
            }
            gap(base * 0.55)
          }
        }
        break
      }

      case 'education': {
        if (model.details.education.length) {
          pushHeading()
          for (const item of model.details.education) {
            push(item.title, { color: INK, bold: true })
            push([item.school, item.dates].filter(Boolean).join(' · '), {
              size: base * 0.8,
              color: BODY,
              bold: false
            })
            gap(base * 0.5)
          }
        }
        break
      }

      case 'projects': {
        if (model.details.projects.length) {
          pushHeading()
          for (const item of model.details.projects) {
            push(item.role ? `${item.name} · ${item.role}` : item.name, { color: INK, bold: true })
            for (const bullet of item.bullets) {
              push(`• ${bullet}`, {
                size: base * 0.78,
                color: BODY,
                bold: false,
                spaceBefore: base * 0.1
              })
            }
            gap(base * 0.5)
          }
        }
        break
      }

      case 'skills': {
        if (model.details.skills.length) {
          pushHeading()
          for (const item of model.details.skills) {
            push(item.level ? `${item.name} · ${item.level}` : item.name, {
              size: base * 0.82,
              color: BODY,
              bold: false,
              spaceBefore: base * 0.2
            })
          }
        }
        break
      }

      case 'rect':
      default:
        break
    }

    return {
      id: block.id,
      x: percentX(block.x),
      y: percentY(block.y),
      w: percentX(block.w),
      h: percentY(block.h),
      background: block.background || null,
      items
    } satisfies CanvasBlockPlan
  })
}

function wrapLine(text: string, maxWidth: number, measure: (value: string) => number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  if (!words.length) return []

  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (!current || measure(candidate) <= maxWidth) current = candidate
    else {
      lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  return lines
}

function truncate(text: string, maxWidth: number, measure: (value: string) => number) {
  if (measure(text) <= maxWidth) return text
  let value = text
  while (value.length > 1 && measure(`${value}…`) > maxWidth) value = value.slice(0, -1)
  return `${value.trimEnd()}…`
}

/**
 * Flows the planned blocks into concrete line positions, clipping each block to
 * its own height like the preview's `overflow-hidden`. Renderers supply the text
 * measurement so PDF, PNG, and DOCX stay consistent.
 */
export function layoutCanvasBlocks(
  plans: CanvasBlockPlan[],
  measure: (text: string, size: number, bold: boolean) => number
): CanvasLayout {
  const blocks: CanvasBlockLayout[] = []

  for (const plan of plans) {
    const lines: CanvasLine[] = []
    const rules: CanvasRule[] = []
    const bottom = plan.y + plan.h
    let cursor = plan.y
    let overflowed = false

    for (const item of plan.items) {
      if (overflowed) break

      if (item.kind === 'rule') {
        cursor += item.spaceBefore
        if (cursor > bottom) break
        rules.push({ x: plan.x, y: cursor, w: plan.w, thickness: item.thickness, color: item.color })
        // Section headings are rendered as underlined text in Word, so mark the
        // line the rule belongs to instead of drawing a floating line.
        const heading = lines[lines.length - 1]
        if (heading) heading.underline = item.color
        cursor += item.spaceAfter
        continue
      }

      cursor += item.spaceBefore
      const lineHeight = item.size * item.lineHeight
      const available = Math.max(8, plan.w)
      const measureLine = (value: string) => measure(value, item.size, item.bold)

      if (item.right) {
        const rightWidth = measure(item.right.text, item.right.size, false)
        const leftLimit = Math.max(8, available - rightWidth - item.size * 0.6)
        const leftText = truncate(item.text, leftLimit, measureLine)

        if (cursor + item.size > bottom) break
        lines.push({
          text: leftText,
          x: plan.x,
          baseline: cursor + item.size * 0.82,
          size: item.size,
          color: item.color,
          bold: item.bold,
          align: 'left',
          right: {
            text: item.right.text,
            x: plan.x + plan.w - rightWidth,
            size: item.right.size,
            color: item.right.color
          }
        })
        cursor += lineHeight
        continue
      }

      for (const paragraph of item.text.split('\n')) {
        for (const text of wrapLine(paragraph, available, measureLine)) {
          if (cursor + item.size > bottom) {
            overflowed = true
            break
          }

          const width = measureLine(text)
          const x = item.align === 'center'
            ? plan.x + (available - width) / 2
            : item.align === 'right'
              ? plan.x + plan.w - width
              : plan.x

          lines.push({
            text,
            x,
            baseline: cursor + item.size * 0.82,
            size: item.size,
            color: item.color,
            bold: item.bold,
            align: item.align
          })
          cursor += lineHeight
        }
      }

      cursor += item.spaceAfter
    }

    blocks.push({
      id: plan.id,
      x: plan.x,
      y: plan.y,
      w: plan.w,
      h: plan.h,
      background: plan.background,
      lines,
      rules
    })
  }

  return { blocks }
}
