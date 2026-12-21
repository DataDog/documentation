---
aliases:
- /es/integrations/guide/source-code-integration/
description: Configure Source Code Integration, que se conecta con APM para vincular
  su telemetría con sus repositorios, incrustar información de Git en los artefactos
  de su canalización de CI y utilizar integraciones de gestión de código fuente para
  generar fragmentos de código en línea en todo Datadog.
further_reading:
- link: https://www.datadoghq.com/blog/bitbucket-cloud-source-code-integration/
  tag: Blog
  text: Solucione problemas y proteja su código más rápido con la integración de código
    fuente de Bitbucket Cloud de Datadog
title: Source Code Integration
---
Source Code Integration de Datadog le permite conectar sus repositorios de Git a Datadog para habilitar varias funciones relacionadas con el código fuente en toda la plataforma Datadog. Permite depurar seguimientos de pila, perfiles lentos y otros problemas accediendo a las líneas relevantes de su código fuente.

{{< img src="source_code_integration/inline-code-snippet.png" alt="Fragmento de código en línea de una excepción RuntimeException de Java con un botón para ver el código en GitHub" style="width:100%;">}}

## Configuración y funciones {#setup-and-features}

{{< whatsnext desc="Para la configuración y las funciones de Source Code Integration, consulte las siguientes páginas:" >}}
    {{< nextlink href="source_code/source-code-management" >}}Integraciones de proveedores de gestión de código fuente{{< /nextlink >}}
    {{< nextlink href="source_code/service-mapping" >}}Mapeo de servicios
  y etiquetado de telemetría{{< /nextlink >}}
    {{< nextlink href="source_code/resource-mapping" >}}Mapeo de recursos de Kubernetes{{< /nextlink >}}
    {{< nextlink href="source_code/snippets-and-links" >}}Fragmentos de código y enlaces de contexto{{< /nextlink >}}
    {{< nextlink href="source_code/pr-comments" >}}Comentarios de PR{{< /nextlink >}}
{{< /whatsnext >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}