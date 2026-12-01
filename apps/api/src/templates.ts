export type CvTemplate = {
  id: string
  name: string
  category: 'ats' | 'design'
  description: string
  accent: string
  soft: string
  layout: 'classic' | 'sidebar' | 'header' | 'compact'
}

export const templates: CvTemplate[] = [
  {
    id: 'sky-ats',
    name: 'Sky ATS',
    category: 'ats',
    description: 'Clean single-column layout that parses well in applicant tracking systems.',
    accent: '#3B82F6',
    soft: '#DBEAFE',
    layout: 'classic'
  },
  {
    id: 'classic-ats',
    name: 'Classic ATS',
    category: 'ats',
    description: 'Traditional black-and-white CV with simple headings and no graphics.',
    accent: '#0F172A',
    soft: '#F1F5F9',
    layout: 'classic'
  },
  {
    id: 'grid-ats',
    name: 'Grid ATS',
    category: 'ats',
    description: 'Structured ATS-friendly sections with clear dates and keyword-rich lines.',
    accent: '#16A34A',
    soft: '#DCFCE7',
    layout: 'compact'
  },
  {
    id: 'leaf-modern',
    name: 'Leaf Modern',
    category: 'design',
    description: 'Left rail with contact details and skills, generous reading column.',
    accent: '#16A34A',
    soft: '#DCFCE7',
    layout: 'sidebar'
  },
  {
    id: 'sun-creative',
    name: 'Sun Creative',
    category: 'design',
    description: 'Warm sun accent and card-like sections for creative roles.',
    accent: '#D97706',
    soft: '#FEF3C7',
    layout: 'header'
  },
  {
    id: 'berry-compact',
    name: 'Berry Compact',
    category: 'design',
    description: 'Modern two-page-ready layout with berry accents and tight rhythm.',
    accent: '#A855F7',
    soft: '#F3E8FF',
    layout: 'sidebar'
  }
]

export function getTemplate(id: string | undefined): CvTemplate {
  return templates.find(template => template.id === id) ?? templates[0]!
}
