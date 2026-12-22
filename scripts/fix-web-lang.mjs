import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const file = join(process.cwd(), 'dist', 'index.html');
const html = readFileSync(file, 'utf8');

if (!html.includes('<html lang="en">') && !html.includes('<html lang="pt-BR">')) {
  throw new Error('O HTML exportado não contém o atributo lang esperado.');
}

writeFileSync(file, html.replace('<html lang="en">', '<html lang="pt-BR">'));
