import { ensureSchema, sqlite } from './db/client'

ensureSchema()

const userId = process.env.SEED_USER_ID ?? 'demo_user'
const now = new Date().toISOString()

sqlite.exec(`
  INSERT OR IGNORE INTO users (clerk_user_id, email, username, full_name, role, created_at, updated_at)
  VALUES ('${userId}', 'maya@example.com', 'maya', 'Maya Putri', 'admin', '${now}', '${now}');

  UPDATE users SET role = 'admin' WHERE clerk_user_id = '${userId}';

  INSERT OR IGNORE INTO profiles (user_id, full_name, headline, summary, email, phone, location, website, linkedin, github, photo_url, updated_at)
  VALUES ('${userId}', 'Maya Putri', 'Frontend Engineer', 'Frontend engineer with 5 years of experience building accessible learning products. I care about clear interfaces, fast pages, and thoughtful details.', 'maya@example.com', '+62 812 3456 7890', 'Bandung, Indonesia', 'https://maya.dev', 'https://linkedin.com/in/maya', 'https://github.com/maya', '', '${now}');

  INSERT OR IGNORE INTO experiences (id, user_id, role, company, location, start_date, end_date, current, description, sort_order)
  VALUES
    ('exp-1', '${userId}', 'Senior Frontend Engineer', 'Skylearn', 'Remote', '2023', '', 1, 'Led the design system used by four product teams.\nImproved Lighthouse accessibility scores from 72 to 98.', 0),
    ('exp-2', '${userId}', 'Frontend Engineer', 'Karsa Studio', 'Bandung', '2020', '2023', 0, 'Built onboarding and reporting dashboards for 20+ clients.', 1);

  INSERT OR IGNORE INTO educations (id, user_id, school, degree, field, start_date, end_date, description, sort_order)
  VALUES ('edu-1', '${userId}', 'Institut Teknologi Bandung', 'S.T.', 'Informatics Engineering', '2016', '2020', 'Focused on human-computer interaction and web accessibility.', 0);

  INSERT OR IGNORE INTO skills (id, user_id, name, level, sort_order)
  VALUES
    ('skill-1', '${userId}', 'TypeScript', 'Advanced', 0),
    ('skill-2', '${userId}', 'Vue & Nuxt', 'Advanced', 1),
    ('skill-3', '${userId}', 'Accessibility', 'Strong', 2),
    ('skill-4', '${userId}', 'Tailwind CSS', 'Advanced', 3);

  INSERT OR IGNORE INTO projects (id, user_id, name, role, link, description, sort_order)
  VALUES
    ('project-1', '${userId}', 'Open CV', 'Maintainer', 'https://github.com/maya/open-cv', 'An open-source CV builder with ATS-friendly exports.', 0),
    ('project-2', '${userId}', 'Reading Ruler', 'Creator', '', 'A browser extension that helps emerging readers track lines.', 1);

  INSERT OR IGNORE INTO resumes (id, user_id, title, template_id, is_default, created_at, updated_at)
  VALUES ('resume-1', '${userId}', 'My first CV', 'sky-ats', 1, '${now}', '${now}');
`)

console.log(`Seeded demo data for ${userId}`)
