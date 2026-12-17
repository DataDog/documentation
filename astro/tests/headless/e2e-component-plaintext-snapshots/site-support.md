# Site support banner

{% callout %}
This product or feature is not supported for the following sites: app.ddog-gov.com, us2.ddog-gov.com
{% /callout %}

This page's path is covered by a test-only `url_paths` entry, so it carries a
site-support banner for US1-FED and US2-FED. This page exists to cover the
plaintext (`.md`) twin; for the interactive banner, with a site selector, see
[the SiteSupportBanner page](https://docs.datadoghq.com/dd_e2e/components/site-support-banner.md).

The entry lives in `tests/fixtures/siteSupport/dd_e2e.yaml` and merges into the
dataset outside the live build. This page deliberately sets no
`site_support_id`: naming a real product key would break these tests whenever a
writer removed that key.
