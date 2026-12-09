# SiteRegion

A block of content shown only on some Datadog sites. Every block is in the page's HTML, and CSS hides the ones that don't match the active site. To test a site, add the `site` query parameter to the URL (for example, `?site=eu`).

## Properties

| Property | Type     | Default | Description                                                                                      |
| -------- | -------- | ------- | ------------------------------------------------------------------------------------------------ |
| `region` | `string` |         | Required. A comma-separated list of region keys from `shared/regions.yaml`, such as `us,us3,eu`. |

## Examples

### One site

{% site-region region="eu" %}
This paragraph is only for the EU site.
{% /site-region %}

### Several sites

{% site-region region="us,us3,us5,uk1" %}
This paragraph is for the US1, US3, US5, and UK1 sites. It can hold **formatting**, [links](https://www.example.com), and `code`.
{% /site-region %}
