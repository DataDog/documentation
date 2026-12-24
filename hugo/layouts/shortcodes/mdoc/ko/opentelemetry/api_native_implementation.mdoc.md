<!--
Shared by the Metrics API and Logs API pages: the languages whose SDK implements the OpenTelemetry API natively.
Uses the page's prog_lang filter.
-->

<!-- Native implementation (.NET, Node.js, Go, Java) -->
{% if includes($prog_lang, ["dot_net", "node_js", "go", "java"]) %}

DDOT SDK는 OpenTelemetry API의 네이티브 구현을 제공하므로 표준 OTel 인터페이스에 맞춰 코드를 작성할 수 있습니다.

{% alert level="info" %}
업스트림 OpenTelemetry SDK나 OTLP 익스포터 패키지를 설치하지 마세요. DDOT SDK가 이 기능을 제공합니다. 둘 다 설치하면 런타임 충돌 및 데이터 중복이 발생할 수 있습니다.
{% /alert %}
{% /if %}

<!-- Native implementation (Rust) -->
{% if equals($prog_lang, "rust") %}

Datadog SDK는 OpenTelemetry API의 네이티브 구현을 제공하므로 표준 OTel 인터페이스에 맞춰 코드를 작성할 수 있습니다.

{% alert level="info" %}
업스트림 OpenTelemetry SDK나 OTLP 익스포터 패키지를 설치하지 마세요. Datadog SDK가 이 기능을 제공합니다. 둘 다 설치하면 런타임 충돌 및 데이터 중복이 발생할 수 있습니다.
{% /alert %}
{% /if %}
