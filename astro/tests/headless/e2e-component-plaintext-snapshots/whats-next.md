# WhatsNext

A "What's next" link list, styled to mirror the Hugo `whatsnext` shortcode. Use it at the bottom of a page to point readers at related docs.

The component has two parts:

- `WhatsNext` — the container with an optional description and a list wrapper.
- `NextLink` — a single link row, with optional trailing tag.

## WhatsNext properties

| Property | Type     | Default                                                  | Description                                                                |
| -------- | -------- | -------------------------------------------------------- | -------------------------------------------------------------------------- |
| `desc`   | `string` | `Additional helpful documentation, links, and articles:` | Lead-in sentence above the list. Pass an empty string to omit it entirely. |

## NextLink properties

| Property | Type     | Default | Description                                                                                                  |
| -------- | -------- | ------- | ------------------------------------------------------------------------------------------------------------ |
| `href`   | `string` | —       | Required. The URL the link points to.                                                                        |
| `tag`    | `string` | —       | Optional. A short trailing badge (rendered uppercase). Hidden on narrow viewports (under 576px), as in Hugo. |

The default slot holds the link text. Anything inline is allowed (icons, badges, formatted text).

## Examples

### Default description

{% tabs %}
{% tab label="Result" %}
{% whats-next %}
{% next-link href="/api/latest/dashboards/" %}List dashboards{% /next-link %}
{% next-link href="/api/latest/monitors/" tag="guide" %}Manage monitors{% /next-link %}
{% next-link href="/api/latest/logs/" %}Search logs{% /next-link %}
{% /whats-next %}
{% /tab %}

{% tab label="Markdoc" %}
```markdoc
{% whats-next %}
{% next-link href="/api/latest/dashboards/" %}List dashboards{% /next-link %}
{% next-link href="/api/latest/monitors/" tag="guide" %}Manage monitors{% /next-link %}
{% next-link href="/api/latest/logs/" %}Search logs{% /next-link %}
{% /whats-next %}
```
{% /tab %}
{% /tabs %}

### Custom description

{% tabs %}
{% tab label="Result" %}
{% whats-next desc="To learn more about Datadog APM:" %}
{% next-link href="/tracing/" %}Trace your applications{% /next-link %}
{% next-link href="/tracing/setup/" tag="setup" %}APM setup{% /next-link %}
{% /whats-next %}
{% /tab %}

{% tab label="Markdoc" %}
```markdoc
{% whats-next desc="To learn more about Datadog APM:" %}
{% next-link href="/tracing/" %}Trace your applications{% /next-link %}
{% next-link href="/tracing/setup/" tag="setup" %}APM setup{% /next-link %}
{% /whats-next %}
```
{% /tab %}
{% /tabs %}
