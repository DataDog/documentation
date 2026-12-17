## Habilitar el seguimiento de eventos en segundo plano {% #enable-background-event-tracking %}

Puede realizar un seguimiento de eventos como cierres inesperados y solicitudes de red cuando su aplicación está en segundo plano (por ejemplo, cuando no hay ninguna vista activa disponible).

Agregue el siguiente fragmento a su configuración de RUM:

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // …
  .trackBackgroundEvents(true)
  .build()
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
  // …
  .trackBackgroundEvents(true)
  .build();
```

{% /tab %}
{% /tabs %}

De forma predeterminada, los eventos en segundo plano no se rastrean.

{% alert level="info" %}
El seguimiento de eventos en segundo plano puede generar sesiones adicionales, lo que puede afectar la facturación. Si tiene preguntas, [comuníquese con el soporte de Datadog](https://docs.datadoghq.com/es/help/).
{% /alert %}
