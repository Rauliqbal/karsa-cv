import { createCanvas, type CanvasRenderingContext2D } from '@napi-rs/canvas'
import type { CvModel } from './cv-model'
import { buildCanvasPlan, layoutCanvasBlocks, PAGE_HEIGHT_PT, PAGE_WIDTH_PT } from './canvas-layout'
import { cvCanvasFont, fitText, registerCvFonts } from './fonts'

const WIDTH = 1240
const HEIGHT = 1754
const MARGIN = 72
/** Points → PNG pixels. Keeps the export at ~2x the A4 point grid. */
const SCALE = WIDTH / PAGE_WIDTH_PT

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (ctx.measureText(candidate).width <= maxWidth || !current) current = candidate
    else {
      lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  return lines
}

export async function renderPng(model: CvModel): Promise<Uint8Array> {
  registerCvFonts()

  const canvas = createCanvas(WIDTH, HEIGHT)
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  if (model.template.canvas?.length) {
    renderCanvasTemplate(ctx, model)
  } else {
    renderLayoutTemplate(ctx, model)
  }

  return canvas.encode('png')
}

/**
 * Custom studio templates: draw the stored canvas blocks at their real
 * positions so the PNG matches the preview and the PDF.
 */
function renderCanvasTemplate(ctx: CanvasRenderingContext2D, model: CvModel) {
  const plans = buildCanvasPlan(model)

  // The layout works in page points, so convert the measured pixel width back
  // to points; otherwise every line wraps ~2x too early.
  const measure = (text: string, size: number, bold: boolean) => {
    ctx.font = cvCanvasFont(size * SCALE, bold)
    return ctx.measureText(fitText(text, bold ? 'bold' : 'regular')).width / SCALE
  }

  const layout = layoutCanvasBlocks(plans, measure)

  for (const block of layout.blocks) {
    if (block.background) {
      ctx.fillStyle = block.background
      ctx.fillRect(block.x * SCALE, block.y * SCALE, block.w * SCALE, block.h * SCALE)
    }

    for (const rule of block.rules) {
      ctx.fillStyle = rule.color
      ctx.fillRect(rule.x * SCALE, rule.y * SCALE, rule.w * SCALE, Math.max(1, rule.thickness * SCALE))
    }

    ctx.textBaseline = 'alphabetic'
    for (const line of block.lines) {
      ctx.font = cvCanvasFont(line.size * SCALE, line.bold)
      ctx.fillStyle = line.color
      ctx.fillText(fitText(line.text, line.bold ? 'bold' : 'regular'), line.x * SCALE, line.baseline * SCALE)

      if (line.right) {
        ctx.font = cvCanvasFont(line.right.size * SCALE, false)
        ctx.fillStyle = line.right.color
        ctx.fillText(fitText(line.right.text), line.right.x * SCALE, line.baseline * SCALE)
      }
    }
  }
}

/** Built-in templates: the original flowing layout. */
function renderLayoutTemplate(ctx: CanvasRenderingContext2D, model: CvModel) {
  const sidebar = model.template.layout === 'sidebar'
  const railWidth = 320
  const contentX = sidebar ? railWidth + 56 : MARGIN
  const contentWidth = WIDTH - contentX - MARGIN

  if (sidebar) {
    ctx.fillStyle = model.template.soft
    ctx.fillRect(0, 0, railWidth, HEIGHT)
    ctx.fillStyle = model.template.accent
    ctx.fillRect(railWidth - 6, 0, 6, HEIGHT)
  }

  if (model.template.layout === 'header') {
    ctx.fillStyle = model.template.accent
    ctx.fillRect(0, 0, WIDTH, 190)
  }

  let y = model.template.layout === 'header' ? 250 : MARGIN + 20

  const setFont = (size: number, bold = false) => {
    ctx.font = cvCanvasFont(size, bold)
  }

  const paragraph = (text: string, x: number, width: number, size: number, color: string, bold = false, lineHeight = size * 1.55) => {
    setFont(size, bold)
    ctx.fillStyle = color
    for (const line of wrap(ctx, fitText(text, bold ? 'bold' : 'regular'), width)) {
      if (y > HEIGHT - MARGIN) return
      ctx.fillText(line, x, y)
      y += lineHeight
    }
  }

  const drawHeading = (title: string) => {
    y += 18
    setFont(22, true)
    ctx.fillStyle = model.template.accent
    ctx.fillText(fitText(title.toUpperCase()), contentX, y)
    y += 14
    ctx.strokeStyle = model.template.accent
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(contentX, y)
    ctx.lineTo(contentX + contentWidth, y)
    ctx.stroke()
    y += 38
  }

  // Name and contact block
  const nameColor = model.template.layout === 'header' ? '#FFFFFF' : '#0F172A'
  if (model.template.layout === 'header') {
    setFont(58, true)
    ctx.fillStyle = nameColor
    ctx.fillText(fitText(model.name, 'bold'), MARGIN, 110)
    setFont(24)
    ctx.fillStyle = '#FFFFFF'
    ctx.fillText(fitText(model.headline), MARGIN, 150)
    y = 250
  } else if (sidebar) {
    setFont(42, true)
    ctx.fillStyle = '#0F172A'
    for (const line of wrap(ctx, fitText(model.name, 'bold'), railWidth - 80)) {
      ctx.fillText(line, 40, y)
      y += 46
    }
    y += 8
  } else {
    setFont(52, true)
    ctx.fillStyle = '#0F172A'
    ctx.fillText(fitText(model.name, 'bold'), MARGIN, y)
    y += 44
    setFont(24)
    ctx.fillStyle = model.template.accent
    ctx.fillText(fitText(model.headline), MARGIN, y)
    y += 40
  }

  paragraph(model.contact.join('  |  '), sidebar ? 40 : contentX, sidebar ? railWidth - 80 : contentWidth, sidebar ? 19 : 20, '#475569')

  if (sidebar) {
    y += 28
    const skills = model.sections.find(section => section.key === 'skills')
    if (skills?.chips?.length) {
      drawHeadingInRail(skills.title)
      for (const chip of skills.chips) paragraph(chip, 40, railWidth - 80, 20, '#475569')
    }
    y = 250
    ctx.strokeStyle = model.template.accent
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(contentX, y - 36)
    ctx.lineTo(WIDTH - MARGIN, y - 36)
    ctx.stroke()
  }

  function drawHeadingInRail(title: string) {
    setFont(20, true)
    ctx.fillStyle = model.template.accent
    ctx.fillText(fitText(title, 'bold'), 40, y)
    y += 28
  }

  for (const section of model.sections) {
    if (sidebar && section.key === 'skills') continue
    if (y > HEIGHT - 200) break
    drawHeading(section.title)
    for (const text of section.paragraphs) {
      paragraph(text, contentX, contentWidth, 21, '#475569')
      y += 10
    }
    for (const item of section.entries) {
      if (y > HEIGHT - 160) break
      setFont(23, true)
      ctx.fillStyle = '#0F172A'
      ctx.fillText(fitText(item.title || item.subtitle, 'bold'), contentX, y)
      if (item.meta) {
        setFont(18)
        ctx.fillStyle = '#94A3B8'
        const meta = fitText(item.meta)
        const metaWidth = ctx.measureText(meta).width
        ctx.fillText(meta, contentX + contentWidth - metaWidth, y)
      }
      y += 30
      if (item.subtitle) {
        paragraph(item.subtitle, contentX, contentWidth, 20, model.template.accent, true, 28)
      }
      for (const bullet of item.bullets) {
        paragraph(`• ${bullet}`, contentX + 8, contentWidth - 16, 20, '#475569', false, 30)
      }
      y += 18
    }
    if (section.chips?.length && !sidebar) {
      paragraph(section.chips.join('  ·  '), contentX, contentWidth, 20, '#475569')
    }
  }
}
