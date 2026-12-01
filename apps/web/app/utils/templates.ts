export type CvTemplate = {
  id: string
  name: string
  category: 'ats' | 'design'
  description: string
  accent: string
  soft: string
  layout: 'classic' | 'sidebar' | 'header' | 'compact'
  highlights: string[]
}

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
