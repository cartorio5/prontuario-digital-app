import { FRASE_DOCUMENTO } from './contrato.ts';

function escaparPdf(texto: string): string {
  return texto
    .replaceAll('\\', '\\\\')
    .replaceAll('(', '\\(')
    .replaceAll(')', '\\)')
    .replaceAll('Ç', 'C')
    .replaceAll('Ã', 'A')
    .replaceAll('Í', 'I')
    .replaceAll('—', '-');
}

/** PDF de uma página, sem dados clínicos. A frase exigida fica no corpo. */
export function pdfFicticio(): Uint8Array {
  const corpo = escaparPdf(FRASE_DOCUMENTO);
  const fluxo = `BT /F1 11 Tf 36 720 Td (${corpo}) Tj ET`;
  const objetos = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n',
    `3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n`,
    `4 0 obj << /Length ${fluxo.length} >> stream\n${fluxo}\nendstream endobj\n`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const objeto of objetos) {
    offsets.push(pdf.length);
    pdf += objeto;
  }

  const xrefInicio = pdf.length;
  pdf += `xref\n0 ${objetos.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let indice = 1; indice < offsets.length; indice += 1) {
    pdf += `${String(offsets[indice]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objetos.length + 1} /Root 1 0 R /Info << /Title (${corpo}) >> >>\n`;
  pdf += `startxref\n${xrefInicio}\n%%EOF`;

  return new TextEncoder().encode(pdf);
}