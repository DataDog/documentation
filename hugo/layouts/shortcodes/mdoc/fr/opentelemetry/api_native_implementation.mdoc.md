<!--
Shared by the Metrics API and Logs API pages: the languages whose SDK implements the OpenTelemetry API natively.
Uses the page's prog_lang filter.
-->

<!-- Native implementation (.NET, Node.js, Go, Java) -->
{% if includes($prog_lang, ["dot_net", "node_js", "go", "java"]) %}

Le SDK DDOT fournit une implémentation native de l'API OpenTelemetry, vous permettant ainsi d'écrire du code en utilisant les interfaces OTel standard.

{% alert level="info" %}
N'installez pas le SDK OpenTelemetry amont ni aucun paquet d'exportateur OTLP. Le SDK DDOT fournit cette fonctionnalité. L'installation des deux peut entraîner des conflits d'exécution et des données en double.
{% /alert %}
{% /if %}

<!-- Native implementation (Rust) -->
{% if equals($prog_lang, "rust") %}

Le SDK Datadog fournit une implémentation native de l'API OpenTelemetry, vous permettant ainsi d'écrire du code en utilisant les interfaces OTel standard.

{% alert level="info" %}
N'installez pas le SDK OpenTelemetry amont ni aucun paquet d'exportateur OTLP. Le SDK Datadog fournit cette fonctionnalité. L'installation des deux peut entraîner des conflits d'exécution et des données en double.
{% /alert %}
{% /if %}
