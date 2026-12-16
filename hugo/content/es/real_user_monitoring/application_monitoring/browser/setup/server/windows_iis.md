---
aliases:
- /es/real_user_monitoring/browser/setup/server/windows_iis
beta: true
code_lang: windows_iis
code_lang_weight: 6
description: Configure el servidor Windows IIS para inyectar automáticamente el SDK
  de navegador RUM en las respuestas HTML utilizando el instalador del módulo de Datadog.
further_reading:
- link: /real_user_monitoring/application_monitoring/browser/setup/server/
  tag: Documentación
  text: Instrumentación automática del monitoreo del navegador
site_support_id: rum_server_windows_iis
title: Instrumentación del servidor Windows IIS
type: multi-code-lang
---
{{< callout header="Vista previa" btn_hidden="true" >}}
La auto-instrumentación de RUM para Windows IIS está en versión preliminar.
{{< /callout >}}

## Descripción general {#overview}

La auto-instrumentación de RUM funciona inyectando el SDK de navegador RUM en las respuestas HTML que se sirven a través de un servidor web o proxy. Este método utiliza un módulo de Windows que inyecta el SDK de RUM en el cuerpo de las respuestas que entrega la instancia de IIS. Una vez configurada la auto-instrumentación, puede gestionar las configuraciones desde la interfaz de usuario.

{{% rum-browser-auto-instrumentation-limitations %}}

## Requisitos previos {#prerequisites}

El [Datadog Agent][2] está instalado y configurado.

## Configure su aplicación RUM {#set-up-your-rum-application}

1. En Datadog, navegue a {{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Manage Applications Page{{< /ui >}}, haga clic en [{{< ui >}}New Application{{< /ui >}}][4] y seleccione el tipo de aplicación JavaScript (JS).
2. Seleccione {{< ui >}}Auto-Instrumentation{{< /ui >}} y {{< ui >}}Windows IIS{{< /ui >}}.
3. Configure los parámetros de su aplicación. Consulte la [guía sobre la configuración del muestreo][4].
4. Configure el módulo de IIS utilizando el instalador de la interfaz gráfica o la línea de comandos como se describe a continuación:

{{% collapse-content title="Uso del instalador de la interfaz gráfica (recomendado)" level="h3" %}}

1. Descargue el [instalador de Datadog RUM][5].
2. Ejecute el instalador como administrador abriendo el archivo `.msi`.
3. Siga las instrucciones y acepte el acuerdo de licencia.
4. Establezca sus tasas de muestreo de sesión y de Session Replay. Consulte la [guía sobre la configuración del muestreo][4].
5. Copie y ejecute el comando de configuración que se muestra para cada sitio de IIS en el que desee inyectar RUM.

{{% /collapse-content %}}

{{% collapse-content title="Desde la línea de comandos" level="h3" %}}

1. Ejecute PowerShell como administrador.
2. Establezca sus tasas de muestreo de sesión y de Session Replay. Consulte la [guía sobre la configuración del muestreo][4].
3. Copie y ejecute el comando de configuración que se muestra para cada sitio de IIS en el que desee inyectar RUM.

{{% /collapse-content %}}

## Actualización de su aplicación RUM {#updating-your-rum-application}

Puede actualizar la configuración de su aplicación RUM en cualquier momento. Desde la lista de [Application Management][3], seleccione su aplicación RUM y vaya a la página {{< ui >}}SDK Configuration{{< /ui >}}. Haga clic en {{< ui >}}Save Changes{{< /ui >}} después de realizar las actualizaciones.

### Tasas de muestreo {#sampling-rates}

Ajuste el control deslizante o ingrese un porcentaje específico en el cuadro de entrada de Session Sampling o Session Replay Sampling. Copie y reemplace el código en el archivo de configuración de Datadog RUM para el sitio de IIS que instrumentó. 

{{% rum-browser-auto-instrumentation-update-user-attributes %}}

## Configuración manual {#manual-configuration}

### Nivel de registro {#log-level}

Puede configurar el nivel de registro en el archivo `applicationHost.config` de IIS:

```
<configuration>
  <system.applicationHost>
    <datadogRumServer logLevel="debug" />
  </system.applicationHost>
</configuration>
```

 Los valores posibles de `logLevel` son:
- `debug`
- `info` (predeterminado)
- `error`

### URL de rastreo permitidas {#allowed-tracing-urls}

Para conectar sesiones de RUM y trazas de APM, puede configurar `allowedTracingUrls` en el archivo `web.config` del sitio con URL fijas separadas por comas en la sección `datadogRum`. Las expresiones regulares y las funciones de JavaScript no son compatibles. Consulte [más información sobre la correlación de trazas][1].

```
<datadogRum>
  ...
  <option name="allowedTracingUrls" value="https://api.example.com,https://other.example.com" />
</datadogRum>
```

[1]: https://docs.datadoghq.com/es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/

## Solución de problemas {#troubleshooting}

### RUM no se inyecta {#rum-is-not-injected}

Si nota que RUM no se está inyectando en las páginas HTML, considere las siguientes causas potenciales:

- **Discrepancia en Content-Type**: RUM solo se inyecta en páginas HTML. Si el encabezado `Content-Type` no indica correctamente `text/html`, la inyección se omite.


## Desinstalar {#uninstall}

Para eliminar completamente la instrumentación automática de RUM, desinstale Datadog RUM utilizando la herramienta {{< ui >}}Windows Apps & Features{{< /ui >}}.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/application_monitoring/browser/setup/server/#limitations
[2]: /es/agent/
[3]: https://app.datadoghq.com/rum/list/create/
[4]: /es/real_user_monitoring/guide/best-practices-for-rum-sampling/
[5]: https://rum-auto-instrumentation.s3.us-east-1.amazonaws.com/iis/latest/x64/injector_IIS.msi