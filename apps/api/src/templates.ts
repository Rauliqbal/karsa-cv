export type CvTemplateLayout = 'classic' | 'sidebar' | 'header' | 'compact'

export const canvasBlockTypes = [
  'name',
  'headline',
  'contact',
  'summary',
  'experience',
  'education',
  'projects',
  'skills',
  'text',
  'divider',
  'rect'
] as const

export type CanvasBlockType = (typeof canvasBlockTypes)[number]

/** A free-positioned block on the A4 canvas. x/y/w/h are percentages of the page. */
export type CanvasBlock = {
  id: string
  type: CanvasBlockType
  x: number
  y: number
  w: number
  h: number
  label?: string
  text?: string
  fontSize?: number
  color?: string
  align?: 'left' | 'center' | 'right'
  weight?: 'normal' | 'semibold' | 'bold'
  background?: string
}

export type CvTemplate = {
  id: string
  name: string
  category: 'ats' | 'design'
  description: string
  accent: string
  soft: string
  layout: CvTemplateLayout
  highlights: string[]
  /** Canvas blocks are present on templates made in the creator studio. */
  canvas?: CanvasBlock[]
  custom?: boolean
  ownerId?: string | null
  isPublished?: boolean
  createdAt?: string
  updatedAt?: string
}

export const templates: CvTemplate[] = [
  {
    id: 'sky-ats',
    name: 'Sky ATS',
    category: 'ats',
    description: 'Clean single-column layout that parses well in applicant tracking systems.',
    accent: '#3B82F6',
    soft: '#DBEAFE',
    layout: 'classic',
    highlights: ['Single column', 'Keyword friendly', 'No graphics']
  },
  {
    id: 'classic-ats',
    name: 'Classic ATS',
    category: 'ats',
    description: 'Traditional black-and-white CV with simple headings and no graphics.',
    accent: '#0F172A',
    soft: '#F1F5F9',
    layout: 'classic',
    highlights: ['Black & white', 'Traditional', 'Parses easily']
  },
  {
    id: 'grid-ats',
    name: 'Grid ATS',
    category: 'ats',
    description: 'Structured ATS-friendly sections with clear dates and keyword-rich lines.',
    accent: '#16A34A',
    soft: '#DCFCE7',
    layout: 'compact',
    highlights: ['Tinted headings', 'Clear dates', 'Compact']
  },
  {
    id: 'leaf-modern',
    name: 'Leaf Modern',
    category: 'design',
    description: 'Left rail with contact details and skills, generous reading column.',
    accent: '#16A34A',
    soft: '#DCFCE7',
    layout: 'sidebar',
    highlights: ['Two columns', 'Contact rail', 'Generous spacing']
  },
  {
    id: 'sun-creative',
    name: 'Sun Creative',
    category: 'design',
    description: 'Warm sun accent and card-like sections for creative roles.',
    accent: '#D97706',
    soft: '#FEF3C7',
    layout: 'header',
    highlights: ['Warm banner', 'Card sections', 'Friendly']
  },
  {
    id: 'berry-compact',
    name: 'Berry Compact',
    category: 'design',
    description: 'Modern two-page-ready layout with berry accents and tight rhythm.',
    accent: '#A855F7',
    soft: '#F3E8FF',
    layout: 'sidebar',
    highlights: ['Modern rail', 'Dense but clear', 'Standout accent']
  }
]

export function getTemplate(id: string | undefined): CvTemplate {
  return templates.find(template => template.id === id) ?? templates[0]!
}

const layouts: CvTemplateLayout[] = ['classic', 'sidebar', 'header', 'compact']

export function isTemplateLayout(value: unknown): value is CvTemplateLayout {
  return typeof value === 'string' && (layouts as string[]).includes(value)
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const asString = (value: unknown, fallback = '') =>
  typeof value === 'string' ? value : value == null ? fallback : String(value)

const asNumber = (value: unknown, fallback: number) =>
  typeof value === 'number' && Number.isFinite(value) ? value : Number(value) || fallback

const hexPattern = /^#[0-9a-f]{6}$/i

export function asHex(value: unknown, fallback: string) {
  const candidate = asString(value).trim()
  return hexPattern.test(candidate) ? candidate : fallback
}

function asAlign(value: unknown): CanvasBlock['align'] {
  return value === 'center' || value === 'right' ? value : 'left'
}

function asWeight(value: unknown): CanvasBlock['weight'] {
  return value === 'semibold' || value === 'bold' ? value : 'normal'
}

function asBlockType(value: unknown): CanvasBlockType {
  return (canvasBlockTypes as readonly string[]).includes(String(value))
    ? value as CanvasBlockType
    : 'text'
}

/** Normalises untrusted canvas JSON from the database or API into safe blocks. */
export function normaliseCanvas(value: unknown): CanvasBlock[] {
  const list = Array.isArray(value) ? value : []

  return list.slice(0, 80).map((raw, index) => {
    const block = (raw ?? {}) as Record<string, unknown>
    return {
      id: asString(block.id) || `block-${index + 1}`,
      type: asBlockType(block.type),
      x: clamp(asNumber(block.x, 5), 0, 100),
      y: clamp(asNumber(block.y, 5), 0, 100),
      w: clamp(asNumber(block.w, 40), 2, 100),
      h: clamp(asNumber(block.h, 8), 1, 100),
      label: asString(block.label).slice(0, 120),
      text: asString(block.text).slice(0, 4000),
      fontSize: clamp(asNumber(block.fontSize, 10), 5, 64),
      color: asHex(block.color, '#171B19'),
      align: asAlign(block.align),
      weight: asWeight(block.weight),
      background: asHex(block.background, '')
    } satisfies CanvasBlock
  })
}
