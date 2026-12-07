// Produit release/workshop-manuals-<version>.zip : sources + build de production (dist/).
// Exclut node_modules, release, les fichiers de cache et la configuration locale.
// Nécessite la commande `zip` (Linux, macOS) ; sous Windows, utiliser l'archive générée par GitHub.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

if (!existsSync(join(root, 'dist', 'index.html'))) {
  console.error('dist/ absent : lancez d’abord `npm run build`.');
  process.exit(1);
}

const outDir = join(root, 'release');
mkdirSync(outDir, { recursive: true });
const name = `workshop-manuals-${version}.zip`;
const out = join(outDir, name);
rmSync(out, { force: true });

const include = [
  'README.md', 'LICENSE', 'package.json', 'package-lock.json', 'index.html',
  'tsconfig.json', 'vite.config.ts', '.gitignore',
  'src', 'public', 'scripts', 'docs', 'dist',
].filter((p) => existsSync(join(root, p)));

execFileSync('zip', ['-r', '-q', '-X', out, ...include, '-x', '*.tsbuildinfo', '*/.DS_Store'], {
  cwd: root,
  stdio: 'inherit',
});
console.log(`Archive créée : release/${name}`);
