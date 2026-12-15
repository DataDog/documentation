/**
 * Reads the table of contents from a page's rendered HTML. The server renders
 * only the content that matches the page's Cdocs filters, so the headings in
 * the HTML are exactly the ones the reader sees.
 */

export interface TocHeading {
  id: string;
  /** The heading's inner HTML, without its anchor link. */
  html: string;
  /** The h3s under an h2. */
  children: TocHeading[];
}

const HEADING_RE = /<h([23])\b[^>]*?\sid="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g;
const ANCHOR_TAG_RE = /<\/?a\b[^>]*>/g;

/** The h2s in `html` that have an id, each with the h3s that follow it. */
export function extractTocHeadings(html: string): TocHeading[] {
  const headings: TocHeading[] = [];
  for (const [, level, id, inner] of html.matchAll(HEADING_RE)) {
    const heading = {
      id,
      html: inner.replace(ANCHOR_TAG_RE, "").trim(),
      children: [],
    };
    const parent = headings.at(-1);
    // An h3 before any h2 goes at the top level.
    if (level === "3" && parent) {
      parent.children.push(heading);
    } else {
      headings.push(heading);
    }
  }
  return headings;
}
