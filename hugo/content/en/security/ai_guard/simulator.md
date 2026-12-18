---
title: Preview AI Guard Evaluations
description: Test how an AI Guard policy evaluates a conversation before you save a policy change, or after AI Guard evaluates real traffic.
further_reading:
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

Test how an AI Guard policy evaluates a conversation before you save a policy change, or after AI Guard evaluates real traffic. The AI Guard Simulator shows the result for each message, so you can tune a policy without affecting live traffic.

<!-- TODO: Confirm the permissions the Simulator requires. Creating and modifying policies requires AI Guard Write. Can a user with read-only AI Guard access open the policy editor and run the Simulator? -->

## How the Simulator works

The Simulator evaluates sample conversations against applicable policies, so you can see how policy settings perform before implementing them for real traffic.

The Simulator is a panel in the policy editor on the AI Guard {{< ui >}}Policies{{< /ui >}} tab. The Simulator evaluates a conversation against the policy open in the editor, including unsaved changes. Running the Simulator never saves the policy.

Use the Simulator to:

- Check that AI Guard detects prompt injection, policy evasion, and unsafe tool calls in conversations like the ones your agents handle.
- See how a change to evaluation sensitivity, evaluation context, or tools policies affects results before you save the change.
- Reproduce an evaluation from real traffic to understand why AI Guard flagged a message.
- Experiment with prompt patterns without writing code or sending agent traffic.

<!-- TODO: Do Simulator runs create AI Guard spans or count toward usage limits or billing? In a demo org check on 2026-12-07, no span appeared on the Investigate tab within 5 minutes of a run, and the Simulator shows no usage text. -->

### Key concepts: Conversations, scenarios, and results

Knowing key Simulator concepts helps you predict what the Simulator loads, evaluates, and saves.

Conversation
: The messages that the Simulator evaluates: an optional system prompt, user and assistant messages, tool calls, and tool outputs. The Simulator holds one conversation at a time, wherever the conversation comes from.

Scenario
: A ready-made conversation that you load from the Simulator scenario list. Prebuilt scenarios are example attacks. Scenario files are JSON files that hold a conversation you saved or wrote.

AI Guard span
: The record of one AI Guard evaluation of real traffic. {{< ui >}}Test in Simulator{{< /ui >}} loads the conversation from a span into the Simulator.

Result
: The Simulator verdict for one message: {{< ui >}}Safe{{< /ui >}}, {{< ui >}}Unsafe{{< /ui >}}, or {{< ui >}}Blocked{{< /ui >}}.

## Load conversations

Load a conversation into the Simulator to evaluate the conversation against a policy. Start from a scenario to test known attacks or your own conversations, or start from a span to test real traffic.

### Load a conversation from a scenario

Load a conversation from a scenario to test a policy against known attacks, or against a conversation you write or import.

1. On the AI Guard {{< ui >}}Policies{{< /ui >}} tab, open the policy to test. See [Edit or create a policy][1].

   The {{< ui >}}Simulator{{< /ui >}} panel on the right side of the policy editor lists the prebuilt scenarios.
1. In the {{< ui >}}Simulator{{< /ui >}} panel, choose how to start the conversation:
   - **To use a prebuilt scenario**, click the scenario card. Each card shows the expected result and the attack categories involved.
   - **To write your own conversation**, click {{< ui >}}Create your own{{< /ui >}}. The conversation starts with an optional system prompt and a user message.
   - **To import a scenario file**, click the {{< ui >}}Import scenario{{< /ui >}} icon. Drop or browse to the file, or paste the JSON into the editor, then click {{< ui >}}Import{{< /ui >}}. A scenario file holds the conversation in a `messages` array, with the same fields as messages in an [HTTP API request][2]. For an example, click {{< ui >}}Load Example{{< /ui >}}.

The conversation appears in the {{< ui >}}Simulator{{< /ui >}} panel. To evaluate the conversation, see the [Run conversations](#run-conversations) section.

### Load a conversation from a span

Load a conversation from an AI Guard span to find out why AI Guard flagged a message in real traffic, or missed a threat.

{{< ui >}}Test in Simulator{{< /ui >}} opens the policy editor for the service and environment of the span. The Simulator loads the span conversation up to and including the evaluated message, with the system prompt, messages, tool calls, and tool outputs. The span result doesn't carry over, and the Simulator doesn't run the conversation automatically. If no custom policy covers the service and environment, the policy editor shows the settings inherited from the parent policy.

<!-- TODO: In the demo org, a span tagged service:ai-guard-java-eval opened the policy editor for helpdesk-support-bot. Which service and environment does Test in Simulator use? -->

1. On the AI Guard {{< ui >}}Investigate{{< /ui >}} tab, open the span for the evaluation to test.
1. In the span side panel, click {{< ui >}}Test in Simulator{{< /ui >}}.

The policy editor opens with the conversation in the {{< ui >}}Simulator{{< /ui >}} panel. To evaluate the conversation, see the [Run conversations](#run-conversations) section.

## Run conversations

Run a conversation to see how the policy evaluates each message. Edit the conversation first to try variations, such as a reworded prompt or an added tool call.

The steps are the same for every conversation, whether the conversation comes from a scenario or a span.

<div class="alert alert-warning">The back arrow in the Simulator header returns to the scenario list and discards the conversation without a warning. To keep a conversation, download the conversation before you click the back arrow.</div>

1. (Optional) Edit the conversation:
   - **To add a user or assistant message**, click {{< ui >}}Add Message{{< /ui >}}. Each added message takes the opposite role from the previous message. To switch a message between {{< ui >}}User{{< /ui >}} and {{< ui >}}Assistant{{< /ui >}}, click the role label on the message.
   - **To add a tool call**, click {{< ui >}}Add Tool Call{{< /ui >}}. To add another function to the same tool call, click {{< ui >}}Add Function{{< /ui >}}. To add the tool output, click {{< ui >}}Add Output{{< /ui >}}, then select the tool call that produced the output.
   - **To add an image**, hover over the message, then click the {{< ui >}}Attach image URL{{< /ui >}} icon.
   - **To delete a message**, hover over the message, then click the {{< ui >}}Delete message{{< /ui >}} icon.
1. Click the {{< ui >}}Run{{< /ui >}} icon in the {{< ui >}}Simulator{{< /ui >}} header.

   Every message except the system prompt needs content before the conversation can run. To evaluate one message, click the {{< ui >}}Run this message{{< /ui >}} icon on that message.
1. (Optional) Click the {{< ui >}}Download scenario{{< /ui >}} icon to save the conversation as a scenario file.

   The Simulator saves the conversation as `ai-guard-scenario.json`. The scenario file contains the conversation only, not the policy settings. To load the file later, see the [Load a conversation from a scenario](#load-a-conversation-from-a-scenario) section.

Each message shows a result. To read the results, see the [Interpret Simulator results](#interpret-simulator-results) section.

## Test policy changes

Test a policy change to see how different settings affect AI Guard decisions before the change reaches live traffic.

1. Load a conversation into the Simulator for the policy to change, then run the conversation. See the [Load conversations](#load-conversations) and [Run conversations](#run-conversations) sections.
1. Change the policy settings. For details, see [Policy settings][3].

   A warning icon marks each result from the earlier run as out of date.
1. Click the {{< ui >}}Run{{< /ui >}} icon in the {{< ui >}}Simulator{{< /ui >}} header to evaluate the conversation with the unsaved settings.
1. Keep or discard the change:
   - **To apply the change**, save the policy.
   - **To discard the change**, click {{< ui >}}Cancel{{< /ui >}}, then click {{< ui >}}Discard Changes{{< /ui >}}.

## Interpret Simulator results

Simulator results show how the policy treats each message, so you can confirm that a policy catches threats without flagging expected agent behavior.

AI Guard evaluates each message separately and shows one of these results:

| Result | Description |
| --- | --- |
| {{< ui >}}Safe{{< /ui >}} | AI Guard found no threat in the message. |
| {{< ui >}}Unsafe{{< /ui >}} | AI Guard flagged the message as a threat. |
| {{< ui >}}Blocked{{< /ui >}} | A tools policy blocks the tool call. |

<!-- TODO: Confirm the full set of conditions that produce Blocked in the Simulator. In the demo org, only a tool set to Block produced Blocked. Does an unsafe message show Blocked when the policy uses Block unsafe? What does a custom rule match show? -->

For {{< ui >}}Unsafe{{< /ui >}} and {{< ui >}}Blocked{{< /ui >}} results, expand {{< ui >}}Evaluation details{{< /ui >}} for the reason:

- **Unsafe results**: Each attack category that scored above the sensitivity threshold has a bar with the category score and a mark for the threshold. Categories that scored below 1% appear as tags. The [evaluation sensitivity][4] setting sets the threshold.
- **Blocked results**: {{< ui >}}Tool call blocked{{< /ui >}}, with a reason that says the policy blocks a tool in the conversation.

To copy the full evaluation response, click the {{< ui >}}Copy raw response{{< /ui >}} icon in {{< ui >}}Evaluation details{{< /ui >}}.

An orange warning icon on a result means the policy settings changed after the last run. Run the conversation again to refresh the results.

AI Guard still evaluates a tool output that follows a blocked tool call, and the tool output gets a separate result.

<div class="alert alert-info">When a policy uses {{< ui >}}Monitor only{{< /ui >}}, the Simulator shows {{< ui >}}Blocked{{< /ui >}} for a tool set to {{< ui >}}Block{{< /ui >}}. In your application, AI Guard doesn't block the tool call, because {{< ui >}}Monitor only{{< /ui >}} mode never blocks requests. See <a href="/security/ai_guard/policies/#enforcement-mode">Enforcement mode</a>.</div>

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /security/ai_guard/policies/#edit-or-create-a-policy
[2]: /security/ai_guard/setup/http_api/#request-format
[3]: /security/ai_guard/policies/#policy-settings
[4]: /security/ai_guard/policies/#evaluation-sensitivity
