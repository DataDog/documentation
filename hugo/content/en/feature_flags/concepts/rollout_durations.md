---
title: Rollout Step Durations
description: Configure a shared wait or different wait durations between progressive rollout steps.
further_reading:
- link: "/feature_flags/use_cases/progressive_rollouts"
  tag: "Documentation"
  text: "Progressive Rollouts and Canaries"
- link: "/feature_flags/concepts/scheduled_rollouts"
  tag: "Documentation"
  text: "Scheduled Rollouts"
- link: "/feature_flags/concepts/traffic_splitting"
  tag: "Documentation"
  text: "Traffic Splitting and Randomization"
---

## Overview

Rollout step durations control how long a progressive rollout stays at each exposure percentage before advancing to the next step.

You can apply the same duration to every step or configure a different duration for each step. For example, hold a rollout at 5% exposure for 30 minutes, then at 25% for 4 hours, before increasing exposure to 100%.

## Configure rollout steps

1. Open the feature flag and choose the environment to configure.
2. Create a targeting rule with **Add Targeting Rule**, or open an existing rule.
3. Click **Add Rollout Steps** to choose a rollout configuration. For an existing progressive rollout, click **Edit rollout steps**.
4. Adjust the exposure percentages and add or remove steps as needed.
5. Configure the wait durations using one of the following options.

### Use the same duration for all steps

1. Select **Use this duration for all steps** beneath the first step.
2. Enter a positive wait duration and select **minutes**, **hours**, or **days**.
3. Click **Save**.

{{< img src="feature_flags/concepts/rollout-step-durations-uniform.png" alt="Rollout editor with the shared-duration checkbox selected, 1 day between steps, and a total duration of 2 days." style="width:100%;" >}}

The first step's duration applies to every step that has a subsequent step. Changing that duration updates all of those waits.

For a new progressive rollout, the default wait is 1 day.

**Note**: Selecting **Use this duration for all steps** on a rollout with different waits replaces the other waits with the first step's duration.

### Set custom durations between steps

1. Clear **Use this duration for all steps**.
2. Enter a positive wait duration and choose a unit beneath each step except the final step.
3. Review **Total duration** and click **Save**.

{{< img src="feature_flags/concepts/rollout-step-durations-custom.png" alt="Rollout editor with separate waits of 30 minutes and 4 hours, and a total duration of 4 hours 30 minutes." style="width:100%;" >}}

Each wait can use a different value and unit. Editing one wait does not change the others.

## Example: gradually increase exposure

Configure a three-step rollout with these settings:

- **Step 1: 5% exposure**: Wait 30 minutes before advancing.
- **Step 2: 25% exposure**: Wait 4 hours before advancing.
- **Step 3: 100% exposure**: The rollout reaches its final exposure percentage.

After starting, the rollout stays at 5% for 30 minutes, increases to 25% for 4 hours, and then reaches 100%. Its total configured duration is **4 hours and 30 minutes**.

## Review the rollout schedule

The rollout graph displays the configured wait between consecutive steps. **Total duration** adds those waits to show the time needed to reach the final step.

If you schedule a future start, the time before that start is separate from the total rollout duration.

Saving the configuration does not start a manually started rollout. For instructions on starting, pausing, and stopping a rollout, see [Progressive Rollouts and Canaries][1].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /feature_flags/use_cases/progressive_rollouts/#start-and-control-the-rollout
