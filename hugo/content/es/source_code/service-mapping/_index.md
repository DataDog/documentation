---
description: Etiquete su telemetría de APM con información de Git para vincular servicios
  al código fuente.
further_reading:
- link: /tracing/
  tag: Documentación
  text: Obtenga información sobre APM
- link: /tracing/trace_collection/dd_libraries/
  tag: Documentación
  text: Obtenga información sobre los SDK de Datadog
- link: /opentelemetry/
  tag: Documentación
  text: Obtenga información sobre OpenTelemetry en Datadog
title: Mapeo de servicios para Source Code Integration
type: multi-code-lang
---
## Descripción general {#overview}

Puede asociar sus [tramos][3] de APM con datos de Git para vincular una versión de aplicación en ejecución con un repositorio y un commit en particular. Esto desbloquea [funciones de código fuente][4] en productos basados en APM.

[Incruste información de Git](#embed-git-information-in-your-build-artifacts) en sus artefactos de compilación desplegados para permitir que los [SDK de Datadog][1] la lean y adjunten automáticamente las etiquetas `git.commit.sha` y `git.repository_url` a cada tramo. Si instrumenta sus servicios con SDK de OpenTelemetry en su lugar, consulte [Incrustar información de Git con los SDK de OpenTelemetry][5].

<div class="alert alert-info">Si ya tiene <a href="/tracing/">APM</a> configurado, navegue a <a href="https://app.datadoghq.com/source-code/setup/apm">{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Link Source Code{{< /ui >}}</a> para configurar la integración de código fuente para sus servicios de backend.</div>

## Incruste información de Git en sus artefactos de compilación {#embed-git-information-in-your-build-artifacts}

Puede incrustar una URL de repositorio y un hash de commit en su artefacto de compilación. Los [SDK de Datadog][1] utilizan esta información para agregar etiquetas automáticamente a la telemetría de su servicio de APM. Para los [SDK de OpenTelemetry][5], establezca la información de Git como atributos de recurso.

Seleccione una de las siguientes opciones de SDK que admiten la incrustación de información de Git:

{{< card-grid >}}
  {{< image-card href="/source_code/service-mapping/dotnet/" src="integrations_logos/dotnet-core.png" alt=".NET" tooltip=".NET" >}}
  {{< image-card href="/source_code/service-mapping/go/" src="integrations_logos/go-metro.png" alt="Go" tooltip="Go" >}}
  {{< image-card href="/source_code/service-mapping/java/" src="integrations_logos/java.png" alt="Java" tooltip="Java" >}}
  {{< image-card href="/source_code/service-mapping/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" tooltip="Node.js" >}}
  {{< image-card href="/source_code/service-mapping/php/" src="integrations_logos/php.png" alt="PHP" tooltip="PHP" >}}
  {{< image-card href="/source_code/service-mapping/python/" src="integrations_logos/python.png" alt="Python" tooltip="Python" >}}
  {{< image-card href="/source_code/service-mapping/ruby/" src="integrations_logos/ruby.png" alt="Ruby" tooltip="Ruby" >}}
  {{< image-card href="/source_code/service-mapping/opentelemetry/" src="integrations_logos/otel.png" alt="OpenTelemetry" tooltip="SDK de OpenTelemetry" >}}
  {{< image-card href="/source_code/service-mapping/other/" title="Otros lenguajes" tooltip="Otros lenguajes" >}}
{{< /card-grid >}}

### Incruste información de Git con los SDK de OpenTelemetry {#embed-git-information-with-opentelemetry-sdks}

Si instrumenta sus servicios con un SDK de OpenTelemetry en lugar de un SDK de Datadog, los pasos son los mismos para cada lenguaje. Establezca la información de Git como los atributos de recurso `vcs.repository.url.full` y `vcs.ref.head.revision` de OpenTelemetry. Para obtener instrucciones, consulte [Incrustar información de Git con los SDK de OpenTelemetry][5].

## Compilar dentro de un contenedor de Docker {#build-inside-a-docker-container}

Si su proceso de compilación se ejecuta en CI dentro de un contenedor de Docker, utilice un [contexto con nombre][2] para que su carpeta `.git` esté disponible al momento de la compilación:

1. Agregue su carpeta `.git` como un contexto de compilación con nombre:

   ```shell
   docker build [...] --build-context dotgit=<path to your local .git folder>
   ```

2. En su `Dockerfile`, monte la carpeta `.git` antes de ejecutar su compilación:

   ```dockerfile
   RUN --mount=from=dotgit,target=<path to where you expect .git to be in your build container> <your build command>
   ```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/trace_collection/dd_libraries/
[2]: https://docs.docker.com/build/concepts/context/#named-contexts
[3]: /es/glossary/#span
[4]: /es/source_code/snippets-and-links/
[5]: /es/source_code/service-mapping/opentelemetry/