---
title: OpenTelemetry Traces API
description: "Create spans, add attributes and events, and propagate the context with the OpenTelemetry Traces API, with DDOT SDKs."
aliases:
  - /opentelemetry/instrument/api_support/dotnet/traces
  - /opentelemetry/instrument/api_support/go/traces
  - /opentelemetry/instrument/api_support/java/traces
  - /opentelemetry/instrument/api_support/nodejs/traces
  - /opentelemetry/instrument/api_support/php/traces
  - /opentelemetry/instrument/api_support/python/traces
  - /opentelemetry/instrument/api_support/ruby/traces
  - /opentelemetry/instrument/api_support/rust/traces
  - /opentelemetry/instrument/api_support/dotnet/
  - /opentelemetry/instrument/api_support/go
  - /opentelemetry/instrument/api_support/java
  - /opentelemetry/instrument/api_support/nodejs/
  - /opentelemetry/instrument/api_support/php
  - /opentelemetry/instrument/api_support/python/
  - /opentelemetry/instrument/api_support/ruby/
  - /opentelemetry/instrument/api_support/rust
content_filters:
  - trait_id: prog_lang
    option_group_id: otel_api_support_language_options
    label: "Language"
further_reading:
    - link: '/opentelemetry/instrument/code_based_instrumentation/'
      text: 'Code-based instrumentation with the OpenTelemetry API'
      tag: 'Documentation'
    - link: '/opentelemetry/instrument/manually_managed_sdks/'
      text: 'Set up a DDOT SDK'
      tag: 'Documentation'
---

Select your language in the **Language** filter. The Datadog SDKs for Ruby, PHP, and Rust also support this API, but they aren't DDOT SDKs.

For the other signals, see the [Metrics API](/opentelemetry/instrument/code_based_instrumentation/metrics/) and [Logs API](/opentelemetry/instrument/code_based_instrumentation/logs/).

## Overview

Use the OpenTelemetry Traces API with DDOT SDKs to create custom spans, add attributes, record events, and more. The spans follow the OpenTelemetry Semantic Conventions, and the DDOT SDK exports them over OTLP with its other spans.

{% if equals($prog_lang, "java") %}
{% partial file="opentelemetry/traces/java.mdoc.md" /%}
{% /if %}

{% if equals($prog_lang, "python") %}
{% partial file="opentelemetry/traces/python.mdoc.md" /%}
{% /if %}

{% if equals($prog_lang, "node_js") %}
{% partial file="opentelemetry/traces/nodejs.mdoc.md" /%}
{% /if %}

{% if equals($prog_lang, "go") %}
{% partial file="opentelemetry/traces/go.mdoc.md" /%}
{% /if %}

{% if equals($prog_lang, "ruby") %}
{% partial file="opentelemetry/traces/ruby.mdoc.md" /%}
{% /if %}

{% if equals($prog_lang, "dot_net") %}
{% partial file="opentelemetry/traces/dotnet.mdoc.md" /%}
{% /if %}

{% if equals($prog_lang, "php") %}
{% partial file="opentelemetry/traces/php.mdoc.md" /%}
{% /if %}

{% if equals($prog_lang, "rust") %}
{% partial file="opentelemetry/traces/rust.mdoc.md" /%}
{% /if %}

[100]: /tracing/setup/java/
[101]: /tracing/trace_collection/automatic_instrumentation/dd_libraries/java/?tab=wget#compatibility
[102]: /tracing/glossary/#trace
[103]: https://opentelemetry.io/docs/specs/otel/trace/api/#add-events
[104]: https://opentelemetry.io/docs/specs/otel/trace/api/#record-exception
[105]: /tracing/trace_collection/trace_context_propagation/
[106]: /tracing/security
[107]: /tracing/guide/ignoring_apm_resources/
[110]: /tracing/setup/python/
[120]: /tracing/trace_collection/compatibility/nodejs/#supported-integrations
[121]: https://opentelemetry.io/docs/instrumentation/js/automatic/
[130]: https://opentelemetry.io/docs/instrumentation/go/manual/
[140]: https://opentelemetry.io/docs/instrumentation/ruby/manual/
[141]: /tracing/trace_collection/dd_libraries/ruby#integration-instrumentation
[142]: https://opentelemetry.io/docs/languages/ruby/libraries/
[150]: https://opentelemetry.io/docs/instrumentation/net/manual/
[151]: /tracing/trace_collection/dd_libraries/dotnet-framework/#installation-and-getting-started
[152]: /tracing/trace_collection/dd_libraries/dotnet-core/#installation-and-getting-started
[153]: /tracing/trace_collection/single-step-apm/
[154]: https://opentelemetry.io/docs/instrumentation/net/libraries/
[160]: https://opentelemetry.io/docs/languages/php/instrumentation/#instrumentation-setup
[161]: https://opentelemetry.io/docs/instrumentation/php/manual/
[162]: /tracing/trace_collection/dd_libraries/php#getting-started
[170]: https://crates.io/crates/datadog-opentelemetry
[171]: /tracing/trace_collection/library_config/rust
[172]: /tracing/trace_collection/trace_context_propagation/?tab=rust
