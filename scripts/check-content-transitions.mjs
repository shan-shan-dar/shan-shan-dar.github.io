// These CMS operations must remain publishable; restore source even on failure.
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const paths = ['src/content/projects/argqa.md', 'src/content/projects/veripsl.md', 'src/content/pages/about.md'];
const originals = paths.map(p => readFileSync(p, 'utf8'));
const scenarios = [
  ['disable detail', [originals[0].replace('detailEnabled: true', 'detailEnabled: false'), originals[1], originals[2]]],
  ['hide project', [originals[0].replace('published: true', 'published: false'), originals[1], originals[2]]],
  ['comment-only bodies', [originals[0].split('\n---\n')[0] + '\n---\n<!-- Draft -->\n', originals[1], originals[2].replace('published: false', 'published: true')]],
  ['multiple detail pages', [originals[0], originals[1].replace('detailEnabled: false', 'detailEnabled: true') + '\n## Method\n\nA useful additional account.\n', originals[2]]],
];
try {
  for (const [label, content] of scenarios) {
    paths.forEach((p,i) => writeFileSync(p, content[i]));
    for (const args of [['run','build'],['run','check:build']]) {
      const r = spawnSync('npm', args, { encoding: 'utf8' });
      if (r.status !== 0) throw new Error(label + '\n' + r.stdout + r.stderr);
    }
    console.log('CMS transition verified: ' + label);
  }
} finally {
  paths.forEach((p,i) => writeFileSync(p, originals[i]));
}
