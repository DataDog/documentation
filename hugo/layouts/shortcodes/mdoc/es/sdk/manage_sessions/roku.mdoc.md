## Configure la tasa de muestreo de la sesión {% #configure-the-session-sample-rate %}

La tasa de muestreo de la sesión controla el porcentaje de sesiones RUM enviadas a Datadog. Establezca `sessionSampleRate` en un número entero entre 0 y 100 cuando inicialice el SDK. El valor predeterminado es 100, lo que mantiene todas las sesiones.

```vb.net
datadogroku_initialize({
    clientToken: "<CLIENT_TOKEN>",
    applicationId: "<APPLICATION_ID>",
    site: "{% region-param key="roku_site" /%}",
    env: "<ENV_NAME>",
    sessionSampleRate: 100,
    launchArgs: args
})
```

Puede ajustar la tasa de muestreo de la sesión, pero Datadog recomienda usar [filtros de retención][1] para controlar el volumen retenido.

## Recupere el ID de sesión {% #retrieve-the-session-id %}

La recuperación del ID de sesión RUM en tiempo de ejecución no está disponible para el SDK de Roku.

[1]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
