import { readFileSync } from 'node:fs';

const registryPath = new URL('../src/core/nodes/index.js', import.meta.url);
const rustPath = new URL('../rust/components/src/lib.rs', import.meta.url);
const registrySource = readFileSync(registryPath, 'utf8');
const rustSource = readFileSync(rustPath, 'utf8');

const exportPattern = /export\s*\{([\s\S]*?)\}\s*from\s*['"][^'"]+['"]\s*;?/g;
const exportStarts = [...registrySource.matchAll(/\bexport\s*\{/g)].length;
const exportBlocks = [...registrySource.matchAll(exportPattern)];

if (exportBlocks.length !== exportStarts) {
  throw new Error(
    `Could not parse every core-node export: found ${exportStarts} export blocks but parsed ${exportBlocks.length}.`,
  );
}

const coreKinds = [];
for (const [, block] of exportBlocks) {
  const entries = block
    .split(',')
    .map((entry) => entry.replace(/\/\*[\s\S]*?\*\//g, '').trim())
    .filter(Boolean);

  for (const entry of entries) {
    const match = entry.match(/^[A-Za-z_$][\w$]*\s+as\s+([A-Za-z_$][\w$]*)$/);
    if (!match) {
      throw new Error(`Unrecognized core-node export entry: ${JSON.stringify(entry)}`);
    }
    coreKinds.push(match[1]);
  }
}

const componentBlock = rustSource.match(/define_components!\s*\{([\s\S]*?)\n\}/);
if (!componentBlock) {
  throw new Error('Could not locate the Rust define_components! registry.');
}

const rustEntries = componentBlock[1]
  .split(',')
  .map((entry) => entry.trim())
  .filter(Boolean);
const rustKinds = rustEntries.map((entry) => {
  const match = entry.match(/^[A-Za-z_]\w*\s*=>\s*[A-Za-z_]\w*\s*=>\s*"([^"]+)"$/);
  if (!match) {
    throw new Error(`Unrecognized Rust component registry entry: ${JSON.stringify(entry)}`);
  }
  return match[1];
});

if (JSON.stringify(coreKinds) !== JSON.stringify(rustKinds)) {
  const missingInRust = coreKinds.filter((kind) => !rustKinds.includes(kind));
  const missingInCore = rustKinds.filter((kind) => !coreKinds.includes(kind));
  throw new Error(
    [
      'Core-node and Rust component registries differ.',
      `Missing in Rust: ${missingInRust.join(', ') || '(none)'}`,
      `Missing in core: ${missingInCore.join(', ') || '(none)'}`,
    ].join('\n'),
  );
}

console.log(`Verified ${coreKinds.length} core-node component kinds against the Rust registry.`);
