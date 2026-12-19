export const quantity = (n: number) =>
  Number(n.toFixed(2)).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
export const formatDate = (s: string) =>
  s
    ? new Date(s + 'T12:00:00Z').toLocaleDateString('pt-BR', {
        timeZone: 'UTC',
      })
    : 'data não informada';
