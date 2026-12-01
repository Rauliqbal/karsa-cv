import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import type { CvModel } from './cv-model'

const safeText = (value: string) => value
  .replace(/[–—]/g, '-')
  .replace(/·/g, '|')
  .replace(/[“”]/g, '"')
  .replace(/[‘’]/g, "'")
  .replace(/[^\x20-\x7E]/g, '')

function hexToRgb(hex: string) {
  const value = hex.replace('#', '')
  return rgb(
    parseInt(value.slice(0, 2), 16) / 255,
    parseInt(value.slice(2, 4), 16) / 255,
    parseInt(value.slice(4, 6), 16) / 255
  )
}

type Cursor = {
  page: PDFPage
  y: number
}

export async function renderPdf(model: CvModel): Promise<Uint8Array> {
  const pdf = await PDFDocument.create()
  const regular = await pdf.embedFont(StandardFonts.Helvetica)
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const accent = hexToRgb(model.template.accent)
  const ink = hexToRgb('#0F172A')
  const muted = hexToRgb('#475569')
  const soft = hexToRgb(model.template.soft)
  const margin = 48

  const sidebar = model.template.layout === 'sidebar'
  const railWidth = 190
  const contentX = sidebar ? railWidth + 34 : margin
  const contentWidth = 595 - contentX - margin

  let cursor: Cursor = { page: pdf.addPage([595, 842]), y: 842 - margin }

  const decoratePage = (page: PDFPage) => {
    if (!sidebar) return
    page.drawRectangle({ x: 0, y: 0, width: railWidth, height: 842, color: soft })
    page.drawRectangle({ x: railWidth - 2, y: 0, width: 2, height: 842, color: accent })
  }
  decoratePage(cursor.page)

  const nextPage = () => {
    cursor = { page: pdf.addPage([595, 842]), y: 842 - margin }
    decoratePage(cursor.page)
  }

  const ensure = (height: number) => {
    if (cursor.y - height < margin) nextPage()
  }

  const draw = (text: string, x: number, y: number, size: number, font: PDFFont, color = ink) => {
    cursor.page.drawText(safeText(text), { x, y, size, font, color })
  }

  const wrap = (text: string, width: number, font: PDFFont, size: number) => {
    const lines: string[] = []
    let current = ''
    for (const word of safeText(text).split(/\s+/).filter(Boolean)) {
      const candidate = current ? `${current} ${word}` : word
      if (font.widthOfTextAtSize(candidate, size) <= width || !current) {
        current = candidate
      } else {
        lines.push(current)
        current = word
      }
    }
    if (current) lines.push(current)
    return lines
  }

  const paragraph = (text: string, x: number, width: number, size: number, color = muted) => {
    for (const line of wrap(text, width, regular, size)) {
      ensure(size + 6)
      draw(line, x, cursor.y, size, regular, color)
      cursor.y -= size * 1.5
    }
  }

  const sectionTitleInRail = (title: string) => {
    draw(title, 24, cursor.y, 10, bold, accent)
    cursor.y -= 16
  }

  const sectionTitle = (title: string) => {
    ensure(40)
    cursor.y -= 10
    if (model.template.layout === 'compact') {
      cursor.page.drawRectangle({ x: contentX, y: cursor.y - 4, width: contentWidth, height: 22, color: soft })
    }
    draw(title.toUpperCase(), contentX + 4, cursor.y, 11, bold, accent)
    cursor.y -= 10
    cursor.page.drawLine({
      start: { x: contentX, y: cursor.y },
      end: { x: contentX + contentWidth, y: cursor.y },
      thickness: 0.8,
      color: model.template.layout === 'classic' ? muted : accent
    })
    cursor.y -= 18
  }

  const entry = (item: CvModel['sections'][number]['entries'][number]) => {
    const metaWidth = 120
    ensure(46)
    draw(item.title || item.subtitle, contentX, cursor.y, 11, bold)
    if (item.meta) {
      const meta = safeText(item.meta)
      draw(meta, contentX + contentWidth - Math.min(regular.widthOfTextAtSize(meta, 9), metaWidth), cursor.y, 9, regular, muted)
    }
    cursor.y -= 15
    if (item.subtitle) {
      draw(item.subtitle, contentX, cursor.y, 10, italicLike(regular), muted)
      cursor.y -= 15
    }
    for (const bullet of item.bullets) {
      paragraph(`- ${bullet}`, contentX + 4, contentWidth - 8, 10)
    }
    cursor.y -= 6
  }

  // Header
  if (model.template.layout === 'header') {
    cursor.page.drawRectangle({ x: 0, y: 742, width: 595, height: 100, color: accent })
    draw(model.name, margin, 800, 26, bold, rgb(1, 1, 1))
    if (model.headline) draw(model.headline, margin, 772, 12, regular, rgb(1, 1, 1))
    cursor.y = 724
    paragraph(model.contact.join('  |  '), margin, 499, 9)
  } else if (sidebar) {
    draw(model.name, 24, cursor.y, 20, bold)
    cursor.y -= 20
    paragraph(model.headline, 24, railWidth - 48, 10, accent)
    paragraph(model.contact.join('\n'), 24, railWidth - 48, 9)
    cursor.y -= 8
    const skillSection = model.sections.find(section => section.title === 'Skills')
    if (skillSection?.chips?.length) {
      sectionTitleInRail('SKILLS')
      for (const chip of skillSection.chips) paragraph(chip, 24, railWidth - 48, 9)
    }
    cursor.y = 842 - margin
    cursor.page.drawLine({
      start: { x: contentX, y: cursor.y + 6 },
      end: { x: 595 - margin, y: cursor.y + 6 },
      thickness: 0.8,
      color: accent
    })
  } else {
    draw(model.name, margin, cursor.y, 24, bold)
    cursor.y -= 26
    if (model.headline) {
      draw(model.headline, margin, cursor.y, 12, regular, accent)
      cursor.y -= 20
    }
    paragraph(model.contact.join('  |  '), margin, contentWidth, 9)
  }

  for (const section of model.sections) {
    if (sidebar && section.title === 'Skills') continue
    sectionTitle(section.title)
    for (const text of section.paragraphs) paragraph(text, contentX, contentWidth, 10)
    for (const item of section.entries) entry(item)
    if (section.chips?.length && !sidebar) {
      paragraph(section.chips.join('  |  '), contentX, contentWidth, 10)
    }
  }

  await pdf.setTitle(model.title)
  await pdf.setAuthor(model.name)
  await pdf.setProducer('Skylearn CV Generator')

  return pdf.save()
}

function italicLike(font: PDFFont) {
  // Standard fonts don't ship a dedicated italic in every viewer; Helvetica reads
  // cleanly as a subtitle and keeps the PDF small and ATS-parseable.
  return font
}
