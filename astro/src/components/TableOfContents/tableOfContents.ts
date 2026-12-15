/**
 * Marks the table of contents link for the section the reader is in, as
 * Hugo's `toc_scrolled` does, and opens that section's h3 list. Also closes
 * the mobile panel when the reader picks a link or the window widens past it.
 */

/** The table of contents, marked `data-toc`. One per page. */
export const TOC_SELECTOR = "[data-toc]";
const SECTION_SELECTOR = "[data-toc-section]";
export const OPEN_SECTION_ATTRIBUTE = "data-open";
const DESKTOP_QUERY = "(min-width: 992px)";

/**
 * Starts on the page's table of contents, if it has one, and again after
 * each client-side navigation (Astro's ClientRouter swaps the document
 * without rerunning bundled scripts).
 */
export function startTableOfContents(): void {
  let stop = trackTableOfContents();
  document.addEventListener("astro:after-swap", () => {
    stop();
    stop = trackTableOfContents();
  });
}

/** Tracks the page's table of contents. Returns a function that stops it. */
export function trackTableOfContents(): () => void {
  const toc = document.querySelector<HTMLElement>(TOC_SELECTOR);
  if (!toc) return () => {};

  const links = [...toc.querySelectorAll<HTMLAnchorElement>("a[href^='#']")];
  const entries = links.flatMap((link) => {
    const heading = document.getElementById(
      decodeURIComponent(link.hash.slice(1)),
    );
    return heading ? [{ link, heading }] : [];
  });

  let frame = 0;
  const update = () => {
    frame = 0;
    const active = findActiveEntry(entries);
    for (const { link } of entries) {
      if (link === active?.link) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    }
    for (const section of toc.querySelectorAll(SECTION_SELECTOR)) {
      section.toggleAttribute(
        OPEN_SECTION_ATTRIBUTE,
        Boolean(active && section.contains(active.link)),
      );
    }
  };
  const scheduleUpdate = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  const closePanel = () => {
    if (toc.matches(":popover-open")) toc.hidePopover();
  };
  const onClick = (event: MouseEvent) => {
    if ((event.target as Element).closest("a")) closePanel();
  };
  const desktop = window.matchMedia(DESKTOP_QUERY);

  update();
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  toc.addEventListener("click", onClick);
  desktop.addEventListener("change", closePanel);

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", scheduleUpdate);
    window.removeEventListener("resize", scheduleUpdate);
    toc.removeEventListener("click", onClick);
    desktop.removeEventListener("change", closePanel);
  };
}

/**
 * The last heading that has reached the top of the window, where an anchor
 * jump leaves it (the page's `scroll-padding-top`). None at the very top of
 * the page, as in Hugo.
 */
function findActiveEntry<T extends { heading: HTMLElement }>(
  entries: T[],
): T | undefined {
  if (window.scrollY === 0) return undefined;
  const threshold =
    parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) ||
    0;
  let active: T | undefined;
  for (const entry of entries) {
    const rect = entry.heading.getBoundingClientRect();
    // A hidden heading has no box. Skip it, as Hugo does.
    if (rect.width === 0 && rect.height === 0) continue;
    if (rect.top > threshold + 1) break;
    active = entry;
  }
  return active;
}
