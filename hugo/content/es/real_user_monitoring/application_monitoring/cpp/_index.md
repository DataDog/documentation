---
cascade:
  site_support_id: rum_cpp
description: Recopile datos de RUM y Error Tracking de sus aplicaciones de C y C++.
further_reading:
- link: /real_user_monitoring/application_monitoring/cpp/advanced_configuration
  tag: Documentación
  text: Configuración avanzada de RUM para C / C++
- link: https://github.com/DataDog/dd-sdk-cpp
  tag: Código fuente
  text: Código fuente de dd-sdk-cpp
- link: /real_user_monitoring
  tag: Documentación
  text: Explore Datadog RUM
title: Monitoreo de C / C++
---
## Descripción general {#overview}

Datadog Real User Monitoring (RUM) le permite visualizar y analizar el rendimiento en tiempo real y la actividad de los usuarios individuales de su aplicación.

## Comience a monitorear aplicaciones de C / C++ {#start-monitoring-c-c-applications}

Para comenzar con RUM para C / C++, cree una aplicación y configure el SDK de C++.

{{< whatsnext desc="Esta sección incluye los siguientes temas:">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=cpp">}}<u>Configuración</u>: aprenda a configurar el SDK de C++ y a enviar datos a Datadog.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/cpp/error_tracking">}}<u>Informes de fallos</u>: añada informes de fallos y obtenga seguimientos de pila desofuscados.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=cpp">}}<u>Configuración avanzada</u>: configure el consentimiento de seguimiento, los atributos personalizados, el muestreo y el almacenamiento de eventos.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/data_collected/?platform=cpp">}}<u>Datos recopilados</u>: revise los datos recopilados por el SDK de RUM para C++.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration">}}<u>Configuración de compilación avanzada</u>: compile el SDK para proyectos que no sean CMake y configure las opciones de compilación.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=cpp">}}<u>Solución de problemas</u>: problemas comunes de compilación, enlace y tiempo de ejecución.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/cpp/supported_versions">}}<u>Versiones compatibles</u>: compiladores, sistemas operativos y arquitecturas compatibles.{{< /nextlink >}}
{{< /whatsnext >}}