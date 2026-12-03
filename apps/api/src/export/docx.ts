import {
  AlignmentType,
  BorderStyle,
  Document,
  FrameAnchorType,
  FrameWrap,
  HeightRule,
  Packer,
  Paragraph,
  TabStopType,
  TextRun,
  type IParagraphOptions
} from 'docx'
import type { CvModel } from './cv-model'
import {
  buildCanvasPlan,
  layoutCanvasBlocks,
  type CanvasBlockLayout
} from './canvas-layout'
import { measureCvText, CV_FONT_FAMILY, fitText } from './fonts'

const paragraph = (options: IParagraphOptions) => new Paragraph(options)

/** PostScript points → twentieths of a point, the unit Word uses. */
const toTwips = (pt: number) => Math.round(pt * 20)

const alignmentMap = {
  left: AlignmentType.LEFT,
  center: AlignmentType.CENTER,
  right: AlignmentType.RIGHT
} as const

export async function renderDocx(model: CvModel): Promise<Uint8Array> {
  const children = model.template.canvas?.length
    ? renderCanvasChildren(model)
    : renderLayoutChildren(model)

  const document = new Document({
    creator: 'Skylearn CV Generator',
    title: model.title,
    description: 'CV generated with Skylearn',
    // Inter everywhere, matching the preview and the PDF/PNG exports.
    styles: {
      default: {
        document: {
          run: { font: CV_FONT_FAMILY }
        }
      }
    },
    sections: [{
      properties: {
        page: {
          // Canvas templates position frames from the page edge, so drop the
          // margin; flowing templates keep the original comfortable margin.
          margin: model.template.canvas?.length
            ? { top: 0, right: 0, bottom: 0, left: 0 }
            : { top: 720, right: 720, bottom: 720, left: 720 }
        }
      },
      children
    }]
  })

  const buffer = await Packer.toBuffer(document)
  return new Uint8Array(buffer)
}

/**
 * Custom studio templates: each canvas block becomes a page-anchored frame, so
 * the DOCX keeps the same arrangement as the preview and the PDF/PNG exports.
 */
function renderCanvasChildren(model: CvModel): Paragraph[] {
  const plans = buildCanvasPlan(model)
  const layout = layoutCanvasBlocks(plans, measureCvText)
  const children: Paragraph[] = []

  for (const block of layout.blocks) {
    if (block.background) {
      children.push(frameParagraph(block, [new TextRun({ text: ' ' })], {
        shading: { fill: block.background.replace('#', '').toUpperCase() }
      }))
    }

    const runs: TextRun[] = []

    if (block.rules.length && !block.lines.length) {
      const rule = block.rules[0]!
      children.push(frameParagraph(block, [new TextRun({ text: ' ' })], {
        border: {
          bottom: {
            color: rule.color.replace('#', '').toUpperCase(),
            size: Math.max(2, Math.round(rule.thickness * 8)),
            style: BorderStyle.SINGLE,
            space: 0
          }
        }
      }))
      continue
    }

    if (!block.lines.length) continue

    for (const [index, line] of block.lines.entries()) {
      if (index > 0) runs.push(new TextRun({ break: 1 }))

      runs.push(new TextRun({
        text: fitText(line.right ? `${line.text}\t${line.right.text}` : line.text, line.bold ? 'bold' : 'regular'),
        bold: line.bold,
        color: line.color.replace('#', '').toUpperCase(),
        size: Math.max(2, Math.round(line.size * 2)),
        ...(line.underline ? { underline: { color: line.underline.replace('#', '').toUpperCase() } } : {})
      }))
    }

    if (!runs.length) continue

    const align = alignmentMap[block.lines[0]?.align ?? 'left']

    children.push(frameParagraph(block, runs, {
      alignment: align,
      tabStops: [{ type: TabStopType.RIGHT, position: toTwips(block.w) }]
    }))
  }

  return children
}

function frameParagraph(
  block: CanvasBlockLayout,
  runs: TextRun[],
  extra: Partial<IParagraphOptions> = {}
) {
  return paragraph({
    spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' },
    frame: {
      type: 'absolute',
      position: { x: toTwips(block.x), y: toTwips(block.y) },
      width: Math.max(120, toTwips(block.w)),
      // `EXACT` makes Word clip content that exceeds the block, matching the
      // preview's `overflow-hidden` behaviour.
      height: Math.max(40, toTwips(block.h)),
      rule: HeightRule.EXACT,
      anchor: { horizontal: FrameAnchorType.PAGE, vertical: FrameAnchorType.PAGE },
      wrap: FrameWrap.NONE,
      anchorLock: true
    },
    ...extra,
    children: runs
  })
}

/** Built-in templates: the original flowing document. */
function renderLayoutChildren(model: CvModel): Paragraph[] {
  const accent = model.template.accent.replace('#', '')

  // Same character set as the PDF/PNG exports so all three files match.
  const heading = (text: string) => paragraph({
    spacing: { before: 280, after: 120 },
    border: {
      bottom: { color: accent, size: 6, style: BorderStyle.SINGLE, space: 4 }
    },
    children: [new TextRun({ text: fitText(text.toUpperCase(), 'bold'), bold: true, color: accent, size: 24 })]
  })

  const body = (text: string, opts: { bold?: boolean, color?: string, size?: number } = {}) => paragraph({
    spacing: { after: 100, line: 320 },
    children: [new TextRun({
      text: fitText(text, opts.bold ? 'bold' : 'regular'),
      bold: opts.bold,
      color: opts.color ?? '475569',
      size: opts.size ?? 22
    })]
  })

  const children: Paragraph[] = [
    paragraph({
      alignment: model.template.layout === 'header' ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: { after: 80 },
      children: [new TextRun({ text: fitText(model.name, 'bold'), bold: true, size: 40, color: '0F172A' })]
    }),
    paragraph({
      spacing: { after: 160 },
      children: [new TextRun({ text: fitText(model.headline), size: 24, color: accent })]
    }),
    paragraph({
      spacing: { after: 220 },
      children: [new TextRun({ text: fitText(model.contact.join('  |  ')), size: 20, color: '475569' })]
    })
  ]

  for (const section of model.sections) {
    children.push(heading(section.title))
    for (const text of section.paragraphs) children.push(body(text))
    for (const item of section.entries) {
      children.push(paragraph({
        spacing: { before: 120, after: 40 },
        children: [
          new TextRun({ text: fitText(item.title, 'bold'), bold: true, size: 24, color: '0F172A' }),
          ...(item.meta ? [new TextRun({ text: `\t${fitText(item.meta)}`, size: 20, color: '64748B' })] : [])
        ]
      }))
      if (item.subtitle) children.push(body(item.subtitle, { bold: true, color: accent, size: 21 }))
      for (const bullet of item.bullets) {
        children.push(paragraph({
          bullet: { level: 0 },
          spacing: { after: 60, line: 300 },
          children: [new TextRun({ text: fitText(bullet), size: 22, color: '475569' })]
        }))
      }
    }
    if (section.chips?.length) {
      children.push(body(section.chips.join('  ·  ')))
    }
  }

  return children
}
