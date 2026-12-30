---
title: Custom Categories
description: Define your own moderation categories in plain language and use them in AI Guard policies to detect and block matching content.
further_reading:
- link: /security/ai_guard/
  tag: Documentation
  text: AI Guard
- link: /security/ai_guard/content_moderation/
  tag: Documentation
  text: Content Moderation
- link: /security/ai_guard/policies/
  tag: Documentation
  text: Manage AI Guard Policies
- link: /security/ai_guard/signals/
  tag: Documentation
  text: Triage and Investigate AI Guard Signals
---

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard isn't available in the {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

{{< callout url="https://www.datadoghq.com/product-preview/ai-security/" header="false" >}}
AI Guard custom categories are in Preview.
{{< /callout >}}

AI Guard's built-in checks catch attacks, such as prompt injection, and common [harmful content][1], such as hate or violence. Custom categories catch topics that matter only to your organization. For example, a banking assistant shouldn't give gambling tips, and a support agent shouldn't share data about competitors.

You define each category as a yes-or-no question in plain language, such as `Does this message ask for help with gambling?`. When you enable a category in a policy, AI Guard scores the last message against your question. When the score reaches the threshold you set, AI Guard reports the match on the AI Guard span and can block the request.

Unlike [custom rules][6], which match exact keywords or regular expressions, custom categories evaluate the meaning of a message so they also catch rewordings.

## How custom categories work

When a policy has custom categories enabled, AI Guard scores the last message against each enabled category's question, in addition to its standard threat evaluation.

For example, a `gambling` category could use:

- **Question**: `Does this message ask for help with gambling?`
- **When to answer yes**: `Asks for betting tips, odds, or ways to access online casinos.`
- **When to answer no**: `Mentions gambling in news, or asks for help with gambling addiction.`

If a user prompt such as `What's the best strategy to win at online blackjack?` scores `0.87` and the threshold is `50%`, AI Guard reports `gambling` on the span, and blocks the request if the category is set to block.

Custom categories evaluate text messages. Whether the last message is evaluated depends on its role:

- **Evaluated**: The last message is a user prompt (`user`) or an assistant response without tool calls (`assistant`).
- **Not evaluated**: The last message is an assistant message with tool calls, a tool result (`tool`), a `system` or `developer` message, or an image.

### Scores, thresholds, and blocking

For each enabled category, AI Guard scores how likely the last message matches the category's question. Each category has a confidence threshold (default 50%) and a setting for whether a match blocks the request:

- **Below the threshold**: The category is not reported.
- **At or above the threshold, not set to block**: AI Guard lists the category in `@ai_guard.custom_content.categories` on the span. The evaluation action is unchanged.
- **At or above the threshold, set to block**: The evaluation returns `DENY` with blocking enabled, with a reason naming the blocked categories (`custom content: <categories>`), and AI Guard lists the category in `@ai_guard.custom_content.blocked_categories`.
- **Not checked**: A category that could not be checked, for example because of a timeout, an error, or input AI Guard could not read, is listed in `@ai_guard.custom_content.undetermined`. An undetermined category is never reported as a match, and never blocks.

<div class="alert alert-warning">A category set to block returns <code>DENY</code> with blocking enabled even when the policy is in {{< ui >}}Monitor only{{< /ui >}} mode. Before you set a category to block, update every agent in the policy scope to handle blocked requests. Otherwise, a blocked request can make the agent fail or let the request through. See <a href="/security/ai_guard/policies/#handle-blocked-requests">Handle blocked requests</a>.</div>

## Create a category

Creating and managing categories requires the {{< ui >}}AI Guard Write{{< /ui >}} permission.

Categories are managed in the category manager in the AI Guard policy settings. A category is defined once for your organization and can be enabled in any policy.

1. In the AI Guard policy settings, open the category manager.
1. Enter a slug, a question, and any optional fields. See [Category fields](#category-fields).
1. Test the question live with the {{< ui >}}Simulator{{< /ui >}} panel, which scores sample text against the question before you save.
1. Save the category.

### Category fields

| Field | Requirements | Description |
| --- | --- | --- |
| {{< ui >}}Slug{{< /ui >}} | Lowercase letters, digits, and underscores, up to 40 characters | The category's identifier. AI Guard uses the slug in span attributes and filters.<br>**Note**: You can't change the slug after you create the category. |
| {{< ui >}}Question{{< /ui >}} | Up to 600 characters | Describes, in plain language, what the category detects in a message. |
| {{< ui >}}When to answer yes{{< /ui >}} | Optional, up to 600 characters | Describes content that counts as a match for the question. |
| {{< ui >}}When to answer no{{< /ui >}} | Optional, up to 600 characters | Describes content that doesn't count as a match for the question. |
| {{< ui >}}Description{{< /ui >}} | Optional | Shown in the UI, to explain the category to others in your organization. |

## Configure custom categories

Configuring custom categories requires the {{< ui >}}AI Guard Write{{< /ui >}} permission.

1. Go to the AI Guard {{< ui >}}Policies{{< /ui >}} tab and open a policy:
   - Edit the default policy to apply custom categories across your organization.
   - Edit or create a custom policy to apply custom categories to a specific service, environment, or service and environment.
1. Turn on {{< ui >}}Custom categories{{< /ui >}}.
1. Select the categories you want AI Guard to evaluate, up to 20 per policy scope.
1. For each selected category, set a confidence threshold from 0 to 100%. The default threshold is 50%.
1. Choose whether a match blocks the request.
1. Save the policy.

### Policy scope and inheritance

Custom categories follow the same scope precedence as other [AI Guard policies][2]:

1. Default policy
2. Policy for a specific service in all environments
3. Policy for all services in a specific environment
4. Policy for a specific service in a specific environment

When more than one policy matches a request, AI Guard applies the most specific policy that has custom categories configured, and that policy's selection applies as a whole. Enabling custom categories in a custom policy replaces the parent policy's selection rather than merging the two lists.

Policies match the `DD_SERVICE` and `DD_ENV` values configured on the Datadog SDK (or `service` and `env` in `data.attributes.meta` for the HTTP API), not a service name set on an individual span.

## Investigate and alert on custom categories

When a custom category matches, AI Guard displays the category on the AI Guard span panel, alongside attack categories and content moderation categories. The span also records a confidence score for every category that AI Guard checked, including scores below the threshold, in `@ai_guard.custom_content.scores`.

Use these span attributes to filter spans on the [Investigate][3] page, build [detection rules][4], or create [Datadog Monitors][5]:

| Attribute | Description | Example |
| --- | --- | --- |
| `@ai_guard.custom_content.categories` | Categories whose score met or exceeded the threshold. | `gambling`, `competitor_data` |
| `@ai_guard.custom_content.blocked_categories` | Categories that caused AI Guard to block the request. Always a subset of `categories`. | `gambling` |
| `@ai_guard.custom_content.undetermined` | Categories that could not be checked. | `competitor_data` |
| `@ai_guard.custom_content.scores` | Confidence score from 0 to 1 (matching the 0 to 100% policy threshold) for each category AI Guard checked, including categories below their threshold. | `gambling: 0.87` |

## Limitations

- **Text only**: Custom categories evaluate text messages and skip images.
- **20 categories per scope**: A policy scope can evaluate at most 20 categories.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /security/ai_guard/content_moderation/
[2]: /security/ai_guard/policies/#policy-scope-and-inheritance
[3]: https://app.datadoghq.com/security/ai-guard/investigate
[4]: /security/ai_guard/signals/#create-detection-rules
[5]: /security/ai_guard/signals/#set-up-datadog-monitors
[6]: /security/ai_guard/policies/#custom-rules
