import type { ResumeState } from '../services/resume-state'
import { getTemplate, type CvTemplate } from '../templates'

export type CvEntry = {
  title: string
  subtitle: string
  meta: string
  bullets: string[]
}

export type CvSection = {
  title: string
  paragraphs: string[]
  entries: CvEntry[]
  chips?: string[]
}

export type CvModel = {
  name: string
  headline: string
  summary: string
  contact: string[]
  sections: CvSection[]
  template: CvTemplate
  title: string
}

const clean = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
const splitLines = (value: string) => value.split(/\r?\n/).map(line => line.trim()).filter(Boolean)

export function buildCvModel(state: ResumeState, resumeId?: string): CvModel {
  const template = getTemplate(state.resumes.find(item => item.id === resumeId)?.templateId ?? state.resumes[0]?.templateId)
  const resume = state.resumes.find(item => item.id === resumeId) ?? state.resumes[0]
  const profile = state.profile
  const user = state.user

  const name = clean(profile?.fullName) || clean(user?.fullName) || 'Your Name'
  const headline = clean(profile?.headline) || 'Professional CV'
  const summary = clean(profile?.summary)

  const contact = [
    clean(profile?.email) || clean(user?.email),
    clean(profile?.phone),
    clean(profile?.location),
    clean(profile?.website),
    clean(profile?.linkedin),
    clean(profile?.github)
  ].filter(Boolean)

  const sections: CvSection[] = []

  if (summary) {
    sections.push({ title: 'Profile', paragraphs: splitLines(summary), entries: [] })
  }

  if (state.experiences.length) {
    sections.push({
      title: 'Experience',
      paragraphs: [],
      entries: state.experiences.map(item => ({
        title: clean(item.role),
        subtitle: [clean(item.company), clean(item.location)].filter(Boolean).join(' · '),
        meta: [clean(item.startDate), item.current ? 'Present' : clean(item.endDate)].filter(Boolean).join(' – '),
        bullets: splitLines(clean(item.description))
      }))
    })
  }

  if (state.education.length) {
    sections.push({
      title: 'Education',
      paragraphs: [],
      entries: state.education.map(item => ({
        title: [clean(item.degree), clean(item.field)].filter(Boolean).join(' · ') || clean(item.school),
        subtitle: clean(item.school),
        meta: [clean(item.startDate), clean(item.endDate)].filter(Boolean).join(' – '),
        bullets: splitLines(clean(item.description))
      }))
    })
  }

  if (state.projects.length) {
    sections.push({
      title: 'Projects',
      paragraphs: [],
      entries: state.projects.map(item => ({
        title: clean(item.name),
        subtitle: [clean(item.role), clean(item.link)].filter(Boolean).join(' · '),
        meta: '',
        bullets: splitLines(clean(item.description))
      }))
    })
  }

  const skills = state.skills
    .map(item => ({ name: clean(item.name), level: clean(item.level) }))
    .filter(item => item.name)

  if (skills.length) {
    sections.push({
      title: 'Skills',
      paragraphs: [],
      entries: [],
      chips: skills.map(item => item.level ? `${item.name} (${item.level})` : item.name)
    })
  }

  return {
    name,
    headline,
    summary,
    contact,
    sections,
    template,
    title: clean(resume?.title) || `${name} — CV`
  }
}
