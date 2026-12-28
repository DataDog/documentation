---
description: Recopile datos de RUM y Error Tracking de sus aplicaciones Electron.
further_reading:
- link: /real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron
  tag: Documentación
  text: Configuración avanzada de RUM para Electron
- link: https://github.com/DataDog/electron-sdk
  tag: Código fuente
  text: Código fuente para electron-sdk
- link: /real_user_monitoring
  tag: Documentación
  text: Explore Datadog RUM
title: Monitoreo de Electron
---
## Descripción general {#overview}

Datadog Real User Monitoring (RUM) le permite visualizar y analizar el rendimiento en tiempo real y los recorridos de los usuarios individuales de su aplicación.

RUM para Electron monitorea ambas capas de su aplicación:

- El Electron SDK monitorea el proceso principal. Utiliza el tracer de Datadog para Node.js, `dd-trace-js`, para recopilar traces.
- El Browser SDK monitorea los procesos de renderizado.

## Comience {#get-started}

Para comenzar con RUM para Electron, cree una aplicación y configure el Electron SDK.

{{< whatsnext desc="Esta sección incluye los siguientes temas:">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=electron">}}<u>Configuración</u>: aprenda a configurar el Electron SDK y enviar datos a Datadog.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/electron/error_tracking">}}<u>Error Tracking</u>: rastree los errores y cierres inesperados del proceso principal y obtenga stack traces desofuscados.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron">}}<u>Configuración avanzada</u>: configure los parámetros de inicialización y los hosts de renderizado permitidos.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/data_collected/?platform=electron">}}<u>Datos recopilados</u>: revise los datos recopilados por el RUM Electron SDK.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=electron">}}<u>Solución de problemas</u>: resuelva problemas comunes de configuración y tiempo de ejecución.{{< /nextlink >}}
{{< /whatsnext >}}