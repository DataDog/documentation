import { navigate } from "astro:transitions/client";
// `astro:prefetch` requires the `prefetch` Astro config, which would add
// Astro's prefetch script to every page. Import the module behind it instead,
// as Astro's own <ClientRouter /> does.
import { prefetch } from "astro/virtual-modules/prefetch.js";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "preact/hooks";
import styles from "./CdocsFilterBar.module.css";
import { classListFactory } from "@lib/cssUtils/classListFactory";
import { markSelfAsHydrated } from "@lib/componentUtils/markSelfAsHydrated";
import { writePreferences } from "@lib/cdocs/preferences";
import type { ClientSideFiltersManifest } from "cdocs-data";
import type { CdocContentFilter } from "@lib/cdocs/filters";
import {
  CDOCS_FILTER_BAR_ID,
  type CdocsFilterStyle,
} from "@lib/cdocs/filterStyle";
import { Select } from "@components/Select/Select";
import {
  buildFilterOptionLinks,
  type CdocsFilterLinks,
  type CdocsFilterOptionLink,
} from "@lib/cdocs/filterOptionLinks";

const cl = classListFactory(styles);

/** How long a pill is hovered or focused before its variant is prefetched.
 * Matches the delay of Astro's `hover` prefetch strategy. */
export const PREFETCH_DELAY_MS = 80;

type MenuStyle = "pills" | "dropdowns";

interface Props {
  /** The page path, without params. */
  bareUrl: string;
  filtersManifest: ClientSideFiltersManifest;
  contentFilters: CdocContentFilter[];
  /** The values the page was rendered with. */
  valsByTraitId: Record<string, string>;
  filterStyle?: CdocsFilterStyle;
}

/**
 * The cdocs customization menu: one group of "pills" per filter, with the
 * selected pill in Datadog purple.
 *
 * The bar also renders a dropdown per filter, and shows one of the two menus.
 * The `auto` filter style shows the pills while they fit on one line, and the
 * dropdowns otherwise. The `dropdown` style always shows the dropdowns. Both
 * menus render from the same picks, so they always agree.
 *
 * Selecting a pill does a client-side navigation via `navigate()` from
 * astro:transitions/client to that option's URL, so the freshly SSR-rendered
 * (re-filtered) content swaps in under Astro's view transitions rather than a
 * full-page reload.
 *
 * The new page takes a server render to arrive, so the bar redraws from the
 * reader's picks right away: the clicked pill is selected, a dependent filter
 * shows its new options, and every pill's URL keeps the earlier picks. A
 * reader can pick several filters before the page arrives, and the last
 * navigation carries all of them.
 *
 * Hovering or focusing a pill prefetches its variant, so a click on a CDN cache
 * miss doesn't wait for the full server render. The pills are buttons rather
 * than links, so Astro's link prefetching doesn't cover them.
 *
 * The clicked value is stored as the reader's preference. The bar is the only
 * place that stores one, so a value the reader didn't pick, such as a default
 * or a value from a loaded URL, isn't stored.
 */
export default function CdocsFilterBar({
  bareUrl,
  filtersManifest,
  contentFilters,
  valsByTraitId,
  filterStyle = "auto",
}: Props) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const pillsMenuRef = useRef<HTMLDivElement | null>(null);
  const variantPrefetch = useDelayedPrefetch();
  const [pickedValsByTraitId, setPickedValsByTraitId] = useState(valsByTraitId);
  const filterLinks = useMemo(
    () =>
      buildFilterOptionLinks({
        bareUrl,
        filtersManifest,
        contentFilters,
        valsByTraitId: pickedValsByTraitId,
      }),
    [pickedValsByTraitId],
  );
  const menuStyle = useFittedMenuStyle({
    filterStyle,
    rootRef,
    pillsMenuRef,
    filterLinks,
  });

  // Signal hydration so tests (and any consumer) can wait for the pill click
  // handlers to be live; a click landing before hydration is silently dropped.
  useEffect(() => {
    markSelfAsHydrated(rootRef);
  }, []);

  if (filterLinks.length === 0) return null;

  const selectOption = (traitId: string, option: CdocsFilterOptionLink) => {
    variantPrefetch.cancel();
    writePreferences({ [traitId]: option.id });
    setPickedValsByTraitId(valsOf(option));
    navigate(option.url);
  };

  return (
    <div
      id={CDOCS_FILTER_BAR_ID}
      class={cl("cdocs-filter-bar")}
      ref={rootRef}
      data-filter-style={filterStyle}
      data-menu-style={menuStyle}
    >
      <div
        class={cl("cdocs-filter-bar__menu", "cdocs-filter-bar__menu--pills")}
        data-cdocs-menu="pills"
        ref={pillsMenuRef}
      >
        {filterLinks.map((filter) => (
          <FilterPillGroup
            key={filter.traitId}
            filter={filter}
            onSelect={selectOption}
            onIntent={variantPrefetch.schedule}
            onIntentEnd={variantPrefetch.cancel}
          />
        ))}
      </div>
      <div
        class={cl(
          "cdocs-filter-bar__menu",
          "cdocs-filter-bar__menu--dropdowns",
        )}
        data-cdocs-menu="dropdowns"
      >
        {filterLinks.map((filter) => (
          <FilterDropdownGroup
            key={filter.traitId}
            filter={filter}
            onSelect={selectOption}
            onIntent={variantPrefetch.schedule}
            onIntentEnd={variantPrefetch.cancel}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Which menu the bar shows. The `dropdown` style always shows the dropdowns.
 * The `auto` style shows the dropdowns when the pills, on one line, are wider
 * than the bar.
 *
 * `CdocsFilterBarFit` sets the style on the server-rendered bar before first
 * paint. The hook starts from that style, so its state matches the page, and
 * then refits: when the bar's width changes, when the fonts finish loading
 * (they can change the pills' width), and when a pick changes the pills.
 */
function useFittedMenuStyle(p: {
  filterStyle: CdocsFilterStyle;
  rootRef: { current: HTMLElement | null };
  pillsMenuRef: { current: HTMLElement | null };
  filterLinks: CdocsFilterLinks[];
}): MenuStyle {
  const [menuStyle, setMenuStyle] = useState<MenuStyle>(() =>
    p.filterStyle === "dropdown" ? "dropdowns" : preHydrationMenuStyle(),
  );

  const fit = () => {
    if (p.filterStyle === "dropdown") return;
    const root = p.rootRef.current;
    const pillsMenu = p.pillsMenuRef.current;
    if (!root || !pillsMenu) return;
    setMenuStyle(
      pillsMenu.scrollWidth > root.clientWidth ? "dropdowns" : "pills",
    );
  };

  // Before paint, so a pick that widens the pills never shows them overflowing.
  useLayoutEffect(fit, [p.filterLinks, p.filterStyle]);

  useEffect(() => {
    const root = p.rootRef.current;
    if (p.filterStyle === "dropdown" || !root) return;
    let isMounted = true;
    document.fonts?.ready.then(() => {
      if (isMounted) fit();
    });

    // Only a width change can change the fit. Switching menus changes the
    // bar's height, so refitting on every resize would loop.
    let lastWidth = root.clientWidth;
    let frame = 0;
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(() => {
            if (root.clientWidth === lastWidth) return;
            lastWidth = root.clientWidth;
            // A frame later, so the resize isn't reported again mid-callback.
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(fit);
          });
    observer?.observe(root);
    return () => {
      isMounted = false;
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [p.filterStyle]);

  return menuStyle;
}

/** The style `CdocsFilterBarFit` set on the server-rendered bar, if any. */
function preHydrationMenuStyle(): MenuStyle {
  if (typeof document === "undefined") return "pills";
  const style = document.getElementById(CDOCS_FILTER_BAR_ID)?.dataset.menuStyle;
  return style === "dropdowns" ? "dropdowns" : "pills";
}

/**
 * Prefetches a URL after the reader has hovered or focused its pill for
 * PREFETCH_DELAY_MS, so a pointer sweeping across the bar doesn't fetch every
 * variant. Scheduling a new URL replaces the pending one.
 *
 * Astro's `prefetch` skips slow connections and Data Saver, and skips a URL
 * it has already prefetched.
 */
function useDelayedPrefetch() {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>();

  const cancel = () => {
    clearTimeout(timeoutRef.current);
    timeoutRef.current = undefined;
  };

  const schedule = (url: string) => {
    cancel();
    timeoutRef.current = setTimeout(() => prefetch(url), PREFETCH_DELAY_MS);
  };

  useEffect(() => cancel, []);

  return { schedule, cancel };
}

/** Every shown value of the option's variant. */
function valsOf(option: CdocsFilterOptionLink): Record<string, string> {
  return Object.fromEntries(
    option.labels.map((label) => [label.traitId, label.optionId]),
  );
}

interface FilterGroupProps {
  filter: CdocsFilterLinks;
  onSelect: (traitId: string, option: CdocsFilterOptionLink) => void;
  /** The reader hovered or focused an option that would change the page. */
  onIntent: (url: string) => void;
  /** The reader stopped hovering or focusing an option. */
  onIntentEnd: () => void;
}

/** A single filter rendered as a labeled dropdown. */
function FilterDropdownGroup({
  filter,
  onSelect,
  onIntent,
  onIntentEnd,
}: FilterGroupProps) {
  const labelId = `cdocs-filter-${filter.traitId}-dropdown-label`;
  const optionById = (id: string | null) =>
    filter.options.find((option) => option.id === id);
  const selected = filter.options.find((option) => option.isSelected);

  // The menu opens on the selected option, which points at the current page.
  const showIntent = (id: string | null) => {
    const option = optionById(id);
    if (option && !option.isSelected) onIntent(option.url);
    else onIntentEnd();
  };

  return (
    <div class={cl("cdocs-filter-bar__group")} data-trait-id={filter.traitId}>
      <p class={cl("cdocs-filter-bar__label")} id={labelId}>
        {filter.label}
      </p>
      <Select
        id={`cdocs-filter-${filter.traitId}-dropdown`}
        labelledBy={labelId}
        options={filter.options.map((option) => ({
          value: option.id,
          label: option.label,
        }))}
        value={selected?.id ?? ""}
        onChange={(id) => {
          const option = optionById(id);
          if (option) onSelect(filter.traitId, option);
        }}
        onActiveChange={showIntent}
      />
    </div>
  );
}

/** A single filter rendered as a labeled radiogroup of pill buttons. */
function FilterPillGroup({
  filter,
  onSelect,
  onIntent,
  onIntentEnd,
}: FilterGroupProps) {
  const labelId = `cdocs-filter-${filter.traitId}-label`;

  return (
    <div class={cl("cdocs-filter-bar__group")}>
      <p class={cl("cdocs-filter-bar__label")} id={labelId}>
        {filter.label}
      </p>
      <div
        class={cl("cdocs-filter-bar__pills")}
        role="radiogroup"
        aria-labelledby={labelId}
      >
        {filter.options.map((option) => {
          // The selected pill points at the current page.
          const showIntent = () => {
            if (!option.isSelected) onIntent(option.url);
          };
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={option.isSelected}
              data-trait-id={filter.traitId}
              data-option-id={option.id}
              class={cl(
                "cdocs-filter-bar__pill",
                option.isSelected && "cdocs-filter-bar__pill--selected",
              )}
              onClick={() => onSelect(filter.traitId, option)}
              onMouseEnter={showIntent}
              onMouseLeave={onIntentEnd}
              onFocus={showIntent}
              onBlur={onIntentEnd}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
