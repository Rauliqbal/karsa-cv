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

export type CanvasBlock = {
  id: string
  type: CanvasBlockType
  /** Position and size in percentages of the A4 canvas. */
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
  canvas?: CanvasBlock[]
  custom?: boolean
  ownerId?: string | null
  isPublished?: boolean
  createdAt?: string
  updatedAt?: string
}

export type CanvasBlockMeta = {
  type: CanvasBlockType
  label: string
  icon: string
  hint: string
}

export const canvasBlockMeta: CanvasBlockMeta[] = [
  { type: 'name', label: 'Nama', icon: 'i-lucide-type', hint: 'Nama lengkap dari biodata' },
  { type: 'headline', label: 'Headline', icon: 'i-lucide-heading-2', hint: 'Jabatan atau tagline' },
  { type: 'contact', label: 'Kontak', icon: 'i-lucide-mail', hint: 'Email, telepon, tautan' },
  { type: 'summary', label: 'Ringkasan', icon: 'i-lucide-align-left', hint: 'Paragraf profil' },
  { type: 'experience', label: 'Pengalaman', icon: 'i-lucide-briefcase-business', hint: 'Daftar pengalaman kerja' },
  { type: 'education', label: 'Pendidikan', icon: 'i-lucide-graduation-cap', hint: 'Riwayat pendidikan' },
  { type: 'projects', label: 'Proyek', icon: 'i-lucide-folder-kanban', hint: 'Proyek pilihan' },
  { type: 'skills', label: 'Keahlian', icon: 'i-lucide-sparkles', hint: 'Daftar keahlian' },
  { type: 'text', label: 'Teks statis', icon: 'i-lucide-text-cursor-input', hint: 'Judul atau catatan tetap' },
  { type: 'divider', label: 'Garis', icon: 'i-lucide-minus', hint: 'Pemisah horizontal' },
  { type: 'rect', label: 'Bentuk', icon: 'i-lucide-square', hint: 'Blok warna latar' }
]

export const cvTemplates: CvTemplate[] = [
  {
    id: 'sky-ats',
    name: 'Sky ATS',
    category: 'ats',
    description: 'A clean single-column CV that reads well for people and applicant tracking systems.',
    accent: '#3B82F6',
    soft: '#DBEAFE',
    layout: 'classic',
    highlights: ['Single column', 'Keyword friendly', 'No graphics']
  },
  {
    id: 'classic-ats',
    name: 'Classic ATS',
    category: 'ats',
    description: 'Traditional, quiet, and dependable. Best for government roles and large companies.',
    accent: '#0F172A',
    soft: '#F1F5F9',
    layout: 'classic',
    highlights: ['Black & white', 'Traditional', 'Parses easily']
  },
  {
    id: 'grid-ats',
    name: 'Grid ATS',
    category: 'ats',
    description: 'Structured sections with tinted headings and clear dates for skimming recruiters.',
    accent: '#16A34A',
    soft: '#DCFCE7',
    layout: 'compact',
    highlights: ['Tinted headings', 'Clear dates', 'Compact']
  },
  {
    id: 'leaf-modern',
    name: 'Leaf Modern',
    category: 'design',
    description: 'A calm two-column layout with a contact rail and plenty of room to read.',
    accent: '#16A34A',
    soft: '#DCFCE7',
    layout: 'sidebar',
    highlights: ['Two columns', 'Contact rail', 'Generous spacing']
  },
  {
    id: 'sun-creative',
    name: 'Sun Creative',
    category: 'design',
    description: 'A warm banner and card-like sections for design, teaching, and community roles.',
    accent: '#D97706',
    soft: '#FEF3C7',
    layout: 'header',
    highlights: ['Warm banner', 'Card sections', 'Friendly']
  },
  {
    id: 'berry-compact',
    name: 'Berry Compact',
    category: 'design',
    description: 'A modern sidebar layout that fits a lot of substance without feeling crowded.',
    accent: '#A855F7',
    soft: '#F3E8FF',
    layout: 'sidebar',
    highlights: ['Modern rail', 'Dense but clear', 'Standout accent']
  }
]

export function findTemplate(id: string | undefined) {
  return cvTemplates.find(template => template.id === id) ?? cvTemplates[0]!
}

const canvasId = () => typeof crypto !== 'undefined' && 'randomUUID' in crypto
  ? crypto.randomUUID()
  : `block-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

export function createCanvasBlock(
  type: CanvasBlockType,
  position?: { x?: number, y?: number },
  colors: { accent?: string, soft?: string } = {}
): CanvasBlock {
  const accent = colors.accent ?? '#173D32'
  const soft = colors.soft ?? '#E7EFEA'
  const base: CanvasBlock = {
    id: canvasId(),
    type,
    x: position?.x ?? 6,
    y: position?.y ?? 30,
    w: 60,
    h: 8,
    fontSize: 10,
    color: '#171B19',
    align: 'left',
    weight: 'normal'
  }

  switch (type) {
    case 'name':
      return { ...base, w: 70, h: 8, fontSize: 28, weight: 'bold' }
    case 'headline':
      return { ...base, w: 70, h: 4, fontSize: 12, color: accent, weight: 'semibold' }
    case 'contact':
      return { ...base, w: 82, h: 4, fontSize: 9, color: '#68716C' }
    case 'summary':
      return { ...base, w: 86, h: 12, fontSize: 9, color: accent, label: 'PROFIL' }
    case 'experience':
      return { ...base, w: 56, h: 30, fontSize: 9, color: accent, label: 'PENGALAMAN' }
    case 'education':
      return { ...base, w: 56, h: 18, fontSize: 9, color: accent, label: 'PENDIDIKAN' }
    case 'projects':
      return { ...base, w: 40, h: 20, fontSize: 8, color: accent, label: 'PROYEK' }
    case 'skills':
      return { ...base, w: 30, h: 20, fontSize: 8, color: accent, label: 'KEAHLIAN' }
    case 'text':
      return { ...base, w: 40, h: 5, fontSize: 11, text: 'Tulis teks di sini' }
    case 'divider':
      return { ...base, w: 40, h: 1, color: accent }
    case 'rect':
      return { ...base, w: 20, h: 10, background: soft }
    default:
      return base
  }
}

export function createDefaultCanvasBlocks(accent = '#173D32', soft = '#E7EFEA'): CanvasBlock[] {
  return [
    {
      id: canvasId(),
      type: 'rect',
      x: 0,
      y: 0,
      w: 100,
      h: 18,
      background: accent
    },
    {
      id: canvasId(),
      type: 'name',
      x: 6,
      y: 4,
      w: 62,
      h: 8,
      fontSize: 30,
      color: '#FFFFFF',
      align: 'left',
      weight: 'bold'
    },
    {
      id: canvasId(),
      type: 'headline',
      x: 6,
      y: 12.5,
      w: 62,
      h: 4,
      fontSize: 12,
      color: '#FFFFFF',
      align: 'left',
      weight: 'semibold'
    },
    {
      id: canvasId(),
      type: 'contact',
      x: 6,
      y: 20,
      w: 88,
      h: 4,
      fontSize: 9,
      color: '#68716C',
      align: 'left',
      weight: 'normal'
    },
    {
      id: canvasId(),
      type: 'summary',
      x: 6,
      y: 27,
      w: 88,
      h: 11,
      fontSize: 9,
      color: accent,
      label: 'PROFIL',
      align: 'left',
      weight: 'normal'
    },
    {
      id: canvasId(),
      type: 'rect',
      x: 64,
      y: 36,
      w: 32,
      h: 62,
      background: soft
    },
    {
      id: canvasId(),
      type: 'experience',
      x: 6,
      y: 40,
      w: 57,
      h: 36,
      fontSize: 9,
      color: accent,
      label: 'PENGALAMAN',
      align: 'left',
      weight: 'normal'
    },
    {
      id: canvasId(),
      type: 'education',
      x: 6,
      y: 78,
      w: 57,
      h: 18,
      fontSize: 9,
      color: accent,
      label: 'PENDIDIKAN',
      align: 'left',
      weight: 'normal'
    },
    {
      id: canvasId(),
      type: 'projects',
      x: 66,
      y: 40,
      w: 28,
      h: 28,
      fontSize: 8,
      color: accent,
      label: 'PROYEK',
      align: 'left',
      weight: 'normal'
    },
    {
      id: canvasId(),
      type: 'skills',
      x: 66,
      y: 70,
      w: 28,
      h: 26,
      fontSize: 8,
      color: accent,
      label: 'KEAHLIAN',
      align: 'left',
      weight: 'normal'
    },
    {
      id: canvasId(),
      type: 'rect',
      x: 65,
      y: 37,
      w: 0.6,
      h: 61,
      background: accent
    }
  ]
}

export function cloneCanvasBlocks(blocks: CanvasBlock[] | undefined): CanvasBlock[] {
  return (blocks ?? []).map(block => ({ ...block }))
}
