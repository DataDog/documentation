# Collapse content

A collapsible section built on the native `<details>`/`<summary>` elements. It renders as static HTML and toggles without JavaScript; a small script keeps `aria-expanded` in sync and supports deep-linking to a section by its `id`.

## Properties

| Property   | Type      | Default | Description                                                |
| ---------- | --------- | ------- | ---------------------------------------------------------- |
| `title`    | `string`  | —       | Required. The header text.                                 |
| `level`    | `string`  | `h3`    | Heading level for the title (`h1`–`h6`).                   |
| `expanded` | `boolean` | `false` | When true, the section starts open.                        |
| `id`       | `string`  | —       | Optional. Enables deep-linking to the section by URL hash. |

## Examples

### Expanded by default

#### Expanded section (h4)

This section is expanded by default. Click the title to collapse it.

### Collapsed by default

#### Collapsed section (h4)

This section is collapsed by default. Click the title to expand it.

### Heading level h1

# H1 collapse

This collapsible section uses an h1 heading level.

### Heading level h2

## H2 collapse

This collapsible section uses an h2 heading level.

### Heading level h3

### H3 collapse

This collapsible section uses an h3 heading level.

### Heading level h5

##### H5 collapse

This collapsible section uses an h5 heading level.

### With rich content inside

#### Configuration example

To configure the Agent, update the following settings:

```yaml
api_key: YOUR_API_KEY
logs_enabled: true
```

{% alert level="info" %}
Restart the Agent after making configuration changes.
{% /alert %}

### Deep-linkable (`id`)

### Link straight here

Navigating to this page with `#deep-linkable` in the URL opens this section automatically.

### Markdown in the title

#### `DD_TAGS` environment variable

The title renders `DD_TAGS` as inline code, as it does in Hugo.
