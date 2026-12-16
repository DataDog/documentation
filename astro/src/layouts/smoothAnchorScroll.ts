/**
 * Anchor jumps on the same page, such as picking a table of contents link,
 * scroll smoothly, as on Hugo, where Bootstrap's reboot sets
 * `scroll-behavior: smooth` on :root.
 *
 * Only the jump is smooth. A global `scroll-behavior: smooth` would also
 * animate Astro's ClientRouter restoring the scroll position on Back and
 * reload (a plain `scrollTo(x, y)`, which follows the CSS), so Cdocs pages
 * would scroll down from the top instead of landing in place. The browser
 * still does the jump itself, so the hash, `:target` and the router's own
 * hash handling work as before.
 */

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * How long smooth scrolling stays on if `scrollend` never fires, such as when
 * the heading is already in place or the browser doesn't support the event.
 */
export const SMOOTH_SCROLL_MAX_MS = 1500;

let stopSmoothScroll: (() => void) | undefined;

/**
 * Listens for anchor clicks on the document. Call it once per page: the
 * listener outlives ClientRouter swaps, since the document stays.
 */
export function startSmoothAnchorScroll(): void {
  // Capture, so the style is set before the browser or the router jumps.
  document.addEventListener("click", onClick, { capture: true });
}

function onClick(event: MouseEvent): void {
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }
  const link = (event.target as Element | null)?.closest?.("a[href]");
  if (!(link instanceof HTMLAnchorElement) || !isSamePageAnchor(link)) return;
  if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
  smoothScrollUntilItEnds();
}

/** A link to a heading on this page, as opposed to another page or tab. */
function isSamePageAnchor(link: HTMLAnchorElement): boolean {
  return (
    link.hash !== "" &&
    (link.target === "" || link.target === "_self") &&
    link.origin === location.origin &&
    link.pathname === location.pathname &&
    link.search === location.search
  );
}

function smoothScrollUntilItEnds(): void {
  stopSmoothScroll?.();
  const root = document.documentElement;
  root.style.scrollBehavior = "smooth";
  const stop = () => {
    clearTimeout(timer);
    window.removeEventListener("scrollend", stop);
    root.style.scrollBehavior = "";
    stopSmoothScroll = undefined;
  };
  const timer = setTimeout(stop, SMOOTH_SCROLL_MAX_MS);
  window.addEventListener("scrollend", stop);
  stopSmoothScroll = stop;
}
