import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const packageJson = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'));
const lockfile = JSON.parse(await readFile(resolve(root, 'package-lock.json'), 'utf8'));
const licenses = await readFile(resolve(root, 'LICENSES.md'), 'utf8');
const directDependencies = packageJson.dependencies;
const inventoryLabels = {
  'react-dom': 'React DOM',
  'react-router-dom': 'React Router DOM',
  'lucide-react': 'lucide-react',
  'pdf-lib': 'pdf-lib',
  'pdfjs-dist': 'pdfjs-dist',
  jszip: 'JSZip',
};
const missing = [];

for (const [name, declaredVersion] of Object.entries(directDependencies)) {
  const lockVersion = lockfile.packages?.['']?.dependencies?.[name];
  if (!lockVersion) missing.push(`${name}: missing from package-lock.json`);
  if (!licenses.includes(inventoryLabels[name] ?? name)) missing.push(`${name}: missing from LICENSES.md`);
  if (!declaredVersion) missing.push(`${name}: empty declared version`);
}

if (missing.length > 0) {
  console.error('Dependency inventory validation failed:\n- ' + missing.join('\n- '));
  process.exit(1);
}

console.log(`Dependency inventory validated: ${Object.keys(directDependencies).length} direct packages.`);
