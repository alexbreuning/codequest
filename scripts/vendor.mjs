// Copies the language runtimes into public/runtimes so Vite serves them as static files.
//  - Haskell: MicroHs browser build (vendor/microhs, Apache-2.0)
//  - F#:      Fable standalone compiler + fable-library-js + .NET metadata (npm, MIT)
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public', 'runtimes');
const nm = join(root, 'node_modules', '@fable-org');

const marker = join(out, '.stamp');
const stamp = statSync(join(nm, 'fable-standalone', 'package.json')).mtimeMs + '|' +
  statSync(join(root, 'vendor', 'microhs', 'mhs-embed.wasm')).mtimeMs;
export function vendorRuntimes() {
if (existsSync(marker) && readFileSync(marker, 'utf8') === stamp) return;

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'haskell'), { recursive: true });
mkdirSync(join(out, 'fsharp', 'metadata'), { recursive: true });

// Haskell
for (const f of ['mhs-embed.js', 'mhs-embed.wasm', 'LICENSE']) {
  cpSync(join(root, 'vendor', 'microhs', f), join(out, 'haskell', f));
}

// F#
const sa = join(nm, 'fable-standalone', 'dist');
cpSync(join(sa, 'worker.min.js'), join(out, 'fsharp', 'worker.min.js'));
cpSync(join(sa, 'bundle.min.js'), join(out, 'fsharp', 'bundle.min.js'));
cpSync(join(sa, 'fable-library-js'), join(out, 'fsharp', 'fable-library-js'), {
  recursive: true,
  filter: (p) => !/\.(md|d\.ts)$/.test(p),
});
// Only the assemblies Fable loads by default (Fable.Metadata.coreAssemblies)
const meta = join(nm, 'fable-metadata', 'lib');
for (const f of readdirSync(meta)) {
  if (/^(Fable\.Core|FSharp\.Core|mscorlib|netstandard|System(\..+)?)\.dll$/.test(f)) {
    cpSync(join(meta, f), join(out, 'fsharp', 'metadata', f));
  }
}

writeFileSync(marker, stamp);
console.log('[vendor] copied runtimes to public/runtimes');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) vendorRuntimes();
