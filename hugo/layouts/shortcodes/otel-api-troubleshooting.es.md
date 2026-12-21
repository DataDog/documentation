{{ $signal := .Get "signal" }}
{{ if eq $signal "metrics" }}
- Asegúrese de que `DD_METRICS_OTEL_ENABLED` esté configurado en `true`.
{{ else }}
- Asegúrese de que `DD_LOGS_OTEL_ENABLED` esté configurado en `true`.
{{ end }}
- Verifique que su destino OTLP esté configurado correctamente para recibir {{ $signal }}.
- Si envía datos al Datadog Agent, asegúrese de que la ingesta OTLP esté habilitada. Consulte [Cómo habilitar la ingesta OTLP en el Datadog Agent][200] para obtener más información.

{{- .Inner -}}