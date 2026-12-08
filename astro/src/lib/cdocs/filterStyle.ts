/**
 * How a cdoc shows its filters, from its `filter_style` frontmatter. `auto`
 * shows pills, or dropdowns when the pills don't fit on one line. `dropdown`
 * always shows dropdowns.
 */
export type CdocsFilterStyle = "auto" | "dropdown";

/** The filter bar's element id, which `CdocsFilterBarFit` finds it by. */
export const CDOCS_FILTER_BAR_ID = "cdocs-filter-bar";
