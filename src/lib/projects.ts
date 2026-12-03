import { z } from 'zod';

const text = z.preprocess(v => v ?? '', z.string().trim().default(''));
const partialDate = z.preprocess(v => v || undefined, z.string().regex(/^\d{4}(?:-(?:0[1-9]|1[0-2]))?$/, 'Use YYYY or YYYY-MM').optional());
export const destination = z.string().refine(value => {
  if (value.startsWith('https://')) { try { return new URL(value).protocol === 'https:'; } catch { return false; } }
  return /^\/(?!\/)[a-zA-Z0-9/_\-.]+$/.test(value) && !value.split('/').some(p => p === '.' || p === '..');
}, 'Use an HTTPS URL or a local /media/file path');
export const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().trim().min(1),
  summary: z.string().trim().min(1),
  category: z.enum(['research', 'coursework']).default('research'),
  published: z.boolean().default(false),
  featured: z.boolean().default(false),
  order: z.number().int().nonnegative().default(100),
  homeOrder: z.number().int().nonnegative().default(100),
  start: partialDate,
  end: partialDate,
  ongoing: z.boolean().default(false),
  periodLabel: text,
  role: text,
  mentorLab: text,
  context: text,
  statusKind: z.preprocess(v => v || undefined, z.enum(['active', 'review', 'presented', 'published', 'complete']).optional()),
  timelineStatus: text,
  projectsStatus: text,
  artifacts: z.array(z.object({ label: z.string().trim().min(1), href: destination })).max(3).default([]),
  detailEnabled: z.boolean().default(false),
  lead: text,
}).superRefine((p, ctx) => {
  if ((p.end || p.ongoing) && !p.start) ctx.addIssue({ code: 'custom', message: 'A start date is required for an end date or ongoing work', path: ['start'] });
  if (p.ongoing && p.end) ctx.addIssue({ code: 'custom', message: 'Ongoing work cannot have an end date', path: ['end'] });
  if (p.start && p.end && p.end.padEnd(7, '-12') < p.start.padEnd(7, '-01')) ctx.addIssue({ code: 'custom', message: 'End date must not precede start date', path: ['end'] });
});
export type Project = z.infer<typeof projectSchema>;
export type ProjectRecord = { data: Project; body?: string };
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function dateLabel(value: string) {
  const [year, month] = value.split('-');
  return month ? `${months[Number(month) - 1]} ${year}` : year;
}
export function formatPeriod(p: Pick<Project, 'start' | 'end' | 'ongoing' | 'periodLabel'>): string {
  if (p.periodLabel) return p.periodLabel;
  if (!p.start) return '';
  if (p.ongoing) return `${dateLabel(p.start)}–Present`;
  if (!p.end || p.start === p.end) return dateLabel(p.start);
  const [sy, sm] = p.start.split('-');
  const [ey, em] = p.end.split('-');
  if (sy === ey && sm && em) return `${months[Number(sm) - 1]}–${months[Number(em) - 1]} ${sy}`;
  return `${dateLabel(p.start)}–${dateLabel(p.end)}`;
}
export function hasBody(body?: string): boolean {
  return Boolean(body?.replace(/<!--[\s\S]*?-->/g, '').trim());
}
export function hasDetail(entry: ProjectRecord): boolean {
  return entry.data.published && entry.data.detailEnabled && hasBody(entry.body);
}
export function projectHref(entry: ProjectRecord): string {
  return hasDetail(entry) ? `/projects/${entry.data.slug}/` : `/projects/#${entry.data.slug}`;
}
export function selectProjects<T extends ProjectRecord>(entries: T[], featuredOnly = false): T[] {
  return entries.filter(e => e.data.published && (!featuredOnly || e.data.featured))
    .sort((a, b) => (featuredOnly ? a.data.homeOrder - b.data.homeOrder : a.data.order - b.data.order) || a.data.slug.localeCompare(b.data.slug));
}
