## Configure la tasa de muestreo de la sesión {% #configure-the-session-sample-rate %}

Utilice el parámetro `sessionSampleRate` en `RUM.Configuration` para controlar el porcentaje de sesiones de RUM enviadas a Datadog. El valor debe estar entre `0.0` y `100.0`. Un valor de `0.0` significa que no se envían sesiones, mientras que `100.0` (el valor predeterminado) significa que se envían todas las sesiones. Para obtener la referencia completa de los parámetros, consulte [Parámetros de inicialización][1].

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogRUM

RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    sessionSampleRate: 100
  )
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogRUM;

DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<rum application id>"];
configuration.sessionSampleRate = 100;

[DDRUM enableWith:configuration];
```

{% /tab %}
{% /tabs %}

Puede ajustar la tasa de muestreo de la sesión, pero Datadog recomienda usar [filtros de retención][2] para controlar el volumen retenido.

## Recupere el ID de sesión {% #retrieve-the-session-id %}

Recuperar el ID de sesión de RUM puede ser útil para solucionar problemas. Por ejemplo, puede adjuntar el ID de sesión a solicitudes de soporte, correos electrónicos o informes de errores para que su equipo de soporte pueda encontrar posteriormente la sesión de usuario en Datadog.

Puede acceder al ID de sesión de RUM en tiempo de ejecución sin esperar al callback `RUM.Configuration.onSessionStart`:

```swift
RUMMonitor.shared().currentSessionID(completion: { sessionId in
  currentSessionId = sessionId
})
```

[1]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=ios#initialization-parameters
[2]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
