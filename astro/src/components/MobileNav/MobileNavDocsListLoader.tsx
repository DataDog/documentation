/**
 * The client half of the product docs accordion in `MobileNav.astro`: fills a
 * section's links into the mobile nav when the user expands it. Renders
 * nothing itself: the server ships each section it didn't expand as an empty
 * `ul[data-node-id]`, and this island renders `MobileNavDocsSectionItems` into
 * it from `/product-docs-nav.json`. Child sections arrive with their own empty
 * lists, filled the same way.
 *
 * Works like `MobileNavApiListLoader`: the JSON is prefetched at mobile widths
 * (on mount, which `client:idle` already defers, or when a desktop viewport
 * narrows past the breakpoint), so by the time a user expands a section the
 * links can be rendered in the click handler, before the `<details>` opens.
 */
import { render } from "preact";
import { useEffect } from "preact/hooks";
import styles from "./MobileNav.module.css";
import { classListFactory } from "@lib/cssUtils/classListFactory";
import {
  withExternalContext,
  type ExternalContext,
} from "@lib/componentUtils/loadExternalContext";
import { markSelfAsHydrated } from "@lib/componentUtils/markSelfAsHydrated";
import { desktopMediaQuery } from "@lib/cssUtils/breakpoints";
import type {
  ProductDocsNavData,
  ProductDocsNavItem,
} from "@lib/componentUtils/productDocsNavData";
import { MobileNavDocsSectionItems } from "./MobileNavDocsItems";

const cl = classListFactory(styles);

export interface MobileNavDocsListLoaderLabels {
  Loading: string;
  "View section page": string;
  "Couldn't load this section": string;
}

interface Props {
  /** The localized URL of `product-docs-nav.json` (see `productDocsNavDataUrl`). */
  dataUrl: string;
  labels: MobileNavDocsListLoaderLabels;
  svgs: { caret: string };
  externalContext: ExternalContext<{ list: string }>;
}

/** Where a lazy list is in its life cycle. Unset until first expanded. */
type LazyListState = "loading" | "loaded" | "failed";

/** One page only ever loads one locale's data, so a single slot suffices. */
let dataRequest: Promise<ReadonlyMap<string, ProductDocsNavItem>> | null = null;
let loadedItemsById: ReadonlyMap<string, ProductDocsNavItem> | undefined;

export default function MobileNavDocsListLoader({
  dataUrl,
  labels,
  svgs,
  externalContext,
}: Props) {
  useEffect(() => {
    return withExternalContext(externalContext, (loaded) => {
      const listRoot = loaded.list;
      markSelfAsHydrated({ current: listRoot });

      const desktopQuery = window.matchMedia(desktopMediaQuery());
      const prefetchIfMobile = () => {
        if (shouldPrefetch(desktopQuery)) {
          loadItems(dataUrl).catch(() => {
            // An expand retries and shows the fallback if it fails again.
          });
        }
      };
      prefetchIfMobile();
      desktopQuery.addEventListener("change", prefetchIfMobile);

      const handleClick = (event: MouseEvent) => {
        const lazyList = findLazyListBeingExpanded(event, listRoot);
        if (lazyList) {
          fillLazyList(lazyList, dataUrl, labels, svgs.caret);
        }
      };
      // Capture, so `details.open` still reads the state before this click
      // toggles it (and the list is filled before the section opens).
      listRoot.addEventListener("click", handleClick, true);
      return () => {
        desktopQuery.removeEventListener("change", prefetchIfMobile);
        listRoot.removeEventListener("click", handleClick, true);
      };
    });
  }, []);

  return null;
}

/**
 * Prefetch only where the panel can be shown: at desktop widths it's
 * `display: none`, so the request would be wasted.
 */
function shouldPrefetch(desktopQuery: MediaQueryList): boolean {
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection;
  if (connection?.saveData) {
    return false;
  }
  return !desktopQuery.matches;
}

/**
 * The empty list of the section whose summary was clicked, if the click is
 * opening it and the list still needs filling.
 */
function findLazyListBeingExpanded(
  event: MouseEvent,
  listRoot: HTMLElement,
): HTMLUListElement | null {
  const summary = (event.target as Element | null)?.closest("summary");
  if (!summary || !listRoot.contains(summary)) {
    return null;
  }
  const details = summary.parentElement;
  if (!(details instanceof HTMLDetailsElement) || details.open) {
    return null;
  }
  const lazyList = details.querySelector<HTMLUListElement>(
    ":scope > ul[data-node-id]",
  );
  if (!lazyList) {
    return null;
  }
  const state = lazyList.dataset.lazyState as LazyListState | undefined;
  if (state === "loading" || state === "loaded") {
    return null;
  }
  return lazyList;
}

/**
 * Render the section's links right away when the data is in memory;
 * otherwise show a loading row until it arrives, or a fallback if it can't be
 * fetched.
 */
function fillLazyList(
  lazyList: HTMLUListElement,
  dataUrl: string,
  labels: MobileNavDocsListLoaderLabels,
  caretSvg: string,
) {
  if (loadedItemsById) {
    renderSectionItems(lazyList, loadedItemsById, labels, caretSvg);
    return;
  }

  renderLoadingRow(lazyList, labels);
  loadItems(dataUrl).then(
    (itemsById) => renderSectionItems(lazyList, itemsById, labels, caretSvg),
    () => renderFallback(lazyList, labels),
  );
}

function renderSectionItems(
  lazyList: HTMLUListElement,
  itemsById: ReadonlyMap<string, ProductDocsNavItem>,
  labels: MobileNavDocsListLoaderLabels,
  caretSvg: string,
) {
  const item = itemsById.get(lazyList.dataset.nodeId ?? "");
  if (!item) {
    renderFallback(lazyList, labels);
    return;
  }
  const level = Number(lazyList.closest("details")?.dataset.level ?? 0);
  setLazyListState(lazyList, "loaded");
  render(
    <MobileNavDocsSectionItems item={item} level={level} caretSvg={caretSvg} />,
    lazyList,
  );
}

function renderLoadingRow(
  lazyList: HTMLUListElement,
  labels: MobileNavDocsListLoaderLabels,
) {
  setLazyListState(lazyList, "loading");
  render(
    <li>
      <span
        class={cl("mobile-nav__link")}
        style={`--depth:${childDepth(lazyList)}`}
      >
        {labels.Loading}
      </span>
    </li>,
    lazyList,
  );
}

function renderFallback(
  lazyList: HTMLUListElement,
  labels: MobileNavDocsListLoaderLabels,
) {
  setLazyListState(lazyList, "failed");
  const sectionHref = lazyList.dataset.nodeHref;
  const style = `--depth:${childDepth(lazyList)}`;
  render(
    <li>
      {sectionHref ? (
        <a class={cl("mobile-nav__link")} style={style} href={sectionHref}>
          {labels["View section page"]}
        </a>
      ) : (
        <span class={cl("mobile-nav__link")} style={style}>
          {labels["Couldn't load this section"]}
        </span>
      )}
    </li>,
    lazyList,
  );
}

/** The depth of the links inside `lazyList`'s section. */
function childDepth(lazyList: HTMLUListElement): number {
  return Number(lazyList.closest("details")?.dataset.level ?? 0) + 1;
}

function setLazyListState(lazyList: HTMLUListElement, state: LazyListState) {
  lazyList.dataset.lazyState = state;
  if (state === "loading") {
    lazyList.setAttribute("aria-busy", "true");
  } else {
    lazyList.removeAttribute("aria-busy");
  }
}

/**
 * Fetch the menu (see `productDocsNavData.ts`), indexed by item id. Every
 * caller shares one request. A failed request is dropped, so a later call
 * retries.
 */
function loadItems(
  url: string,
): Promise<ReadonlyMap<string, ProductDocsNavItem>> {
  dataRequest ??= fetchItems(url).then(
    (itemsById) => {
      loadedItemsById = itemsById;
      return itemsById;
    },
    (error: unknown) => {
      dataRequest = null;
      throw error;
    },
  );
  return dataRequest;
}

async function fetchItems(
  url: string,
): Promise<ReadonlyMap<string, ProductDocsNavItem>> {
  const response = await fetch(url, { priority: "low" });
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }
  const data = (await response.json()) as ProductDocsNavData;
  return indexById(data.items, new Map());
}

function indexById(
  items: ProductDocsNavItem[],
  itemsById: Map<string, ProductDocsNavItem>,
): Map<string, ProductDocsNavItem> {
  for (const item of items) {
    itemsById.set(item.id, item);
    indexById(item.children, itemsById);
  }
  return itemsById;
}

/**
 * Reset the module-level cache. Exposed for testing only.
 */
export function _resetProductDocsNavDataCache(): void {
  dataRequest = null;
  loadedItemsById = undefined;
}
