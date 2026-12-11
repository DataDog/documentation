<!--
Shared by the Metrics API and Logs API pages: the languages whose SDK implements the OpenTelemetry API natively.
Uses the page's prog_lang filter.
-->

<!-- Native implementation (.NET, Node.js, Go, Java) -->
{% if includes($prog_lang, ["dot_net", "node_js", "go", "java"]) %}

The DDOT SDK provides a native implementation of the OpenTelemetry API, so you can write code against the standard OTel interfaces.

{% alert level="info" %}
Don't install the upstream OpenTelemetry SDK or any OTLP exporter packages. The DDOT SDK provides this functionality. Installing both can cause runtime conflicts and duplicate data.
{% /alert %}
{% /if %}

<!-- Native implementation (Rust) -->
{% if equals($prog_lang, "rust") %}

The Datadog SDK provides a native implementation of the OpenTelemetry API, so you can write code against the standard OTel interfaces.

{% alert level="info" %}
Don't install the upstream OpenTelemetry SDK or any OTLP exporter packages. The Datadog SDK provides this functionality. Installing both can cause runtime conflicts and duplicate data.
{% /alert %}
{% /if %}
