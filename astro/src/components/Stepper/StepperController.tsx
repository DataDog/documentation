import { useEffect, useRef } from "preact/hooks";
import styles from "./Stepper.module.css";
import { addStyleFactory } from "@lib/cssUtils/addStyleFactory";
import { removeStyleFactory } from "@lib/cssUtils/removeStyleFactory";
import {
  withExternalContext,
  type ExternalContext,
} from "@lib/componentUtils/loadExternalContext";
import { hashContent } from "@lib/componentUtils/elementIds";

const addStyle = addStyleFactory(styles);
const removeStyle = removeStyleFactory(styles);

const STORAGE_PREFIX = "stepper-progress-";
const MAX_STORED_STEPPERS = 10;

interface StepperState {
  stepIndex: number;
  finished: boolean;
  isAllExpanded: boolean;
}

interface StepperControllerProps {
  externalContext: ExternalContext<{ stepperEl: string }>;
}

// Headless island. The full stepper markup is server-rendered by Stepper.astro
// / Step.astro; this component never receives step content. It loads the root
// element by id, then manages active-step state, expand/collapse, and progress
// persistence by toggling BEM modifier classes and `data-hidden` on the
// existing DOM.
export function StepperController({ externalContext }: StepperControllerProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    return withExternalContext(externalContext, (loaded) => {
      const { stepperEl } = loaded;

      const steps = Array.from(
        stepperEl.querySelectorAll<HTMLElement>(".stepper__step"),
      );
      if (!steps.length) return;

      const finishedEl =
        stepperEl.querySelector<HTMLElement>(".stepper__finished");
      const resetEl = stepperEl.querySelector<HTMLElement>(".stepper__reset");
      const showAllBtn = stepperEl.querySelector<HTMLElement>(
        ".stepper__show-all-btn",
      );
      const collapseBtn = stepperEl.querySelector<HTMLElement>(
        ".stepper__collapse-btn",
      );

      const storageKey = progressKey(stepperEl, steps);

      let currentIndex = 0;
      let finished = false;
      let isAllExpanded = stepperEl.classList.contains("stepper--open");

      const saved = loadProgress(storageKey);
      if (saved) {
        if (saved.finished) {
          finished = true;
        } else if (saved.stepIndex >= 0 && saved.stepIndex < steps.length) {
          currentIndex = saved.stepIndex;
        }
        if (typeof saved.isAllExpanded === "boolean") {
          isAllExpanded = saved.isAllExpanded;
        }
      }

      const setStepClass = (
        el: HTMLElement,
        className: string,
        on: boolean,
      ): void => {
        if (on) {
          addStyle(el.classList, className);
        } else {
          removeStyle(el.classList, className);
        }
      };

      const persist = (): void => {
        saveProgress(storageKey, {
          stepIndex: currentIndex,
          finished,
          isAllExpanded,
        });
      };

      const render = (): void => {
        setStepClass(stepperEl, "stepper--all-expanded", isAllExpanded);

        setHidden(showAllBtn, isAllExpanded);
        setHidden(collapseBtn, !isAllExpanded);

        steps.forEach((step, i) => {
          const isActive = !finished && i === currentIndex;
          const isCompleted = finished || i < currentIndex;

          setStepClass(step, "stepper__step--active", isActive);
          setStepClass(step, "stepper__step--completed", isCompleted);

          // Titles/circles stay visible; step-body visibility is CSS-driven.
          setHidden(step, false);

          // Nav is shown only for the active step in accordion mode.
          const nav = step.querySelector<HTMLElement>(".stepper__nav");
          setHidden(nav, isAllExpanded || !isActive || finished);
        });

        setHidden(finishedEl, !finished);
        setHidden(resetEl, !finished);
      };

      const goToStep = (index: number): void => {
        finished = false;
        currentIndex = Math.max(0, Math.min(index, steps.length - 1));
        persist();
        render();
        // Bring the new step's title into view, as Hugo does, so a reader who
        // clicked Next at the bottom of a long step isn't left mid-page.
        const title = steps[currentIndex].querySelector<HTMLElement>(
          ".stepper__step-title",
        );
        if (title && !isTitleFullyVisible(title)) {
          title.scrollIntoView({
            behavior: prefersReducedMotion() ? "auto" : "smooth",
            block: "start",
          });
        }
      };

      // Clicking a step title in accordion mode activates that step.
      const titleHandlers: Array<() => void> = [];
      steps.forEach((step, i) => {
        const title = step.querySelector<HTMLElement>(".stepper__step-title");
        if (!title) return;
        const handler = (event: Event): void => {
          event.preventDefault();
          if (isAllExpanded) return;
          goToStep(i);
        };
        title.addEventListener("click", handler);
        titleHandlers.push(() => title.removeEventListener("click", handler));
      });

      const handleClick = (event: Event): void => {
        const target = event.target as HTMLElement | null;
        const btn = target?.closest<HTMLElement>(".stepper__btn");
        if (!btn || !stepperEl.contains(btn)) return;

        if (btn.classList.contains("stepper__next-btn")) {
          goToStep(currentIndex + 1);
        } else if (btn.classList.contains("stepper__prev-btn")) {
          goToStep(currentIndex - 1);
        } else if (btn.classList.contains("stepper__finish-btn")) {
          finished = true;
          persist();
          render();
        } else if (btn.classList.contains("stepper__reset-btn")) {
          finished = false;
          currentIndex = 0;
          persist();
          render();
        } else if (btn.classList.contains("stepper__show-all-btn")) {
          isAllExpanded = true;
          persist();
          render();
        } else if (btn.classList.contains("stepper__collapse-btn")) {
          isAllExpanded = false;
          persist();
          render();
        }
      };

      stepperEl.addEventListener("click", handleClick);

      render();
      addStyle(stepperEl.classList, "stepper--initialized");
      stepperEl.setAttribute("data-hydrated", "true");

      return () => {
        stepperEl.removeEventListener("click", handleClick);
        titleHandlers.forEach((remove) => remove());
      };
    });
  }, []);

  return <span ref={ref} hidden aria-hidden="true" />;
}

function setHidden(el: HTMLElement | null, hidden: boolean): void {
  if (!el) return;
  if (hidden) {
    el.setAttribute("data-hidden", "true");
  } else {
    el.removeAttribute("data-hidden");
  }
}

// True if the title is fully visible below the fixed header. `scrollIntoView`
// stops the title at the page's `scroll-padding-top` (header, banner, and any
// sticky bar) plus the title's own `scroll-margin-top`, so their sum is the
// top of the unobstructed viewport. Used to skip a redundant scroll.
function isTitleFullyVisible(title: HTMLElement): boolean {
  const rect = title.getBoundingClientRect();
  const topBoundary =
    (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) ||
      0) + (parseFloat(getComputedStyle(title).scrollMarginTop) || 0);
  const viewportHeight =
    window.innerHeight || document.documentElement.clientHeight;
  return rect.top >= topBoundary && rect.bottom <= viewportHeight;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

// Stepper ids are numbered in document order, and filterable pages render
// only the content that matches the reader's filters, so the same id can
// belong to a different stepper on the same path. Keying on the step titles
// too keeps one stepper's progress from being restored into another.
export function progressKey(
  stepperEl: HTMLElement,
  steps: HTMLElement[],
): string {
  const titles = steps.map(
    (step) =>
      step.querySelector(".stepper__step-title")?.textContent?.trim() ?? "",
  );
  return `${STORAGE_PREFIX}${location.pathname}:${stepperEl.id}:${hashContent(titles.join("\0"))}`;
}

function loadProgress(key: string): StepperState | null {
  try {
    const data = localStorage.getItem(key);
    return data ? (JSON.parse(data) as StepperState) : null;
  } catch {
    return null;
  }
}

function saveProgress(key: string, state: StepperState): void {
  try {
    if (!localStorage.getItem(key)) {
      pruneOldEntries();
    }
    localStorage.setItem(
      key,
      JSON.stringify({ ...state, timestamp: Date.now() }),
    );
  } catch {
    // Storage unavailable (private mode, quota): the stepper still works
    // without persistence.
  }
}

// Keep at most MAX_STORED_STEPPERS progress entries, evicting the oldest.
function pruneOldEntries(): void {
  try {
    const entries: Array<{ key: string; timestamp: number }> = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) {
        const parsed = JSON.parse(localStorage.getItem(key) ?? "{}");
        entries.push({ key, timestamp: parsed.timestamp || 0 });
      }
    }
    if (entries.length >= MAX_STORED_STEPPERS) {
      entries.sort((a, b) => a.timestamp - b.timestamp);
      const toRemove = entries.length - MAX_STORED_STEPPERS + 1;
      for (let i = 0; i < toRemove; i++) {
        localStorage.removeItem(entries[i].key);
      }
    }
  } catch {
    // Ignore storage errors.
  }
}
