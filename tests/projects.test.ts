import test from 'node:test';
import assert from 'node:assert/strict';
import { projectSchema, formatPeriod, hasDetail, projectHref, selectProjects } from '../src/lib/projects.ts';
const base = { slug: 'example', title: 'Example', summary: 'Research summary.', category: 'research', published: true, order: 10 };
const entry = (values = {}, body = '') => ({ data: projectSchema.parse({ ...base, ...values }), body });
test('dates preserve supplied precision and reject invalid months and reversed ranges', () => {
  assert.equal(formatPeriod(entry({ start: '2025-05', end: '2025-09' }).data), 'May–Sep 2025');
  assert.equal(formatPeriod(entry({ start: '2025-08', end: '2026-05' }).data), 'Aug 2025–May 2026');
  assert.equal(formatPeriod(entry({ start: '2026-06', ongoing: true }).data), 'Jun 2026–Present');
  assert.equal(formatPeriod(entry({ start: '2026' }).data), '2026');
  assert.equal(formatPeriod(entry().data), '');
  assert.equal(formatPeriod(entry({ start: '2026', periodLabel: 'Spring 2026' }).data), 'Spring 2026');
  for (const values of [{ start: '2026-13' }, { start: '2026-00' }, { start: '2026-05', end: '2025-01' }, { ongoing: true, end: '2026' }, { end: '2026' }]) {
    assert.equal(projectSchema.safeParse({ ...base, ...values }).success, false);
  }
});
test('only published featured records reach the homepage in curated reverse order', () => {
  const items = [entry({ slug: 'older', featured: true, homeOrder: 4 }), entry({ slug: 'draft', published: false, featured: true, homeOrder: 1 }), entry({ slug: 'recent', featured: true, homeOrder: 1 }), entry({ slug: 'index-only' })];
  assert.deepEqual(selectProjects(items, true).map(x => x.data.slug), ['recent', 'older']);
  assert.equal(selectProjects(items).length, 3);
});
test('detail links require publication, enabled detail and a nonempty body', () => {
  for (const item of [entry(), entry({ detailEnabled: true }, '  '), entry({ published: false, detailEnabled: true }, 'body')]) {
    assert.equal(hasDetail(item), false);
    assert.equal(projectHref(item), '/projects/#example');
  }
  const full = entry({ detailEnabled: true }, '## Methods\nUseful detail.');
  assert.equal(hasDetail(full), true);
  assert.equal(projectHref(full), '/projects/example/');
});
test('artifacts require real safe destinations and slugs cannot escape their routes', () => {
  for (const href of ['#', 'javascript:alert(1)', '//evil.test', '/../../secret', 'http://example.com', '/fake.pdf?x=1']) {
    assert.equal(projectSchema.safeParse({ ...base, artifacts: [{ label: 'Paper', href }] }).success, false);
  }
  assert.equal(projectSchema.safeParse({ ...base, artifacts: [{ label: 'Paper', href: 'https://example.org/paper' }, { label: 'Poster', href: '/media/poster.pdf' }] }).success, true);
  assert.equal(projectSchema.safeParse({ ...base, slug: '../escape' }).success, false);
});
test('optional CMS fields tolerate empty values without emitting bogus metadata', () => {
  const p = entry({ role: null, mentorLab: null, statusKind: null, start: null, end: '' }).data;
  assert.equal(p.role, '');
  assert.equal(p.mentorLab, '');
  assert.equal(formatPeriod(p), '');
});

test('comment-only draft bodies never enable public detail routes', () => {
  assert.equal(hasDetail(entry({ detailEnabled: true }, '<!-- Draft -->\n  ')), false);
});
