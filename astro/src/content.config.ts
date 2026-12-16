import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
// Imported from `zod` rather than re-exported from `astro:content`, which
// deprecated its `z` in Astro 7. Same zod instance either way — it is already a
// direct dependency here.
import { z } from "zod";

// A single filter entry from a cdoc's `content_filters` frontmatter. Mirrors
// the shape cdocs-data validates (RawFilterConfig).
const contentFilterSchema = z.object({
  trait_id: z.string(),
  option_group_id: z.string(),
  label: z.string().optional(),
  default_value: z.string().optional(),
  show_if: z.array(z.record(z.string(), z.array(z.string()))).optional(),
  hide_if: z.array(z.record(z.string(), z.array(z.string()))).optional(),
});

const en = defineCollection({
  loader: glob({ pattern: "**/*.mdoc", base: "./src/content/en" }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    // Social-share image, as a path under `images/`.
    meta_image: z.string().optional(),
    type: z.enum(["static", "interactive"]).optional(),
    // Records which layout renders the page. Routing still picks the layout by
    // path (`isApiContent`), and a test keeps the two in agreement.
    layout: z.enum(["api", "product"]).default("product"),
    // cdocs (filterable product docs) fields:
    content_filters: z.array(contentFilterSchema).optional(),
    // `auto` shows the filters as pills, or as dropdowns when the pills don't
    // fit. `dropdown` always shows dropdowns. Same key and values as Hugo.
    filter_style: z.enum(["auto", "dropdown"]).optional(),
    // Preserved from Hugo but unused in the PoC (redirects handled later).
    aliases: z.array(z.string()).optional(),
    // Names a key in `shared/site_support.yaml`, for the site-support banner.
    // Pages under a path covered by that key's `url_paths` need not set it.
    site_support_id: z.string().optional(),
    // Hides the table of contents. Same key as Hugo.
    disable_toc: z.boolean().optional(),
    // Hides the "Edit" link. Same key as Hugo.
    disable_edit: z.boolean().optional(),
    // Kept out of the sitemap and llms.txt, and marked noindex, as in Hugo.
    private: z.boolean().optional(),
    // Rendered as a "Further reading" list at the end of the page.
    further_reading: z
      .array(
        z.strictObject({
          link: z.string(),
          text: z.string(),
          tag: z.string().optional(),
        }),
      )
      .min(1)
      .optional(),
  }),
});

export const collections = { en };
