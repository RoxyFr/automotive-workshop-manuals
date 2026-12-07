// Publie le contenu de dist/ sur la branche gh-pages du dépôt d'origine (GitHub Pages).
// À lancer après `npm run build` (la commande `npm run deploy` enchaîne les deux).
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
if (!existsSync(join(dist, 'index.html'))) {
  console.error('dist/ absent : lancez d’abord `npm run build`.');
  process.exit(1);
}

const git = (args, cwd = root) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
const remote = git(['remote', 'get-url', 'origin']);
const commit = git(['rev-parse', '--short', 'HEAD']);
const name = git(['config', 'user.name']);
const email = git(['config', 'user.email']);

const work = mkdtempSync(join(tmpdir(), 'awm-pages-'));
try {
  cpSync(dist, work, { recursive: true });
  // Désactive Jekyll : les fichiers sont servis tels quels.
  writeFileSync(join(work, '.nojekyll'), '');
  git(['init', '-q', '-b', 'gh-pages'], work);
  git(['add', '-A'], work);
  git(['-c', `user.name=${name}`, '-c', `user.email=${email}`, 'commit', '-q', '-m', `Publication ${commit}`], work);
  execFileSync('git', ['push', '-q', '--force', remote, 'gh-pages'], { cwd: work, stdio: 'inherit' });
  console.log(`Publié sur gh-pages (source ${commit}).`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
