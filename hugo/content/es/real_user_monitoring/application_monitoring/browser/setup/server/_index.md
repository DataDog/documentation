---
aliases:
- /es/real_user_monitoring/browser/setup/server
code_lang: server
code_lang_weight: 2
description: Inyecte automáticamente el SDK de navegador RUM en las respuestas HTML
  a través de la configuración del servidor web o proxy.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentación
  text: Obtenga información sobre el Explorador de RUM
- link: /logs/log_collection/javascript/
  tag: Documentación
  text: Obtenga información sobre el SDK de navegador de Datadog para registros
site_support_id: rum_server_auto_instrumentation
title: Auto-instrumentación
type: multi-code-lang
---
## Descripción general {#overview}

La instrumentación automática de RUM le permite agregar RUM JS al HTML de su aplicación web. Funciona inyectando el SDK de navegador RUM en las respuestas HTML que se sirven a través de un servidor web o proxy. Una vez configurada la instrumentación automática, puede gestionar las configuraciones desde la interfaz de usuario.

La instrumentación automática de RUM requiere la versión 7.34+ del Datadog Agent.

## Primeros pasos {#getting-started}

Seleccione una plataforma para comenzar a recopilar datos de RUM en su aplicación:

<div class="alert alert-info">Para solicitar soporte para un servidor web que no aparece aquí, <a href="https://www.datadoghq.com/private-beta/rum-sdk-auto-injection/">complete este formulario.</a></div>

<br>
{{< card-grid >}}
  {{< image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/java" src="integrations_logos/java_servlet_large.svg" alt="java_servlet" >}}
  {{< image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/nginx" src="integrations_logos/nginx_large.svg" alt="nginx" >}}
  {{< image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/windows_iis" src="integrations_logos/windows_iis_large.svg" alt="windowsiis" >}}
  {{< image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/apache" src="integrations_logos/apache_large.svg" alt="apache" >}}
  {{< image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/ibm" src="integrations_logos/ibm_http_large.svg" alt="ibm" >}}
{{< /card-grid >}}

{{% rum-browser-auto-instrumentation-limitations %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}