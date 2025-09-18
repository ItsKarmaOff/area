#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const pkgPath = path.join(root, 'package.json');
const distDir = path.join(root, 'dist');
const outPkgPath = path.join(distDir, 'package.json');

if (!fs.existsSync(distDir)) {
  console.error('Dist directory not found. Run `pnpm run build` first.');
  process.exit(1);
}

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));

const minimal = {
  name: pkg.name,
  version: pkg.version,
  type: pkg.type,
  main: pkg.main || 'index.cjs',
  scripts: { start: 'node index.cjs' },
};

if (pkg.dependencies && typeof pkg.dependencies === 'object') {
  minimal.dependencies = {};
  for (const [name, version] of Object.entries(pkg.dependencies)) {
    if (typeof version === 'string' && version.startsWith('workspace:')) {
      if (name === '@repo/types') {
        minimal.dependencies[name] = 'file:./node_modules/@repo/types';
      }
      continue;
    }
    if (name.startsWith('@repo/') && name !== '@repo/types') continue;
    minimal.dependencies[name] = version;
  }
  if (Object.keys(minimal.dependencies).length === 0) delete minimal.dependencies;
}

fs.writeFileSync(outPkgPath, JSON.stringify(minimal, null, 2) + '\n');
console.log('Generated production package.json at', outPkgPath);
