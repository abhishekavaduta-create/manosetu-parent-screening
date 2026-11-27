/**
 * Runtime environment detection for ManoSetu Developmental Screening.
 *
 * Returns true when opened as a standalone offline HTML file (file:// protocol
 * or explicit standalone export bundle flag) so server-dependent features
 * display clear, honest offline/demonstration notices without failing silently
 * or pretending backend APIs succeeded.
 */
export function isStandaloneHtmlMode(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const win = window as unknown as { __MANOSETU_STANDALONE__?: boolean };
  return Boolean(win.__MANOSETU_STANDALONE__) || window.location?.protocol === 'file:';
}
