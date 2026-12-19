export const normal = (v: unknown) =>
  String(v ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
    .trim();
export const slug = (s: string) =>
  normal(s)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
export const paragraphs = (s?: string) =>
  (s ?? '').split(/\n\s*\n/).filter(Boolean);
