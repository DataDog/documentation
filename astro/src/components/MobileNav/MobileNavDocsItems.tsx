/**
 * Items of the product docs accordion in the mobile nav. Rendered statically
 * (no `client:` directive) by `MobileNav.astro` for the sections and the
 * current page's trail, and rendered on the client by
 * `MobileNavDocsListLoader` into a section the user expands, so both paths
 * produce identical markup.
 *
 * A section that isn't expanded ships an empty `ul[data-node-id]`, which the
 * loader fills. Its `data-node-href` is the section's own page, the loader's
 * fallback link if the data can't be fetched.
 */
import styles from "./MobileNav.module.css";
import { classListFactory } from "@lib/cssUtils/classListFactory";
import type { ProductDocsNavItem } from "@lib/componentUtils/productDocsNavData";

const cl = classListFactory(styles);

interface ItemProps {
  item: ProductDocsNavItem;
  level: number;
  caretSvg: string;
  /** Sections whose links are rendered now, rather than loaded on expand. */
  expandedIds?: ReadonlySet<string>;
  /** Identifier of the item that is the current page. */
  activePageId?: string;
  open?: boolean;
}

/** One item: a link, or a `<details>` section when it has children. */
export function MobileNavDocsItem({
  item,
  level,
  caretSvg,
  expandedIds,
  activePageId,
  open = false,
}: ItemProps) {
  if (item.children.length === 0) {
    return (
      <li>
        <DocsLink
          item={item}
          depth={level}
          dataLevel={level}
          activePageId={activePageId}
        />
      </li>
    );
  }

  const isExpanded = expandedIds?.has(item.id) ?? false;
  return (
    <li>
      <details
        class={cl("mobile-nav__section")}
        data-level={level}
        style={`--depth:${level}`}
        open={open}
      >
        <summary class={cl("mobile-nav__section-toggle")}>
          <span>{item.label}</span>
          <span class={cl("mobile-nav__caret")} aria-hidden="true">
            <span
              class="svg-icon"
              dangerouslySetInnerHTML={{ __html: caretSvg }}
            />
          </span>
        </summary>
        {isExpanded ? (
          <ul class={cl("mobile-nav__sublist")}>
            <MobileNavDocsSectionItems
              item={item}
              level={level}
              caretSvg={caretSvg}
              expandedIds={expandedIds}
              activePageId={activePageId}
            />
          </ul>
        ) : (
          <ul
            class={cl("mobile-nav__sublist")}
            data-node-id={item.id}
            data-node-href={item.href ?? undefined}
          />
        )}
      </details>
    </li>
  );
}

interface SectionItemsProps {
  /** The section whose list this fills. */
  item: ProductDocsNavItem;
  /** The section's own level. */
  level: number;
  caretSvg: string;
  expandedIds?: ReadonlySet<string>;
  activePageId?: string;
}

/**
 * The contents of a section's list: its own page first, when it has one, so it
 * stays reachable, then its children.
 */
export function MobileNavDocsSectionItems({
  item,
  level,
  caretSvg,
  expandedIds,
  activePageId,
}: SectionItemsProps) {
  return (
    <>
      {item.href !== null && (
        <li>
          <DocsLink item={item} depth={level + 1} activePageId={activePageId} />
        </li>
      )}
      {item.children.map((child) => (
        <MobileNavDocsItem
          key={child.id}
          item={child}
          level={level + 1}
          caretSvg={caretSvg}
          expandedIds={expandedIds}
          activePageId={activePageId}
        />
      ))}
    </>
  );
}

function DocsLink({
  item,
  depth,
  dataLevel,
  activePageId,
}: {
  item: ProductDocsNavItem;
  depth: number;
  dataLevel?: number;
  activePageId?: string;
}) {
  const isActivePage = item.id === activePageId;
  return (
    <a
      class={cl("mobile-nav__link", isActivePage && "mobile-nav__link--active")}
      data-level={dataLevel}
      style={`--depth:${depth}`}
      href={item.href ?? undefined}
      aria-current={isActivePage ? "page" : undefined}
    >
      {item.label}
    </a>
  );
}
