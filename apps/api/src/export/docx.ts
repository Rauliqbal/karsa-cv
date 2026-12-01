import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
  type IParagraphOptions
} from 'docx'
import type { CvModel } from './cv-model'

const paragraph = (options: IParagraphOptions) => new Paragraph(options)

export async function renderDocx(model: CvModel): Promise<Uint8Array> {
  const accent = model.template.accent.replace('#', '')

  const heading = (text: string) => paragraph({
    spacing: { before: 280, after: 120 },
    border: {
      bottom: { color: accent, size: 6, style: BorderStyle.SINGLE, space: 4 }
    },
    children: [new TextRun({ text: text.toUpperCase(), bold: true, color: accent, size: 24 })]
  })

  const body = (text: string, opts: { bold?: boolean, color?: string, size?: number } = {}) => paragraph({
    spacing: { after: 100, line: 320 },
    children: [new TextRun({
      text,
      bold: opts.bold,
      color: opts.color ?? '475569',
      size: opts.size ?? 22
    })]
  })

  const children: Paragraph[] = [
    paragraph({
      alignment: model.template.layout === 'header' ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: { after: 80 },
      children: [new TextRun({ text: model.name, bold: true, size: 40, color: '0F172A' })]
    }),
    paragraph({
      spacing: { after: 160 },
      children: [new TextRun({ text: model.headline, size: 24, color: accent })]
    }),
    paragraph({
      spacing: { after: 220 },
      children: [new TextRun({ text: model.contact.join('  |  '), size: 20, color: '475569' })]
    })
  ]

  for (const section of model.sections) {
    children.push(heading(section.title))
    for (const text of section.paragraphs) children.push(body(text))
    for (const item of section.entries) {
      children.push(paragraph({
        spacing: { before: 120, after: 40 },
        children: [
          new TextRun({ text: item.title, bold: true, size: 24, color: '0F172A' }),
          ...(item.meta ? [new TextRun({ text: `\t${item.meta}`, size: 20, color: '64748B' })] : [])
        ]
      }))
      if (item.subtitle) children.push(body(item.subtitle, { bold: true, color: accent, size: 21 }))
      for (const bullet of item.bullets) {
        children.push(paragraph({
          bullet: { level: 0 },
          spacing: { after: 60, line: 300 },
          children: [new TextRun({ text: bullet, size: 22, color: '475569' })]
        }))
      }
    }
    if (section.chips?.length) {
      children.push(body(section.chips.join('  ·  ')))
    }
  }

  const document = new Document({
    creator: 'Skylearn CV Generator',
    title: model.title,
    description: 'ATS-friendly CV generated with Skylearn',
    sections: [{
      properties: {
        page: {
          margin: { top: 720, right: 720, bottom: 720, left: 720 }
        }
      },
      children
    }]
  })

  const buffer = await Packer.toBuffer(document)
  return new Uint8Array(buffer)
}
