import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const outDir = join(process.cwd(), 'dist', 'cjs');
await mkdir(outDir, { recursive: true });
await writeFile(join(outDir, 'package.json'), JSON.stringify({ type: 'commonjs' }, null, 2) + '\n', 'utf8');
