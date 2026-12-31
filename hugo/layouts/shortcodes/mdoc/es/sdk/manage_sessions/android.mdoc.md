## Configure la tasa de muestreo de la sesión {% #configure-the-session-sample-rate %}

Utilice `setSessionSampleRate(<sampleRate>)` en su configuración de RUM para establecer la tasa de muestreo de las sesiones de RUM. La tasa de muestreo es un porcentaje entre 0 y 100: `0` significa que no se envían eventos de RUM y `100` (el valor predeterminado) significa que se conservan todas las sesiones.

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .setSessionSampleRate(100.0f)
    .build()
Rum.enable(rumConfig)
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
    .setSessionSampleRate(100.0f)
    .build();
Rum.enable(rumConfig);
```

{% /tab %}
{% /tabs %}

Puede ajustar la tasa de muestreo de la sesión, pero Datadog recomienda utilizar [filtros de retención][1] para controlar el volumen retenido. Para obtener la referencia completa de los parámetros, consulte [Parámetros de inicialización][2].

## Recupere el ID de sesión {% #retrieve-the-session-id %}

Recuperar el ID de sesión de RUM puede ser útil para la resolución de problemas. Por ejemplo, puede adjuntar el ID de sesión a solicitudes de soporte, correos electrónicos o informes de errores para que su equipo de soporte pueda encontrar posteriormente la sesión de usuario en Datadog.

Puede acceder al ID de sesión de RUM en tiempo de ejecución sin esperar al evento `sessionStarted`:

```kotlin
GlobalRumMonitor.get().getCurrentSessionId { sessionId ->
  currentSessionId = sessionId
}
```

[1]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[2]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
