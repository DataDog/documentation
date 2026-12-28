---
aliases:
- /es/continuous_integration/setup_pipelines/custom_commands
- /es/continuous_integration/pipelines/custom_commands/
further_reading:
- link: /continuous_integration/pipelines/custom_commands/
  tag: Documentación
  text: Solución de problemas de CI Visibility
title: Adición de comandos personalizados a las trazas de canalización
---
Los comandos personalizados proporcionan una forma de rastrear comandos individuales en sus canalizaciones de CI, lo que le permite medir el tiempo que tarda su comando sin tener en cuenta ninguna acción de configuración o desmontaje que pueda tener el trabajo (por ejemplo, descargar imágenes de Docker o esperar a que haya un nodo disponible en una infraestructura basada en Kubernetes). Estos tramos aparecen como parte de la traza de la canalización:

{{< img src="ci/ci-custom-spans.png" alt="Detalles de una sola canalización con comandos personalizados" style="width:100%;">}}

## Compatibilidad {#compatibility}

Los comandos personalizados funcionan con los siguientes proveedores de CI:

- GitHub.com (SaaS) con la CLI de datadog-ci >= 2.40.
- GitLab (SaaS o autohospedado >= 14.1) con la CLI de datadog-ci >= 2.40.
- Jenkins con el complemento de Datadog >= v3.2.0
- CircleCI
- Azure DevOps Pipelines con la CLI de datadog-ci >= 2.40.
- AWS Codepipeline con la CLI de datadog-ci >= 2.40. Siga [Agregar comandos personalizados][6] para configurar comandos personalizados en AWS Codepipeline.
- Buildkite con la CLI de datadog-ci >= 2.40.

## Instale la CLI de Datadog CI {#install-the-datadog-ci-cli}

Instale la CLI de [`datadog-ci`][1] (>=v0.17.0) globalmente usando `npm`:

{{< code-block lang="shell" >}}
npm install -g @datadog/datadog-ci
{{< /code-block >}}

<div class="alert alert-info">Consulte <a href="https://github.com/DataDog/datadog-ci?tab=readme-ov-file#more-ways-to-install-the-cli">Más formas de instalar la CLI</a> en el repositorio de datadog-ci para ver opciones de instalación alternativas.</div>

## Realice el seguimiento de una línea de comandos {#trace-a-command-line}

Para realizar el seguimiento de una línea de comandos, ejecute:

{{< code-block lang="shell" >}}
datadog-ci trace [--name <name>] -- <command>
{{< /code-block >}}

Especifique una [clave de API de Datadog][2] válida en la variable de entorno `DATADOG_API_KEY`. Por ejemplo:

{{< site-region region="us,us3,eu,ap1,ap2,uk1" >}}
<pre>
<code>
DATADOG_API_KEY=&lt;key&gt; DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci trace \
--name "Greet" \
-- \
echo "Hello World"
</code>
</pre>
{{< /site-region >}}
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">CI Visibility no está disponible en el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

### Ajustes de configuración {#configuration-settings}

Estas opciones están disponibles para el comando `datadog-ci trace`:

`--name`
: Nombre para mostrar del comando personalizado.<br/>
**Predeterminado**: mismo valor que `<command>`<br/>
**Ejemplo**: `Wait for DB to be reachable`

`--tags`
: Pares clave-valor en el formato `key:value` para adjuntar al comando personalizado (el parámetro `--tags` se puede especificar varias veces). Al especificar etiquetas usando `DD_TAGS`, sepárelas usando comas (por ejemplo, `team:backend,priority:high`).<br/>
**Variable de entorno**: `DD_TAGS`<br/>
**Predeterminado**: (ninguno)<br/>
**Ejemplo**: `team:backend`<br/>
**Nota**: Las etiquetas especificadas mediante `--tags` y con la variable de entorno `DD_TAGS` se combinan. Si la misma clave aparece tanto en `--tags` como en `DD_TAGS`, el valor en la variable de entorno `DD_TAGS` tiene prioridad.

`--measures`
: Pares clave-valor en el formato `key:value` para adjuntar al comando personalizado como valores numéricos (el parámetro `--measures` se puede especificar varias veces).<br/>
_(Requiere datadog-ci >=v2.35.0)_ <br/>
**Predeterminado**: (ninguno)<br/>
**Ejemplo**: `size:1024`<br/>

`--no-fail`
: Evita que datadog-ci falle incluso si se ejecuta en un proveedor de CI no compatible. En este caso, el comando se ejecuta y no se informa nada a Datadog.<br/>
**Predeterminado**: `false`

`--dry-run`
: Evita que datadog-ci envíe el tramo personalizado a Datadog. Se realizan todas las demás comprobaciones.<br/>
**Predeterminado**: `false`

Argumentos posicionales
: El comando que se inicia y se rastrea.

Las siguientes variables de entorno son compatibles:

`DATADOG_API_KEY` (Obligatoria)
: [Clave de API de Datadog][2] utilizada para autenticar las solicitudes.<br/>
**Predeterminado**: (ninguno)

{{< site-region region="us3,us5,eu,ap1,ap2,uk1" >}}
Además, configure el sitio de Datadog para usar el seleccionado ({{< region-param key="dd_site_name" >}}):

`DATADOG_SITE`
: El sitio de Datadog al que cargar los resultados.<br/>
**Predeterminado**: `datadoghq.com`<br/>
**Sitio seleccionado**: {{< region-param key="dd_site" code="true" >}}
{{< /site-region >}}

## Rastrear un bloque de comandos {#trace-a-command-block}

Es posible rastrear varias líneas de comando a la vez especificando manualmente las marcas de tiempo de inicio y fin (o la duración).

{{< code-block lang="shell" >}}
datadog-ci trace span [--name <name>] [--start-time <timestamp-ms>] [--end-time <timestamp-ms>] # [--duration <duration-ms>] can be used instead of start / end time
{{< /code-block >}}

Especifique una [clave de API de Datadog][2] válida en la variable de entorno `DATADOG_API_KEY`. Por ejemplo:

{{< site-region region="us,us3,eu,ap1,ap2,uk1" >}}
<pre>
<code>
DATADOG_API_KEY=&lt;key&gt; DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci trace span \
--name "Build Step" \
--duration 10000
</code>
</pre>
{{< /site-region >}}
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">CI Visibility no está disponible en el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

### Ajustes de configuración {#configuration-settings-1}

Estas opciones están disponibles para el comando `datadog-ci trace span`:

`--name`
: Nombre para mostrar del tramo personalizado.<br/>
**Ejemplo**: `Build Step`

`--start-time`
: Marca de tiempo en milisegundos desde la época UNIX que representa la hora de inicio del tramo.<br/>
**Nota**: Existen dos formas de especificar la hora de inicio y finalización, mediante el uso de `--start-time` y `--end-time` o utilizando `--duration`.

`--end-time`
: Marca de tiempo en milisegundos desde la época UNIX que representa la hora de finalización del tramo.<br/>
**Nota**: Existen dos formas de especificar la hora de inicio y finalización, mediante el uso de `--start-time` y `--end-time` o utilizando `--duration`.

`--duration`
: Duración en milisegundos. Si se usa esta opción, la hora de finalización es la hora actual al ejecutar este comando.<br/>
**Nota**: Existen dos formas de especificar la hora de inicio y finalización, mediante el uso de `--start-time` y `--end-time` o utilizando `--duration`.

`--tags`
: Pares clave-valor en el formato `key:value` para adjuntar al tramo personalizado (el parámetro `--tags` se puede especificar varias veces). Al especificar etiquetas mediante `DD_TAGS`, sepárelas usando comas (por ejemplo, `team:backend,priority:high`).<br/>
**Variable de entorno**: `DD_TAGS`<br/>
**Predeterminado**: (ninguno)<br/>
**Ejemplo**: `team:backend`<br/>
**Nota**: Las etiquetas especificadas mediante `--tags` y con la variable de entorno `DD_TAGS` se combinan. Si la misma clave aparece tanto en `--tags` como en `DD_TAGS`, el valor en la variable de entorno `DD_TAGS` tiene prioridad.

`--measures`
: Pares clave-valor en el formato `key:value` para adjuntar al tramo personalizado como valores numéricos (el parámetro `--measures` se puede especificar varias veces).<br/>
_(Requiere datadog-ci >=v2.35.0)_ <br/>
**Predeterminado**: (ninguno)<br/>
**Ejemplo**: `size:1024`<br/>

`--dry-run`
: Evita que datadog-ci envíe el tramo personalizado a Datadog. Se realizan todas las demás comprobaciones.<br/>
**Predeterminado**: `false`

Se admiten las siguientes variables de entorno:

`DATADOG_API_KEY` (Obligatoria)
: [Clave de API de Datadog][2] utilizada para autenticar las solicitudes.<br/>
**Predeterminado**: (ninguno)

{{< site-region region="us3,us5,eu,ap1,ap2,uk1" >}}
Además, configure el sitio de Datadog para usar el seleccionado ({{< region-param key="dd_site_name" >}}):

`DATADOG_SITE`
: El sitio de Datadog al que se cargan los resultados.<br/>
**Predeterminado**: `datadoghq.com`<br/>
**Sitio seleccionado**: {{< region-param key="dd_site" code="true" >}}
{{< /site-region >}}

## Solución de problemas {#troubleshooting}

### Carga útil demasiado grande {#payload-too-large}
El límite de tamaño es de aproximadamente `4MB`. La causa más común de este error son las etiquetas extremadamente grandes.
Utilice la opción `--dry-run` para ver el contenido del comando rastreado antes de enviarlo a Datadog.

### Los comandos personalizados de GitHub Actions no aparecen en Datadog {#github-actions-custom-commands-not-appearing-in-datadog}

Las versiones anteriores de la CLI de datadog-ci pueden requerir configuración adicional:

{{% collapse-content title="Para versiones de datadog-ci anteriores a la 4.1.1" level="h4" expanded=false %}}

Si está utilizando una versión de `datadog-ci` entre `2.29.0` y `4.1.0` y el nombre del trabajo no coincide con la entrada definida en el archivo de configuración del flujo de trabajo (el [ID de trabajo][3] de GitHub), es necesario exponer la variable de entorno `DD_GITHUB_JOB_NAME` para que apunte al nombre del trabajo. Por ejemplo:

1. Si se cambia el nombre del trabajo mediante la [propiedad name][4]:
    ```yaml
    jobs:
      build:
        name: My build job name
        env:
          DD_GITHUB_JOB_NAME: My build job name
        steps:
        - run: datadog-ci trace ...
    ```
2. Si se utiliza la [estrategia de matriz][5], GitHub genera varios nombres de trabajo añadiendo los valores de la matriz al final del nombre del trabajo, entre paréntesis. La variable de entorno `DD_GITHUB_JOB_NAME` debería entonces estar condicionada a los valores de la matriz:

    ```yaml
    jobs:
      build:
        strategy:
          matrix:
            version: [1, 2]
            os: [linux, macos]
        env:
          DD_GITHUB_JOB_NAME: build (${{ matrix.version }}, ${{ matrix.os }})
        steps:
        - run: datadog-ci trace ...
    ```

{{% /collapse-content %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.npmjs.com/package/@datadog/datadog-ci
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions#jobsjob_id
[4]: https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions#name
[5]: https://docs.github.com/en/actions/using-jobs/using-a-matrix-for-your-jobs#using-a-matrix-strategy
[6]: /es/continuous_integration/pipelines/awscodepipeline/#add-the-pipeline-execution-id-as-an-environment-variable