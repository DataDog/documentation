<!--
Shared by the Metrics API and Logs API pages: the languages whose SDK implements the OpenTelemetry API natively.
Uses the page's prog_lang filter.
-->

<!-- Native implementation (.NET, Node.js, Go, Java) -->
{% if includes($prog_lang, ["dot_net", "node_js", "go", "java"]) %}

El SDK de DDOT proporciona una implementación nativa de la API de OpenTelemetry, por lo que puede escribir código utilizando las interfaces estándar de OTel.

{% alert level="info" %}
No instale el SDK del proyecto original de OpenTelemetry ni ningún paquete de exportador OTLP. El SDK de DDOT proporciona esta funcionalidad. Instalar ambos puede causar conflictos en tiempo de ejecución y duplicar datos.
{% /alert %}
{% /if %}

<!-- Native implementation (Rust) -->
{% if equals($prog_lang, "rust") %}

El SDK de Datadog proporciona una implementación nativa de la API de OpenTelemetry, por lo que puede escribir código utilizando las interfaces estándar de OTel.

{% alert level="info" %}
No instale el SDK del proyecto original de OpenTelemetry ni ningún paquete de exportador OTLP. El SDK de Datadog proporciona esta funcionalidad. Instalar ambos puede causar conflictos en tiempo de ejecución y duplicar datos.
{% /alert %}
{% /if %}
