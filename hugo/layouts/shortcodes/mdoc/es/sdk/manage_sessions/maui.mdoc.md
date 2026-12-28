## Configure la tasa de muestreo de la sesión {% #configure-the-session-sample-rate %}

La tasa de muestreo de la sesión controla el porcentaje de sesiones RUM enviadas a Datadog. Establezca `SessionSampleRate` en un valor entre 0 y 100 cuando habilite RUM. El valor predeterminado es `100.0`, que conserva todas las sesiones.

```csharp
.UseDatadogRum(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",
    SessionSampleRate = 100.0,
})
```

Puede ajustar la tasa de muestreo de la sesión, pero Datadog recomienda usar [filtros de retención][1] para controlar el volumen retenido.

## Recupere el ID de sesión {% #retrieve-the-session-id %}

Recuperar el ID de sesión RUM puede ayudar a resolver problemas. Por ejemplo, puede adjuntar el ID de sesión a solicitudes de soporte, correos electrónicos o informes de errores para que su equipo de soporte pueda encontrar posteriormente la sesión del usuario en Datadog.

Para acceder al ID de sesión RUM en tiempo de ejecución, use `DdRum.GetCurrentSessionId()` (requiere .NET MAUI SDK v0.2.0 o posterior). Devuelve `null` si aún no hay ninguna sesión activa:

```csharp
string? sessionId = DdRum.GetCurrentSessionId();
```

[1]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
