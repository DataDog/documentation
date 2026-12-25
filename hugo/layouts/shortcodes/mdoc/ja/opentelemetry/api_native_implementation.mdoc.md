<!--
Shared by the Metrics API and Logs API pages: the languages whose SDK implements the OpenTelemetry API natively.
Uses the page's prog_lang filter.
-->

<!-- Native implementation (.NET, Node.js, Go, Java) -->
{% if includes($prog_lang, ["dot_net", "node_js", "go", "java"]) %}

DDOT SDK は OpenTelemetry API のネイティブ実装を提供しているため、標準の OTel インターフェースを使用してコードを記述できます。

{% alert level="info" %}
アップストリームの OpenTelemetry SDK や OTLP エクスポーターパッケージはインストールしないでください。DDOT SDK がこの機能を提供します。両方をインストールすると、実行時の競合やデータの重複が発生する可能性があります。
{% /alert %}
{% /if %}

<!-- Native implementation (Rust) -->
{% if equals($prog_lang, "rust") %}

Datadog SDK は OpenTelemetry API のネイティブ実装を提供しているため、標準の OTel インターフェースを使用してコードを記述できます。

{% alert level="info" %}
アップストリームの OpenTelemetry SDK や OTLP エクスポーターパッケージはインストールしないでください。Datadog SDK がこの機能を提供します。両方をインストールすると、実行時の競合やデータの重複が発生する可能性があります。
{% /alert %}
{% /if %}
