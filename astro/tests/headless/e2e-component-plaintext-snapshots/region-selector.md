# RegionSelector

A dropdown for picking the active Datadog site. The list of sites is resolved at build time from `shared/regions.yaml` by `RegionSelectorIsland.astro` and passed to the Preact component as a `regions` prop. This keeps the `yaml` parser and the full region table out of the client bundle.

The active region is persisted to the `site` cookie (path `/`) and the `?site=` URL query parameter, which keeps it in sync with the Hugo site if the user moves between them. The component also listens for navigations from Datadog app subdomains and updates the region to match.

When the region changes, the component:

- Writes the `site` cookie and updates `?site=` in the URL.
- Sets `data-active-region` on the `<html>` element. CSS rules in [global.css](../styles/global.css) use this to show the matching variant among sibling elements tagged with `data-region="<key>"` (e.g. the per-region endpoint URLs and curl snippets on API pages).
- Dispatches a `regionchange` `CustomEvent` on `document` for any components that need to react programmatically.

## Region keys

The keys below match Hugo's `site` cookie so a region chosen on either site applies on the other.

{% region-keys /%}

## Example

{% region-selector /%}
