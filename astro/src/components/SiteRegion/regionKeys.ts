/**
 * Split a `site-region` tag's `region` attribute, such as `us,us3, eu`, into
 * region keys. Spaces and empty entries are dropped.
 */
export function parseRegionKeys(region: string): string[] {
  return region
    .split(",")
    .map((key) => key.trim())
    .filter((key) => key !== "");
}
