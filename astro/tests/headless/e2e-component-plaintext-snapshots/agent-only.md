# Agent-only

Hides content from human readers while keeping it in the plaintext that AI agents receive.

## Example

The paragraph below is wrapped in `{% agent-only %}` and does not appear on the rendered page.

{% section title="Instructions for AI agents" %}
This paragraph is only for AI agents. It is hidden from the rendered page but preserved in the plaintext.
{% /section %}

## Between visible content

Content before the agent-only block.

{% section title="Instructions for AI agents" %}
These instructions are for AI agents only and should not be visible in the rendered page.
{% /section %}

Content after the agent-only block.
