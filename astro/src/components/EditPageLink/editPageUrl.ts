import { DOCS_REPO_URL } from "@config/origins";

/** Where the "Edit" link sends a reader: the page's source file on GitHub. */
const EDIT_BASE = `${DOCS_REPO_URL}/edit/master/astro/`;

/**
 * The GitHub edit URL for a content entry, from its `filePath` (relative to
 * the Astro project root, as the glob loader sets it).
 */
export function editPageUrl(filePath: string): string {
  return EDIT_BASE + filePath.replace(/^\.?\//, "");
}
