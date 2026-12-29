---
title: Feature Flags
description: Learn about feature flags in Datadog.
further_reading:
- link: "https://www.datadoghq.com/blog/experiments"
  tag: "Blog"
  text: "Measure the business impact of every product change with Datadog Experiments"
- link: "https://www.datadoghq.com/blog/guardrail-metrics"
  tag: "Blog"
  text: "Make use of guardrail metrics and stop babysitting your releases"
- link: "/getting_started/feature_flags/"
  tag: "Documentation"
  text: "Getting started with Feature Flags"
- link: "/feature_flags/use_cases/"
  tag: "Documentation"
  text: "Feature Flags Use Cases"
- link: "/feature_flags/concepts/"
  tag: "Documentation"
  text: "Learn the core concepts of Feature Flags"
- link: "/feature_flags/client/"
  tag: "Documentation"
  text: "Set up Feature Flags for client-side applications"
- link: "/feature_flags/server/"
  tag: "Documentation"
  text: "Set up Feature Flags for server-side applications"
- link: "/feature_flags/implementation_patterns/"
  tag: "Documentation"
  text: "Explore Feature Flags implementation patterns"
- link: "/feature_flags/guide/manage_flags_with_terraform"
  tag: "Guide"
  text: "Manage Feature Flags with Terraform"
- link: "/feature_flags/guide/manage_environments_with_terraform"
  tag: "Guide"
  text: "Manage Feature Flag Environments with Terraform"
- link: "/feature_flags/guide/migrate_from_launchdarkly"
  tag: "Guide"
  text: "Migrate Your Feature Flags from LaunchDarkly"
- link: "/feature_flags/guide/migrate_from_statsig"
  tag: "Guide"
  text: "Migrate Your Feature Flags from Statsig"
- link: "/feature_flags/guide/headless_cms"
  tag: "Guide"
  text: "Integrate Feature Flags with a Headless CMS"
---

## Overview

Datadog Feature Flags is Datadog's flag management product. You create flags in Datadog, deliver flag configuration to Datadog Feature Flags SDKs, and evaluate variants in your application through Datadog or OpenFeature APIs.

Datadog Feature Flags is built on the [OpenFeature standard](https://openfeature.dev/docs/reference/intro/), an open-source, vendor-neutral specification for feature flag APIs. If you're new to OpenFeature concepts like providers, evaluation context, and hooks, see the [OpenFeature concepts documentation](https://openfeature.dev/docs/category/concepts).

Feature flags enable you to toggle features on and off, conduct A/B/n testing, gradually roll out new functionality, and personalize user experiences without the need for extensive code deployments. With feature flags, you can empower your team to make dynamic changes, iterate rapidly, and deliver enhanced user experiences.

If your flags are managed by LaunchDarkly, Split, ConfigCat, or another provider and you only want Datadog to record evaluated variants in RUM, see [RUM Feature Flag Tracking](/real_user_monitoring/enrich_rum_data/track_feature_flags/) instead.

## How Feature Flags SDKs work

Use a client SDK when the flag is evaluated in a browser, mobile app, or game client. Use a server SDK when the flag is evaluated in a backend service. Both SDK types evaluate flags inside your application, so evaluating a flag does not make a network request. Each evaluation uses an [evaluation context](#evaluation-context-and-bucketing), the attributes that describe the user or device the flag is evaluated for. The following table compares how each SDK type receives flag configuration and what it uses when Datadog is unreachable.

| | Client SDKs | Server SDKs |
|---|---|---|
| Runs in | Browsers, mobile apps, and game clients | Backend services |
| Configuration received | Assignments that Datadog precomputes for one evaluation context | Targeting rules for the flags in the environment |
| Evaluates flags by | Reading the stored assignments | Running the targeting rules against the evaluation context passed to each evaluation |
| When the SDK requests configuration | At initialization and each time the evaluation context changes | On a regular polling interval, from Datadog or the Datadog Agent |
| Fallback when Datadog is unreachable | Stored assignments, which some SDKs keep after the application restarts | The last configuration in memory, which is lost when the process restarts |

Browser applications can instead use rules-based evaluation. With rules-based evaluation, the application supplies targeting rules to the browser SDK, which evaluates them locally, as server SDKs do. See [Rules-based evaluation in browsers][1].

Server SDKs can receive configuration directly from Datadog or through the Datadog Agent. See [Server SDK Configuration Sources][2].

### Credentials at a glance

| Credential | Used by | Where it goes | Sensitive? |
| --- | --- | --- | --- |
| Client token | Browser, mobile, and game SDKs | Client application configuration | No — safe to ship in public client code |
| Application ID | Browser and RUM-backed client SDKs | Client application configuration | No — public identifier |
| API key | Server SDKs and the Datadog Agent | Application configuration for agentless delivery; Agent configuration for Remote Configuration | Yes — keep server-side only |

Do not put API keys in browser, mobile, or game applications.

### Evaluation context and bucketing

The evaluation context describes the subject of an evaluation, such as a user or device. Targeting rules match against the context's attributes, which must be flat string, number, or Boolean values. Set the `targetingKey` to a stable identifier, such as a user ID, session ID, or device ID. The `targetingKey` keeps a subject's variant consistent when a flag splits traffic, such as during a gradual percentage rollout.

Percentage rollouts and traffic splits place each subject in a bucket based only on the `targetingKey`. Other attributes determine which targeting rule applies, but they do not change the bucket. A subject keeps the same variant on repeat evaluations as long as the flag configuration does not change.

Client and server SDKs return the same variant for the same `targetingKey` when the same targeting rule applies. A flag evaluated in both a frontend and a backend returns consistent results for a subject.

See [Traffic Splitting and Randomization][3] and [Evaluation Context][4].

### Feature Flags telemetry

Feature Flags telemetry includes exposure events, flag evaluation metrics, and optional RUM correlation depending on the SDK and configuration.

## Set up an SDK

To set up an SDK, see [Client-Side Feature Flags][5] or [Server-Side Feature Flags][6].

## Automate feature flag events

Use [Feature Flags automations][7] to run workflows when flags are created, enabled, disabled, or archived, and when rollouts, approvals, or targeting rules change. For example, send a notification when a rollout pauses or a flag is disabled.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /feature_flags/client/#rules-based-evaluation-in-browsers
[2]: /feature_flags/concepts/configuration_sources/
[3]: /feature_flags/concepts/traffic_splitting/
[4]: /feature_flags/concepts/evaluation_context/
[5]: /feature_flags/client/
[6]: /feature_flags/server/
[7]: /feature_flags/concepts/workflow_automation/
