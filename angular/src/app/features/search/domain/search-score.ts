import { normal } from '@shared/utils/text';
export function score(
  title: string,
  summary: string,
  details: string,
  words: string[],
) {
  const a = normal(title),
    b = normal(summary),
    c = normal(details);
  if (!words.length) return 1;
  let total = 0;
  for (const word of words) {
    if (a === word) total += 12;
    else if (a.includes(word)) total += 7;
    else if (b.includes(word)) total += 3;
    else if (c.includes(word)) total += 1;
    else return 0;
  }
  return total;
}
