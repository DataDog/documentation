<!--
This partial contains troubleshooting content for the Roku SDK.
It can be included in the Roku SDK troubleshooting page or in the unified client_sdks view.
-->

## Descripción general {% #overview %}

Si experimenta un comportamiento inesperado con el SDK de Datadog para Roku, utilice esta guía para resolver los problemas. Si continúa teniendo problemas, comuníquese con el [soporte de Datadog][1] para obtener más ayuda.

## El SDK no envía datos a Datadog {% #sdk-not-sending-data-to-datadog %}

Si su canal está en ejecución pero no aparecen datos en Datadog, verifique que el parámetro `site` en su inicialización coincida con el centro de datos de su organización de Datadog:

```vb.net
datadogroku_initialize({
    clientToken: "<CLIENT_TOKEN>",
    applicationId: "<APPLICATION_ID>",
    site: "datadoghq.com", ' Update this value to match your organization's datacenter
    env: "<ENV_NAME>",
    sessionSampleRate: 100,
    launchArgs: args
})
```

El valor predeterminado (`datadoghq.com`) dirige los datos al centro de datos US1. Si su organización se encuentra en EU1, AP1 u otra región, actualice este valor en consecuencia. Consulte la [Configuración de monitoreo de canales de Roku][2] para obtener el valor `site` correcto para su región.

[1]: /es/help
[2]: /es/real_user_monitoring/setup/install/?platform=roku
