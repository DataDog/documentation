---
title: Experiment Holdouts
description: Measure the combined effect of released changes with holdouts.
---

## Overview

Holdouts measure the combined effect of changes released from a set of experiments.

A holdout is a controlled experiment. Its treatment combines shipped changes from the experiments included in the holdout. Its control keeps the original experiences. This comparison captures **interaction effects**, where one change affects the impact of another. It also avoids exaggeration bias due to the [winner's curse][8].

Subjects are assigned at random to two groups:

- **Control group** (`status_quo`): Keeps each experiment's control experience, the version used for comparison.
- **Shipped-changes group** (`all_shipped`): Receives each experiment's selected change after its rollout completes.

For each experiment included in the holdout, the control and shipped-changes groups receive control until that experiment's rollout completes. This keeps rejected variants out of the comparison. The result measures the combined impact of changes that remain in the product and continue to affect existing and future users.

The following sections describe holdouts with Datadog Feature Flags.

## Holdout types

| Type | Experiments included |
| --- | --- |
| Global | Automatically includes eligible experiments with the same subject type. They must start during the inclusion period and after the holdout is created. |
| Selective | Includes experiments that you choose and add before they start. |

For the same subject type, global holdouts cannot overlap from inclusion start to analysis end. An experiment can belong to multiple selective holdouts.

Global and selective holdouts can run at the same time. Each holdout has its own randomized comparison.

### Multiple selective holdouts

Attach multiple selective holdouts to an experiment to measure changes at different levels of an organization. A holdout's **scope** is the set of experiments it includes.

For example, the same experiment can contribute to three separate impact measurements:

- **Organization**: A global holdout measures the combined impact of all eligible released changes across the organization.
- **Department**: A selective holdout includes experiments from one department.
- **Team**: Another selective holdout includes experiments from a team within that department.

On the experiment's setup page, add the department and team selective holdouts. The organization's global holdout applies automatically when the experiment is eligible.

## Holdout phases

The shipped-changes group receives each change after its rollout completes. The combined treatment can change throughout the inclusion phase. The analysis phase measures the combination shipped by the inclusion end date.

Measuring the entire period as one result would mix time spent with some changes and time spent with the full combination. Holdouts separate these periods so you can monitor early results, then measure the complete treatment.

For example, a team includes 10 experiments in a holdout from July through September. Five experiments produce changes that ship. The first ships on July 15, and the last ships on September 30.

The team sets an analysis phase from October 1 through October 15 to measure the combined effect of all five changes. Preliminary results let the team monitor performance during inclusion without waiting until October.

### Experiment inclusion phase

The **inclusion period** sets the deadline for experiment rollouts.

During the experiment inclusion phase, experiments included in the holdout run, winners are selected, and changes are rolled out. These experiments must complete their rollouts by the end of this phase. Experiments that miss this deadline can continue running, but a later rollout is not added to this holdout's primary analysis.

The inclusion dates also determine which experiments can join a global holdout. Eligible experiments must start during this period and after the holdout is created.

A preliminary analysis runs during the inclusion phase. It gives an early directional read of performance and helps identify data problems before the primary analysis starts. Its results include data from a period when the holdout treatment is still changing and not all changes have shipped. They do not measure the full combined treatment.

### Analysis phase

The analysis phase starts when or after the inclusion phase ends. Subjects remain in their holdout groups during any interval between the two phases. During the analysis phase, all changes shipped by the inclusion end date are available to the shipped-changes group. The control group continues to receive the original experiences. Each subject still sees only the components they use and whose targeting rules they meet.

The primary analysis uses metric data from the analysis phase to measure the combined effect of the shipped changes.

After a holdout's analysis ends, traffic previously assigned to that holdout follows the experiment's evaluation rules. For example, if the experiment rolled out variant B to 100% of users, the traffic previously assigned to the holdout receives variant B. Concluding the holdout does not move traffic previously assigned to the holdout into active holdouts later in the experiment's evaluation order.

## Subject assignment

Eligible subjects meet the experiment's targeting rules and fall within its current traffic exposure.

The **holdout traffic exposure** is the percentage of eligible subjects reserved for a holdout. Datadog divides this share equally.

For example, a 10% holdout assigns about 5% of eligible subjects to each group. The remaining 90% follows the experiment's evaluation rules. Holdout subjects are excluded from the individual experiment's comparison.

A smaller holdout traffic exposure leaves more subjects available for individual experiments and fewer subjects in each holdout group. Choose the traffic exposure and analysis duration together so the holdout has enough subjects and time to measure the selected metrics.

A subject keeps the same holdout group across experiments included in that holdout.

Selecting a winner alone does not change the experience. The rollout must complete first. If control wins, both groups keep control.

### Holdout evaluation order

For each experiment with a holdout, Datadog evaluates holdouts in this order:

1. The eligible global holdout, if present
1. Selective holdouts, in their saved order
1. The experiment allocation, for subjects not assigned to a holdout

The selective holdout order is saved separately for each experiment.

<div class="alert alert-warning">For nested scopes, order selective holdouts from broadest to narrowest. For example: <strong>Organization (global) → Department (selective) → Team (selective) → Experiment</strong>. Use the same order on every experiment that includes these holdouts.</div>

Assignment to a holdout stops later holdout checks and the experiment allocation for that evaluation. This applies to the control group and the shipped-changes group. It does not exclude the subject from unrelated experiments.

Each holdout's traffic exposure applies to the eligible traffic that reaches that step. For example, suppose an experiment belongs to a 1% global holdout and two 1% selective holdouts. The expected shares of the original eligible traffic are:

| Step | Expected share of original eligible traffic |
| --- | ---: |
| Global holdout | 1% |
| First selective holdout | 0.99% |
| Second selective holdout | 0.9801% |
| Remaining traffic | 97.0299% |

Actual counts vary with random assignment. Each holdout share includes both holdout groups. The experiment's variant split applies to the remaining eligible traffic.

<a id="holdout-requirements"></a>
<a id="experiment-requirements"></a>

## Requirements for Datadog Feature Flags

For holdouts that use Datadog Feature Flags, included experiments must:

- Use Datadog Feature Flags to assign subjects at random.
- Use the same subject type as the holdout.
- Use a consistent subject ID across experiments included in the holdout. See [Subject Types][1].
- Be A/B experiments.

Attach selective holdouts while experiments are drafts. The holdout must be waiting to start or within its inclusion period.

## Set up a holdout

Create the holdout before starting the experiments:

1. Navigate to {{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Holdouts{{< /ui >}} in Product Analytics and click {{< ui >}}Create Holdout{{< /ui >}}.
1. Enter a {{< ui >}}Holdout name{{< /ui >}}. If {{< ui >}}Managed by{{< /ui >}} is shown, select {{< ui >}}Datadog (Managed){{< /ui >}}.
1. Under {{< ui >}}Type{{< /ui >}}, select {{< ui >}}Global{{< /ui >}} or {{< ui >}}Selective{{< /ui >}}. If {{< ui >}}Exposure source{{< /ui >}} is shown, select {{< ui >}}Datadog{{< /ui >}}.
1. Set the start and end dates for the {{< ui >}}Experiment inclusion phase{{< /ui >}}. Allow time for the experiments included in the holdout to run and complete their rollouts within this period.
1. Review the start and end dates for {{< ui >}}Analysis phase{{< /ui >}} and adjust them as needed. Analysis starts at or after inclusion ends.
1. Set {{< ui >}}Holdout traffic exposure{{< /ui >}}. This share includes both holdout groups.
1. Select the {{< ui >}}Subject type{{< /ui >}} used by the experiments, a {{< ui >}}Primary metric{{< /ui >}}, and optional {{< ui >}}Secondary metrics{{< /ui >}}. Review the [analysis method][2] under {{< ui >}}Analysis settings{{< /ui >}}.
1. Click {{< ui >}}Create Holdout{{< /ui >}}, review the settings, and click {{< ui >}}Confirm and Create Holdout{{< /ui >}}.
1. For a selective holdout, attach it to draft experiments and set its order. See [Attach and order selective holdouts](#attach-and-order-selective-holdouts).

<a id="set-selective-holdout-order"></a>

### Attach and order selective holdouts

Before starting the experiment:

1. Open the draft experiment's setup page and locate {{< ui >}}Holdout{{< /ui >}} in the {{< ui >}}Randomization{{< /ui >}} section.
1. Use {{< ui >}}Add Selective Holdout{{< /ui >}} to select the holdouts for the experiment.
1. Drag the selective holdouts to set their [evaluation order](#holdout-evaluation-order). Changes save automatically.
1. Review the order and the share of remaining traffic for each holdout.

Holdout settings follow these rules:

- An eligible global holdout stays first. You cannot remove or reorder it from experiment setup.
- Add, remove, and reorder selective holdouts while the experiment is a draft. Make these changes before requesting approval to start it.

### Run the experiments

1. Check whether the experiment belongs to a holdout before [starting it][4]. Start experiments for a global holdout during its inclusion period.
1. Review each experiment's results and select a winner.
1. Complete the winner's rollout.
1. Keep the flags and exposure logging active through the analysis end. The control group must keep receiving the original experiences.

## Exposure criteria

An **exposure record** identifies the experience served to a subject.

For the primary analysis, an exposure qualifies when treatment and control can first give a subject different experiences. Counting subjects before that point includes people whose outcomes the change could not yet affect. This can dilute the measured effect and make a difference harder to detect.

An exposure qualifies for the primary analysis when its associated experiment has concluded and shipped a non-control variant. A subject's first interaction with the affected component then qualifies as a holdout exposure. Datadog records this exposure for both groups. The shipped-changes group receives the change, while the control group receives control.

For example, a holdout includes an experiment that changes checkout. A subject can open checkout while the experiment is still running. Both holdout groups receive the old checkout, so that exposure does not qualify for the primary analysis. After the new checkout rolls out, the subject's next checkout exposure qualifies. The holdout groups can receive different experiences.

### Preliminary and primary exposure records

Datadog still logs holdout exposures for running experiments. These records help confirm that data is flowing and support early checks for assignment or logging problems.

The exposure property `holdout.should_include_in_holdout_analysis` is set for each exposure based on the associated experiment's state at that time:

- **`true`**: The associated experiment had concluded and shipped a non-control variant. This value applies to both groups, including subjects who remain on control.
- **`false`**: The associated experiment did not meet these conditions when the exposure occurred. Both groups received its control experience.

The preliminary analysis uses all holdout exposures during inclusion, including those marked `false`.

The primary analysis uses only exposures with `should_include_in_holdout_analysis = true`. It selects each subject's first qualifying exposure and excludes earlier records where both groups received control. This focuses the comparison on subjects whose experiences could differ and improves the ability to detect an effect.

The exposure and metric periods are different. A qualifying exposure can occur during inclusion or analysis. The primary analysis measures **metric data only from the analysis phase**. A subject first exposed to a shipped change in September can therefore contribute metric data to an October analysis.

### Variance reduction

The primary analysis uses [CUPED][7] when it is enabled in the analysis settings. The preliminary analysis does not use CUPED.

## Interpret results

Use the primary analysis to assess the combined changes during the analysis phase. See [Holdout phases](#holdout-phases) for the distinction between preliminary and primary results.

Under {{< ui >}}Combined effect of all shipped changes{{< /ui >}}, compare the shipped-changes group with the control group. Interpret the results as you would an experiment result. See [Reading Experiment Results][5] for lift and confidence intervals, and [Experiment Diagnostics][6] for data checks.

Primary results become available after the analysis phase starts and an analysis run processes metric data from that phase.

## Analyze holdouts with your own exposure data

Use an [Exposure SQL Model][3] to analyze holdouts when you manage experiment randomization outside Datadog Feature Flags. This also applies when you use Datadog Feature Flags with your own warehouse logging. The holdout phases and interpretation of results are the same. The model supplies the exposure records for analysis.

If {{< ui >}}Ignore Datadog-hosted exposure data{{< /ui >}} is enabled, select {{< ui >}}Your exposure SQL model{{< /ui >}} when creating the holdout.

Configure the [warehouse exposure model](#warehouse-exposure-model), then create the holdout:

1. Navigate to {{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Holdouts{{< /ui >}} and click {{< ui >}}Create Holdout{{< /ui >}}.
1. Enter a {{< ui >}}Holdout name{{< /ui >}} and select how subjects are assigned:
   - For external randomization, select {{< ui >}}Your flagging system (External){{< /ui >}} under {{< ui >}}Managed by{{< /ui >}}. Enter the {{< ui >}}Holdout key{{< /ui >}} used in your exposure records.
   - For Datadog Feature Flags with warehouse logging, select {{< ui >}}Datadog (Managed){{< /ui >}}, then {{< ui >}}Your exposure SQL model{{< /ui >}} under {{< ui >}}Exposure source{{< /ui >}}. Select {{< ui >}}Global{{< /ui >}} or {{< ui >}}Selective{{< /ui >}}.
1. Set the inclusion and analysis dates. For external randomization, enter the {{< ui >}}Share of subjects in the holdout{{< /ui >}} and {{< ui >}}Control group share{{< /ui >}} used by your system. For Datadog Feature Flags, set {{< ui >}}Holdout traffic exposure{{< /ui >}}.
1. Select {{< ui >}}Subject type{{< /ui >}}, then {{< ui >}}Exposure SQL model{{< /ui >}} and the metrics to analyze. Review {{< ui >}}Analysis settings{{< /ui >}}.
1. Click {{< ui >}}Create Holdout{{< /ui >}}, review the settings, and click {{< ui >}}Confirm and Create Holdout{{< /ui >}}.

With external randomization, your system assigns subjects to groups and serves their experiences.

With Datadog Feature Flags, record the holdout fields with each exposure. See [Record Feature Flag Exposures in Your Own Data Store][9]. If you selected {{< ui >}}Selective{{< /ui >}}, follow the steps in [Attach and order selective holdouts](#attach-and-order-selective-holdouts).

### Warehouse exposure model

The model must return records for the control and shipped-changes groups, following the rules in [Exposure criteria](#exposure-criteria). Add the holdout fields to your [Exposure SQL Model][3].

Use a query without the `{{experiment_key}}`, `{{experiment_keys}}`, or `{{allocation_key}}` template variables. Datadog selects holdout exposures with the mapped holdout fields.

For Datadog Feature Flags with warehouse logging, the query can return these columns:

```sql
SELECT
    user_id,
    exposed_at,
    experiment_id,
    variant_id,
    holdout_key,
    holdout_assignment_group,
    should_include_in_holdout_analysis,
    allocation_key
FROM analytics.holdout_exposures
```

Keep the standard exposure mappings and enable {{< ui >}}Add holdouts{{< /ui >}}. Under {{< ui >}}Where are these experiments randomized?{{< /ui >}}, select:

- {{< ui >}}Datadog Feature Flags{{< /ui >}}: Map all four holdout columns in the following table.
- {{< ui >}}Another provider{{< /ui >}}: Map {{< ui >}}Holdout key column{{< /ui >}} and {{< ui >}}Holdout assignment group column{{< /ui >}}. The query must return only [qualifying exposures](#exposure-criteria).

| Field | Example column | Value |
| --- | --- | --- |
| Holdout key column | `holdout_key` | The holdout key recorded in the exposure events. |
| Holdout assignment group column | `holdout_assignment_group` | `status_quo` or `all_shipped`. Convert your system's group names to these values in the query if needed. |
| Include in holdout analysis column | `should_include_in_holdout_analysis` | Required for Datadog Feature Flags. A Boolean value: `true` if the exposure was associated with a concluded experiment that shipped a non-control variant; `false` otherwise. Apply the same rule to both groups. |
| Allocation key column | `allocation_key` | Required for Datadog Feature Flags. The allocation key from the exposure event. |

Datadog uses the holdout key and assignment group to identify the exposure records for each holdout group.

[1]: /experiments/concepts/subject_types/
[2]: /experiments/statistics/analysis_methods/
[3]: /experiments/concepts/exposure_sql/
[4]: /experiments/plan_and_launch_experiments/
[5]: /experiments/reading_results/
[6]: /experiments/diagnostics/
[7]: /experiments/statistics/cuped/
[8]: /experiments/concepts/cumulative_impact/#why-naive-aggregation-overstates-impact
[9]: /feature_flags/guide/record_exposures_in_your_own_data_store/
