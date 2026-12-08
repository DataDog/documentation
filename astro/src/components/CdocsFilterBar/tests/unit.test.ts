// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, cleanup, fireEvent, act } from "@testing-library/preact";
import userEvent from "@testing-library/user-event";
import { h, hydrate } from "preact";
import { renderToString } from "preact-render-to-string";

// `navigate` from astro:transitions/client isn't available under Vitest; stub it
// so we can assert the client-side navigation target a pill click produces.
const navigate = vi.fn();
vi.mock("astro:transitions/client", () => ({
  navigate: (...args: unknown[]) => navigate(...args),
}));

// Stub Astro's prefetch so we can assert which variant URL a hovered pill
// prefetches, and when.
const prefetch = vi.fn();
vi.mock("astro/virtual-modules/prefetch.js", () => ({
  prefetch: (...args: unknown[]) => prefetch(...args),
}));

import CdocsFilterBar, { PREFETCH_DELAY_MS } from "../CdocsFilterBar";
import { pruneManifestForClient } from "cdocs-data";
import type { CdocContentFilter } from "@lib/cdocs/filters";
import { buildPageFiltersManifest } from "@lib/cdocs/pageFiltersManifest";
import { readPreferences } from "@lib/cdocs/preferences";
import type { CdocsFilterStyle } from "@lib/cdocs/filterStyle";
import { customizationConfig } from "../../../../tests/fixtures/cdocsDependentFilters/customizationConfig";

const BARE_URL = "/guides/setup/";

// The database options depend on the host (`<HOST>_database_options`).
const contentFilters: CdocContentFilter[] = [
  { trait_id: "host", option_group_id: "host_options" },
  { trait_id: "database", option_group_id: "<HOST>_database_options" },
  { trait_id: "os", option_group_id: "os_options" },
];

const valsByTraitId: Record<string, string> = {
  host: "aws",
  database: "aurora",
  os: "linux",
};

const props = {
  bareUrl: BARE_URL,
  contentFilters,
  filtersManifest: pruneManifestForClient(
    buildPageFiltersManifest(contentFilters, customizationConfig),
  ),
  valsByTraitId,
};

const mount = (
  overrides: Partial<typeof props & { filterStyle: CdocsFilterStyle }> = {},
) => render(h(CdocsFilterBar, { ...props, ...overrides }));

const bar = () => document.querySelector<HTMLElement>(".cdocs-filter-bar")!;
const menuStyle = () => bar().dataset.menuStyle;
const pillsMenu = () =>
  document.querySelector<HTMLElement>('[data-cdocs-menu="pills"]')!;
const dropdownsMenu = () =>
  document.querySelector<HTMLElement>('[data-cdocs-menu="dropdowns"]')!;

/** The dropdown for a filter, by trait id. */
const dropdown = (traitId: string) =>
  dropdownsMenu().querySelector<HTMLElement>(
    `.cdocs-filter-bar__group[data-trait-id="${traitId}"] .select`,
  )!;
const dropdownButton = (traitId: string) =>
  dropdown(traitId).querySelector<HTMLButtonElement>(".select__button")!;
const dropdownOption = (traitId: string, label: string) =>
  [...dropdown(traitId).querySelectorAll<HTMLElement>(".select__option")].find(
    (option) => option.textContent === label,
  )!;

const pillLabels = () =>
  [
    ...document.querySelectorAll<HTMLButtonElement>(".cdocs-filter-bar__pill"),
  ].map((button) => button.textContent);

const pill = (label: string) =>
  [
    ...pillsMenu().querySelectorAll<HTMLButtonElement>(
      ".cdocs-filter-bar__pill",
    ),
  ].find((button) => button.textContent === label)!;

const isSelected = (label: string) =>
  pill(label).classList.contains("cdocs-filter-bar__pill--selected");

beforeEach(() => {
  navigate.mockReset();
  prefetch.mockReset();
  localStorage.clear();
  window.history.replaceState({}, "", BARE_URL);
});

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
});

describe("CdocsFilterBar", () => {
  it("renders a labeled radiogroup of pills per filter", () => {
    mount();
    const groups = pillsMenu().querySelectorAll(".cdocs-filter-bar__pills");
    expect(groups.length).toBe(3);
    expect(groups[0].getAttribute("role")).toBe("radiogroup");

    const labels = [
      ...pillsMenu().querySelectorAll(".cdocs-filter-bar__label"),
    ].map((el) => el.textContent);
    expect(labels).toEqual(["Host", "Database", "Operating system"]);

    // The group is labelled by its heading for assistive tech.
    const labelId = pillsMenu().querySelector(".cdocs-filter-bar__label")!.id;
    expect(groups[0].getAttribute("aria-labelledby")).toBe(labelId);
  });

  it("marks the current value as the selected pill", () => {
    mount();
    expect(isSelected("AWS")).toBe(true);
    expect(pill("AWS").getAttribute("aria-checked")).toBe("true");
    expect(pill("Azure").getAttribute("aria-checked")).toBe("false");
    // Each filter's resolved value drives its selection independently.
    expect(isSelected("Aurora")).toBe(true);
    expect(isSelected("Linux")).toBe(true);
    expect(pill("Windows").getAttribute("aria-checked")).toBe("false");
  });

  it("navigates to the clicked option's URL", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", `${BARE_URL}?host=aws&stale=1`);
    mount();
    await user.click(pill("Windows"));
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(
      `${BARE_URL}?database=aurora&host=aws&os=windows`,
    );
  });

  it("selects the clicked pill before the new page arrives", async () => {
    const user = userEvent.setup();
    mount();
    await user.click(pill("Windows"));

    expect(isSelected("Windows")).toBe(true);
    expect(pill("Windows").getAttribute("aria-checked")).toBe("true");
    expect(isSelected("Linux")).toBe(false);
    expect(pill("Linux").getAttribute("aria-checked")).toBe("false");
    // Other filters keep their selection.
    expect(isSelected("AWS")).toBe(true);
  });

  it("keeps earlier clicks when another filter is clicked before the new page arrives", async () => {
    const user = userEvent.setup();
    mount();
    await user.click(pill("Windows"));
    await user.click(pill("Postgres"));

    expect(navigate).toHaveBeenLastCalledWith(
      `${BARE_URL}?database=postgres&host=aws&os=windows`,
    );
    expect(isSelected("Windows")).toBe(true);
    expect(isSelected("Postgres")).toBe(true);
  });

  it("shows a dependent filter's new options before the new page arrives", async () => {
    const user = userEvent.setup();
    mount();
    await user.click(pill("Azure"));

    expect(navigate).toHaveBeenLastCalledWith(
      `${BARE_URL}?database=cosmos_db&host=azure&os=linux`,
    );
    expect(pillLabels()).toEqual([
      "AWS",
      "Azure",
      "Cosmos DB",
      "Postgres",
      "Linux",
      "Windows",
    ]);
    expect(isSelected("Cosmos DB")).toBe(true);

    await user.click(pill("Postgres"));
    expect(navigate).toHaveBeenLastCalledWith(
      `${BARE_URL}?database=postgres&host=azure&os=linux`,
    );
  });

  it("stores the clicked value as the reader's preference", async () => {
    const user = userEvent.setup();
    mount();
    await user.click(pill("Windows"));

    // The other filters' values weren't picked, so they aren't stored.
    expect(readPreferences()).toEqual({ os: "windows" });
  });

  it("doesn't store a dependent filter's value that a click reset", async () => {
    const user = userEvent.setup();
    mount();
    await user.click(pill("Azure"));

    // The database resets to Cosmos DB, which the reader didn't pick.
    expect(readPreferences()).toEqual({ host: "azure" });
  });

  describe("prefetching a pill's variant", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("prefetches a hovered pill's URL after the delay", () => {
      mount();
      fireEvent.mouseEnter(pill("Windows"));

      vi.advanceTimersByTime(PREFETCH_DELAY_MS - 1);
      expect(prefetch).not.toHaveBeenCalled();

      vi.advanceTimersByTime(1);
      expect(prefetch).toHaveBeenCalledTimes(1);
      expect(prefetch).toHaveBeenCalledWith(
        `${BARE_URL}?database=aurora&host=aws&os=windows`,
      );
    });

    it("prefetches a keyboard-focused pill's URL after the delay", () => {
      mount();
      fireEvent.focus(pill("Windows"));

      vi.advanceTimersByTime(PREFETCH_DELAY_MS);
      expect(prefetch).toHaveBeenCalledWith(
        `${BARE_URL}?database=aurora&host=aws&os=windows`,
      );
    });

    it("cancels the prefetch when the pointer leaves before the delay ends", () => {
      mount();
      fireEvent.mouseEnter(pill("Windows"));
      vi.advanceTimersByTime(PREFETCH_DELAY_MS - 1);
      fireEvent.mouseLeave(pill("Windows"));

      vi.advanceTimersByTime(PREFETCH_DELAY_MS);
      expect(prefetch).not.toHaveBeenCalled();
    });

    it("cancels the prefetch when focus leaves before the delay ends", () => {
      mount();
      fireEvent.focus(pill("Windows"));
      fireEvent.blur(pill("Windows"));

      vi.advanceTimersByTime(PREFETCH_DELAY_MS);
      expect(prefetch).not.toHaveBeenCalled();
    });

    it("prefetches only the last pill when the pointer sweeps across the bar", () => {
      mount();
      fireEvent.mouseEnter(pill("Azure"));
      fireEvent.mouseLeave(pill("Azure"));
      fireEvent.mouseEnter(pill("Windows"));

      vi.advanceTimersByTime(PREFETCH_DELAY_MS);
      expect(prefetch).toHaveBeenCalledTimes(1);
      expect(prefetch).toHaveBeenCalledWith(
        `${BARE_URL}?database=aurora&host=aws&os=windows`,
      );
    });

    it("doesn't prefetch the selected pill", () => {
      mount();
      fireEvent.mouseEnter(pill("Linux"));

      vi.advanceTimersByTime(PREFETCH_DELAY_MS);
      expect(prefetch).not.toHaveBeenCalled();
    });

    it("prefetches the URL that includes picks that haven't loaded yet", () => {
      mount();
      fireEvent.click(pill("Windows"));
      fireEvent.mouseEnter(pill("Postgres"));

      vi.advanceTimersByTime(PREFETCH_DELAY_MS);
      expect(prefetch).toHaveBeenCalledWith(
        `${BARE_URL}?database=postgres&host=aws&os=windows`,
      );
    });

    it("cancels a pending prefetch when the pill is clicked", () => {
      mount();
      fireEvent.mouseEnter(pill("Windows"));
      fireEvent.click(pill("Windows"));

      vi.advanceTimersByTime(PREFETCH_DELAY_MS);
      expect(prefetch).not.toHaveBeenCalled();
    });
  });

  describe("dropdowns", () => {
    it("renders a labeled dropdown per filter, showing its current value", () => {
      mount();
      const labels = [
        ...dropdownsMenu().querySelectorAll(".cdocs-filter-bar__label"),
      ].map((el) => el.textContent);
      expect(labels).toEqual(["Host", "Database", "Operating system"]);

      expect(dropdownButton("host").textContent).toBe("AWS");
      expect(dropdownButton("database").textContent).toBe("Aurora");

      // Each dropdown is labelled by its own heading, not the pills' heading.
      const labelId = dropdownsMenu().querySelector(
        ".cdocs-filter-bar__label",
      )!.id;
      expect(labelId).not.toBe(
        pillsMenu().querySelector(".cdocs-filter-bar__label")!.id,
      );
      expect(dropdownButton("host").getAttribute("aria-labelledby")).toContain(
        labelId,
      );
    });

    it("navigates to the chosen option's URL and stores it", async () => {
      const user = userEvent.setup();
      mount();
      await user.click(dropdownButton("os"));
      await user.click(dropdownOption("os", "Windows"));

      expect(navigate).toHaveBeenCalledExactlyOnceWith(
        `${BARE_URL}?database=aurora&host=aws&os=windows`,
      );
      expect(readPreferences()).toEqual({ os: "windows" });
    });

    it("selects a dropdown pick in the pills too", async () => {
      const user = userEvent.setup();
      mount();
      await user.click(dropdownButton("host"));
      await user.click(dropdownOption("host", "Azure"));

      expect(isSelected("Azure")).toBe(true);
      expect(isSelected("Cosmos DB")).toBe(true);
      expect(dropdownButton("host").textContent).toBe("Azure");
      expect(dropdownButton("database").textContent).toBe("Cosmos DB");
    });

    it("shows a pill pick in the dropdowns too", async () => {
      const user = userEvent.setup();
      mount();
      await user.click(pill("Windows"));

      expect(dropdownButton("os").textContent).toBe("Windows");
    });
  });

  describe("which menu shows", () => {
    // happy-dom has no layout, so give the bar and the pills menu widths.
    const setWidths = (p: { bar: number; pills: number }) => {
      vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(
        function (this: HTMLElement) {
          return this.classList.contains("cdocs-filter-bar") ? p.bar : 0;
        },
      );
      vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(
        function (this: HTMLElement) {
          return this.dataset.cdocsMenu === "pills" ? p.pills : 0;
        },
      );
    };

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("shows the pills when they fit", () => {
      setWidths({ bar: 800, pills: 600 });
      mount();
      expect(menuStyle()).toBe("pills");
    });

    it("shows the dropdowns when the pills don't fit", () => {
      setWidths({ bar: 400, pills: 600 });
      mount();
      expect(menuStyle()).toBe("dropdowns");
    });

    it("always shows the dropdowns for the dropdown filter style", () => {
      setWidths({ bar: 800, pills: 600 });
      mount({ filterStyle: "dropdown" });
      expect(menuStyle()).toBe("dropdowns");
      expect(bar().dataset.filterStyle).toBe("dropdown");
    });

    it("refits when a pick changes the pills", async () => {
      const widths = { bar: 800, pills: 600 };
      setWidths(widths);
      mount();
      expect(menuStyle()).toBe("pills");

      // Azure's databases have longer labels.
      widths.pills = 900;
      await act(() => {
        fireEvent.click(pill("Azure"));
      });
      expect(menuStyle()).toBe("dropdowns");
    });

    /** Hydrates a server-rendered bar after `CdocsFilterBarFit` set its
     * menu style, as on page load. */
    const hydrateWithStyle = async (style: string) => {
      const container = document.createElement("div");
      container.innerHTML = renderToString(h(CdocsFilterBar, props));
      document.body.append(container);
      bar().dataset.menuStyle = style;
      await act(() => hydrate(h(CdocsFilterBar, props), container));
    };

    it("keeps the dropdowns that the page showed before hydration", async () => {
      setWidths({ bar: 400, pills: 600 });
      await hydrateWithStyle("dropdowns");
      expect(menuStyle()).toBe("dropdowns");
    });

    it("refits a pre-hydration style that no longer fits", async () => {
      // The pills fit once the web fonts load, after the page set the style.
      setWidths({ bar: 800, pills: 600 });
      await hydrateWithStyle("dropdowns");
      expect(menuStyle()).toBe("pills");
    });
  });

  describe("prefetching a dropdown option's variant", () => {
    it("prefetches an option highlighted with the arrow keys after the delay", async () => {
      const user = userEvent.setup();
      mount();
      await user.click(dropdownButton("os"));
      vi.useFakeTimers();
      try {
        await act(() => {
          fireEvent.keyDown(dropdown("os").querySelector(".select__menu")!, {
            key: "ArrowDown",
          });
        });
        vi.advanceTimersByTime(PREFETCH_DELAY_MS - 1);
        expect(prefetch).not.toHaveBeenCalled();

        vi.advanceTimersByTime(1);
        expect(prefetch).toHaveBeenCalledExactlyOnceWith(
          `${BARE_URL}?database=aurora&host=aws&os=windows`,
        );
      } finally {
        vi.useRealTimers();
      }
    });

    it("prefetches a hovered option", async () => {
      const user = userEvent.setup();
      mount();
      await user.click(dropdownButton("os"));
      vi.useFakeTimers();
      try {
        await act(() => {
          fireEvent.mouseEnter(dropdownOption("os", "Windows"));
        });
        vi.advanceTimersByTime(PREFETCH_DELAY_MS);
        expect(prefetch).toHaveBeenCalledWith(
          `${BARE_URL}?database=aurora&host=aws&os=windows`,
        );
      } finally {
        vi.useRealTimers();
      }
    });

    it("doesn't prefetch the selected option the menu opens on", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      try {
        mount();
        await act(() => {
          fireEvent.click(dropdownButton("os"));
        });
        vi.advanceTimersByTime(PREFETCH_DELAY_MS);
        expect(prefetch).not.toHaveBeenCalled();
      } finally {
        vi.useRealTimers();
      }
    });

    it("cancels the prefetch when the menu closes before the delay ends", async () => {
      const user = userEvent.setup();
      mount();
      await user.click(dropdownButton("os"));
      vi.useFakeTimers();
      try {
        const menu = dropdown("os").querySelector(".select__menu")!;
        await act(() => {
          fireEvent.keyDown(menu, { key: "ArrowDown" });
        });
        await act(() => {
          fireEvent.keyDown(menu, { key: "Escape" });
        });
        vi.advanceTimersByTime(PREFETCH_DELAY_MS);
        expect(prefetch).not.toHaveBeenCalled();
      } finally {
        vi.useRealTimers();
      }
    });
  });

  it("renders nothing when there are no filters", () => {
    mount({
      contentFilters: [],
      filtersManifest: pruneManifestForClient(
        buildPageFiltersManifest([], customizationConfig),
      ),
      valsByTraitId: {},
    });
    expect(document.querySelector(".cdocs-filter-bar")).toBeNull();
  });
});
