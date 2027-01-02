/**
 * Scroll to a home-page section such as `#about`.
 *
 * Returns false when the visitor is on another route (or the section is not in
 * the document), so the caller can navigate to `/#about` instead. Nav clicks
 * used to do nothing at all on /projects, /cv, /now and /uses.
 */
export function scrollToSection(hash: string, pathname: string): boolean {
  if (pathname !== '/') return false;
  const el = document.querySelector(hash);
  if (!el) return false;
  el.scrollIntoView({ behavior: 'smooth' });
  return true;
}
