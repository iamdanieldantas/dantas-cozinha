export const external = (s?: string) => {
  try {
    const u = new URL(s ?? '');
    return ['http:', 'https:'].includes(u.protocol) ? u.href : '#';
  } catch {
    return '#';
  }
};
