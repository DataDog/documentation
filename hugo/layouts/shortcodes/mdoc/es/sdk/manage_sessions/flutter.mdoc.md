## Configure la tasa de muestreo de la sesión {% #configure-the-session-sample-rate %}

Utilice el parámetro `sessionSamplingRate` de `DatadogRumConfiguration` para establecer el porcentaje de sesiones que el SDK envía a Datadog, entre `0.0` y `100.0`. El valor predeterminado es `100.0` (todas las sesiones):

```dart
final configuration = DatadogConfiguration(
    // other configuration...
    rumConfiguration: DatadogRumConfiguration(
        applicationId: '<YOUR_APPLICATION_ID>',
        sessionSamplingRate: 100.0,
    ),
);
```

Puede ajustar la tasa de muestreo de la sesión, pero Datadog recomienda utilizar [filtros de retención][1] para controlar el volumen retenido. Para obtener la referencia completa de los parámetros, consulte [Parámetros de inicialización][2].

## Recupere el ID de sesión {% #retrieve-the-session-id %}

Recuperar el ID de sesión de RUM puede ayudar a solucionar problemas. Por ejemplo, puede adjuntar el ID de sesión a solicitudes de soporte, correos electrónicos o informes de errores para que su equipo de soporte pueda encontrar más adelante la sesión del usuario en Datadog.

Puede acceder al ID de sesión de RUM en tiempo de ejecución sin esperar al evento `sessionStarted`:

```dart
final sessionId = await DatadogSdk.instance.rum?.getCurrentSessionId();
```

[1]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[2]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=flutter#initialization-parameters
