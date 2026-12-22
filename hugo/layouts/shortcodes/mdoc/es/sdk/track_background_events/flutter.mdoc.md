{% alert level="info" %}
El seguimiento de eventos en segundo plano puede generar sesiones adicionales, lo que puede afectar la facturación. Si tiene preguntas, [comuníquese con el soporte de Datadog][1].
{% /alert %}

Puede realizar un seguimiento de eventos como bloqueos y solicitudes de red cuando su aplicación está en segundo plano (por ejemplo, cuando no hay ninguna vista activa disponible).

Para realizar un seguimiento de los eventos en segundo plano, establezca `trackBackgroundEvents` en `true` en su `DatadogRumConfiguration`. Esta opción requiere la versión 2.13.0 o posterior del SDK de Flutter.

```dart
final configuration = DatadogConfiguration(
  // ...
  rumConfiguration: DatadogRumConfiguration(
    applicationId: '<APPLICATION_ID>',
    trackBackgroundEvents: true,
  ),
);
```

[1]: /es/help/
