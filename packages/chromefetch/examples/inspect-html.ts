import { readFile } from 'node:fs/promises';
import { inspectHtml } from '../src/index.js';

async function main() {
  const html = await readFile(new URL('../test/fixtures/app.html', import.meta.url), 'utf8');
  const result = inspectHtml(html);
  console.dir(result.detections, { depth: 5 });
}

void main();
