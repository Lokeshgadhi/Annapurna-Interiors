const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const output = path.resolve(root, 'dist');
if (path.dirname(output) !== root || path.basename(output) !== 'dist') throw new Error('Refusing to build outside the project dist directory.');

execFileSync(process.execPath, [path.join(root, 'scripts', 'validate-site.js')], { stdio: 'inherit' });
if (fs.existsSync(output)) fs.rmSync(output, { recursive: true });
fs.mkdirSync(output, { recursive: true });

const rootFiles = fs.readdirSync(root).filter(file => /\.(?:html|css|js|xml|txt|ico)$/i.test(file));
for (const file of rootFiles) fs.copyFileSync(path.join(root, file), path.join(output, file));

const imagePattern = /\.(?:avif|jpe?g|png|webp)$/i;
for (const directory of ['images', 'kitchen', 'wardrobe', 'tv-unit', 'dining-area']) {
  const sourceDirectory = path.join(root, directory);
  const outputDirectory = path.join(output, directory);
  fs.mkdirSync(outputDirectory, { recursive: true });
  for (const entry of fs.readdirSync(sourceDirectory, { withFileTypes: true })) {
    if (entry.isFile() && imagePattern.test(entry.name)) {
      fs.copyFileSync(path.join(sourceDirectory, entry.name), path.join(outputDirectory, entry.name));
    }
  }
}

console.log(`Production site built in ${output}.`);
