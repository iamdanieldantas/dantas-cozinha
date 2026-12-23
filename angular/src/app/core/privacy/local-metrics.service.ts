/** Retire opt-in counters from previous releases; never touch favorites, notes or progress. */
export function clearRetiredMetrics():void {
  try {
    localStorage.removeItem('dantas-cozinha-local-metrics-consent');
    localStorage.removeItem('dantas-cozinha-local-metrics-v1');
  } catch { /* Storage may be unavailable. */ }
}
