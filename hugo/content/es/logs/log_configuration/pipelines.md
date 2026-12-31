---
aliases:
- /es/logs/processing/pipelines/
description: Realice el parseo, enriquezca y gestione sus registros con las pipelines
  y los procesadores de Datadog
further_reading:
- link: /logs/log_configuration/processors
  tag: Documentación
  text: Consulte la lista completa de Processors disponibles
- link: /logs/logging_without_limits/
  tag: Documentación
  text: Logging without Limits*
- link: /logs/explorer/
  tag: Documentación
  text: Aprenda a explorar sus registros
- link: /logs/troubleshooting/
  tag: Documentación
  text: Solución de problemas de registros
- link: https://learn.datadoghq.com/courses/log-pipelines
  tag: Centro de aprendizaje
  text: Cree y gestione pipelines de registros
- link: https://learn.datadoghq.com/courses/debugging-log-pipelines
  tag: Centro de aprendizaje
  text: Depuración de pipelines de registros
- link: https://learn.datadoghq.com/courses/integration-pipelines
  tag: Centro de aprendizaje
  text: Procese registros de forma inmediata con pipelines de integración
- link: https://www.datadoghq.com/blog/monitor-cloudflare-zero-trust/
  tag: Blog
  text: Hacer un seguimiento de Cloudflare Zero Trust con Datadog Cloud SIEM
- link: https://www.datadoghq.com/blog/monitor-1password-datadog-cloud-siem/
  tag: Blog
  text: Haga un seguimiento de 1Password con Datadog Cloud SIEM
- link: https://www.datadoghq.com/blog/ocsf-common-data-model/
  tag: Blog
  text: Normalice sus datos con el Modelo de Datos Común OCSF en Datadog Cloud SIEM
- link: https://www.datadoghq.com/blog/cloud-siem-ocsf-processor
  tag: Blog
  text: Normalice cualquier registro para Cloud SIEM con el procesador OCSF de Datadog
- link: https://www.datadoghq.com/blog/internal-monitoring-email-delivery
  tag: Blog
  text: Cómo usamos Datadog para obtener una visibilidad integral y detallada de nuestro
    sistema de entrega de correo electrónico
- link: https://www.datadoghq.com/blog/auto-processing-log-pipelines/
  tag: Blog
  text: Obtenga registros útiles de cualquier fuente con Auto-Processing de Datadog
title: Pipelines
---
## Descripción general {#overview}

<div class="alert alert-info">Los pipelines y procesadores descritos en esta documentación son específicos de los entornos de registro en la nube. Para agregar, procesar y enrutar registros locales, consulte <a href="https://docs.datadoghq.com/observability_pipelines/configuration/set_up_pipelines/">Observability Pipelines</a>.</div>

Datadog realiza automáticamente el [parseo][1] de los registros con formato JSON. Luego, puede agregar valor a todos sus registros (raw y JSON) enviándolos a través de un processing pipeline. Las pipelines toman registros de una amplia variedad de formatos y los traducen a un formato común en Datadog. Implementar una estrategia de pipelines y procesamiento de registros es beneficioso, ya que introduce una [convención de nomenclatura de atributos][2] para su organización.

Con las pipelines, los registros pasan por un proceso de parseo y enriquecimiento al encadenarse secuencialmente a través de [procesadores][3]. Esto extrae información o atributos significativos de texto semiestructurado para reutilizarlos como [facetas][4]. Cada registro que pasa por los pipelines se prueba con cada filtro de pipeline. Si coincide con un filtro, todos los procesadores se aplican secuencialmente antes de pasar al siguiente pipeline.

Las pipelines y los procesadores se pueden aplicar a cualquier tipo de registro. No necesita cambiar la configuración de registro ni implementar cambios en ninguna reglas de procesamiento del lado del servidor. Todo se puede configurar dentro de la [página de configuración de pipelines][5].

**Nota**: Para un uso óptimo de la solución de Log Management, Datadog recomienda usar como máximo **20 procesadores por pipeline** y **10 reglas de procesamiento** dentro de un [Grok processor][6]. Datadog se reserva el derecho de deshabilitar las reglas de parseo, los procesadores o las pipelines de bajo rendimiento que puedan afectar el rendimiento del servicio de Datadog.

## Permisos de Pipeline {#pipeline-permissions}

Los pipelines utilizan [Granular Access Control][7] para administrar quién puede editar las configuraciones de pipeline y de procesadores. Esto significa que los permisos se pueden asignar a **roles**, **usuarios individuales** y **equipos**, lo que garantiza un control preciso sobre los recursos del pipeline. Los pipelines sin restricciones se consideran sin restricciones, lo que significa que cualquier usuario con el permiso `logs_write_pipelines` puede modificar el pipeline y sus procesadores.

{{< img src="/logs/processing/pipelines/pipeline_permissions_grace.png" alt="Configuración de permisos de pipeline en Datadog" style="width:80%;" >}}

Para cada pipeline, los administradores pueden elegir los siguientes alcances de edición:

- **Editor**: Solo los usuarios, equipos o roles especificados pueden editar la configuración del pipeline y los procesadores.
- **Processor Editor**: Solo los procesadores (incluidas las pipelines anidadas) pueden ser editados por usuarios, equipos o roles específicos. Nadie puede modificar los atributos del pipeline, como su consulta de filtro o su orden en la lista global de pipelines.

<div class="alert alert-warning">Otorgar a un usuario acceso a la lista de restricciones de un pipeline no le otorga automáticamente el <code>logs_write_pipelines</code> o <code>logs_write_processors</code> permisos. Los administradores deben otorgar esos permisos por separado.</div>

Puede gestionar estos permisos mediante programación a través de [**API**][14] y **Terraform**.

## Preprocesamiento {#preprocessing}

El preprocesamiento de registros JSON ocurre antes de que los registros ingresen al procesamiento del pipeline. El preprocesamiento ejecuta una serie de operaciones basadas en atributos reservados, tales como `timestamp`, `status`, `host`, `service` y `message`. Si tiene nombres de atributos diferentes en sus registros JSON, utilice el preprocesamiento para asignar los nombres de los atributos de sus registros a los de la lista de atributos reservados.

El preprocesamiento de registros JSON viene con una configuración predeterminada que funciona para los reenviadores de registros estándar. Para editar esta configuración y adaptar enfoques de reenvío de registros personalizados o específicos:

1. Vaya a [Pipelines][8] en Datadog y seleccione [{{< ui >}}Preprocessing for JSON logs{{< /ui >}}][9].

    **Nota:** El preprocesamiento de registros JSON es la única forma de definir uno de los atributos de sus registros como `host` para sus registros.

2. Cambie la asignación predeterminada basada en el atributo reservado:

{{< tabs >}}
{{% tab "Fuente" %}}

#### Atributo de fuente {#source-attribute}

Si un archivo de registro con formato JSON incluye el atributo `ddsource`, Datadog interpreta su valor como la fuente del registro. Para utilizar los mismos nombres de fuente que usa Datadog, consulte la [Biblioteca de Pipelines de integración][1].

**Nota**: Los registros provenientes de un entorno en contenedores requieren el uso de una [variable de entorno][2] para anular los valores predeterminados de fuente y servicio.


[1]: https://app.datadoghq.com/logs/pipelines/pipeline/library
[2]: /es/agent/docker/log/?tab=containerinstallation#examples
{{% /tab %}}
{{% tab "Servidor" %}}

#### Atributo de servidor {#host-attribute}

El uso del Datadog Agent o del formato RFC5424 establece automáticamente el valor del servidor en sus registros. Sin embargo, si un archivo de registro con formato JSON incluye el siguiente atributo, Datadog interpreta su valor como el servidor del registro:

* `host`
* `hostname`
* `syslog.hostname`

**Nota**: En Kubernetes, si un registro JSON ingerido por el Datadog Agent contiene una clave `host`, `hostname` o `syslog.hostname`, ese valor anula el nombre de servidor predeterminado del Agent para ese registro. Como resultado, el registro no hereda las etiquetas esperadas a nivel de servidor, las cuales se establecen a nivel de servidor, del servidor correcto. En este caso, Datadog recomienda borrar estos atributos para asegurar que sus registros puedan atribuirse a los servidores correctos.

{{% /tab %}}
{{% tab "Fecha" %}}

#### Atributo de fecha {#date-attribute}

De forma predeterminada, Datadog genera una marca de tiempo y la añade en un atributo de fecha cuando se reciben los registros. Sin embargo, si un archivo de registro con formato JSON incluye uno de los siguientes atributos, Datadog interpreta su valor como la fecha oficial del registro:

* `@timestamp`
* `timestamp`
* `_timestamp`
* `Timestamp`
* `eventTime`
* `date`
* `published_date`
* `syslog.timestamp`

Especifique atributos alternativos para usar como fuente de la fecha de un registro configurando un [procesador de remapeo de fecha de registro][1].

**Nota**: Datadog rechaza una entrada de registro si su fecha oficial tiene más de 18 horas de antigüedad.

<div class="alert alert-danger">
Los formatos de fecha reconocidos son: <a href="https://www.iso.org/iso-8601-date-and-time-format.html">ISO8601</a>, <a href="https://en.wikipedia.org/wiki/Unix_time">UNIX (el formato EPOCH en milisegundos)</a> y <a href="https://www.ietf.org/rfc/rfc3164.txt">RFC3164</a>.
</div>


[1]: /es/logs/log_configuration/processors/log_date_remapper/
{{% /tab %}}
{{% tab "Mensaje" %}}

#### Atributo de mensaje {#message-attribute}

De forma predeterminada, Datadog ingiere el valor del mensaje como el cuerpo de la entrada de registro. Ese valor se resalta y se muestra en el [Log Explorer][1], donde se indexa para [búsqueda de texto completo][2]. Sin embargo, si un archivo de registro con formato JSON incluye uno de los siguientes atributos, Datadog interpreta su valor como el mensaje oficial del registro:

* `message`
* `msg`
* `log`

Especifique atributos alternativos para usar como fuente del mensaje de un registro configurando un [procesador de remapeo de mensaje de registro][3].


[1]: /es/logs/explorer/
[2]: /es/logs/explorer/#filters-logs
[3]: /es/logs/log_configuration/processors/log_message_remapper/
{{% /tab %}}
{{% tab "Estado" %}}

#### Atributo de estado {#status-attribute}

Cada entrada de registro puede especificar un nivel de estado que se pone a disposición para la búsqueda facetada dentro de Datadog. Sin embargo, si un archivo de registro con formato JSON incluye uno de los siguientes atributos, Datadog interpreta su valor como el estado oficial del registro:

* `status`
* `severity`
* `level`
* `syslog.severity`

Especifique atributos alternativos para usar como fuente del estado de un registro configurando un [procesador de remapeo de estado de registro][1].

[1]: /es/logs/log_configuration/processors/log_status_remapper/
{{% /tab %}}
{{% tab "Servicio" %}}

#### Atributo de servicio {#service-attribute}

El uso del Datadog Agent o del formato RFC5424 establece automáticamente el valor de servicio en sus registros. Sin embargo, si un archivo de registro con formato JSON incluye el siguiente atributo, Datadog interpreta su valor como el servicio del registro:

* `service`
* `syslog.appname`
* `dd.service`

Especifique atributos alternativos para usar como fuente del servicio de un registro configurando un [procesador de remapeo de servicio de registro][1].


[1]: /es/logs/log_configuration/processors/service_remapper/
{{% /tab %}}
{{% tab "ID de traza" %}}

#### Atributo de ID de traza {#trace-id-attribute}

De forma predeterminada, [los SDK de Datadog pueden inyectar automáticamente los ID de traza y de tramo en sus registros][1]. Sin embargo, si un registro con formato JSON incluye los siguientes atributos, Datadog interpreta su valor como el `trace_id` del registro:

* `dd.trace_id`
* `contextMap.dd.trace_id`
* `named_tags.dd.trace_id`
* `trace_id`

Especifique atributos alternativos para usar como fuente del ID de traza de un registro configurando un [procesador de remapeo de ID de traza][2].


[1]: /es/tracing/other_telemetry/connect_logs_and_traces/
[2]: /es/logs/log_configuration/processors/trace_remapper/
{{% /tab %}}

{{% tab "ID de tramo" %}}

#### Atributo de ID de tramo {#span-id-attribute}

De forma predeterminada, los SDK de Datadog pueden [inyectar automáticamente los ID de tramo en sus registros][1]. Sin embargo, si un registro con formato JSON incluye los siguientes atributos, Datadog interpreta su valor como el `span_id` del registro:

* `dd.span_id`
* `contextMap.dd.span_id`
* `named_tags.dd.span_id`
* `span_id`

[1]: /es/tracing/other_telemetry/connect_logs_and_traces/
{{% /tab %}}

{{< /tabs >}}

## Crear una pipeline {#create-a-pipeline}

1. Navegue a [Pipelines][8] en Datadog.
2. Seleccione {{< ui >}}New Pipeline{{< /ui >}}.
3. Seleccione un registro de Live Tail para aplicar un filtro, o aplique su propio filtro. Elija un filtro del menú desplegable o cree su propia consulta de filtro seleccionando el icono {{< ui >}}</>{{< /ui >}}. Los filtros le permiten limitar a qué tipos de registros se aplica una pipeline.

    **Nota**: El filtrado de la pipeline se aplica antes que cualquiera de los procesadores de la canalización. Por esta razón, no puede filtrar por un atributo que se extraiga en la propia pipeline.

4. Nombre su pipeline.
5. (Opcional) Agregue una descripción y etiquetas a la pipeline para indicar su propósito y propiedad. Las etiquetas de pipeline no afectan a los registros, pero pueden utilizarse para filtrar y buscar dentro de la [página Pipelines][8].
6. Presione {{< ui >}}Create{{< /ui >}}.

Un ejemplo de un registro transformado por una pipeline:

{{< img src="logs/processing/pipelines/log_post_processing.png" alt="Un ejemplo de un registro transformado por una pipeline" style="width:50%;">}}

### Pipelines de integración {#integration-pipelines}

<div class="alert alert-info">
Consulte la <a href="/integrations/#cat-log-collection">lista de integraciones compatibles</a>.
</div>

Las pipelines de procesamiento de integración están disponibles para ciertas fuentes cuando están configuradas para recopilar registros. Estas pipelines son **de solo lectura** y analizan sus registros de maneras apropiadas para la fuente en particular. Para los registros de integración, se instala automáticamente una pipeline de integración que se encarga del parseo de sus registros y agrega la faceta correspondiente en su Log Explorer.

Para visualizar un pipeline de integración, vaya a la página [Pipelines][8]. Para editar una pipeline de integración, clónela y luego edite el clon:

{{< img src="logs/processing/pipelines/cloning_pipeline.png" alt="Clonar pipeline" style="width:80%;">}}

Consulte el ejemplo de registros de ELB a continuación:

{{< img src="logs/processing/elb_log_post_processing.png" alt="Postprocesamiento de registros de ELB" style="width:70%;">}}

**Nota**: Las pipelines de integración no se pueden eliminar, solo deshabilitar.

### Biblioteca de pipelines de integración {#integration-pipeline-library}

Para ver la lista completa de pipelines de integración que ofrece Datadog, explore la [biblioteca de canalizaciones de integración][10]. La biblioteca de pipelines muestra cómo Datadog procesa diferentes formatos de registro de forma predeterminada.

{{< img src="logs/processing/pipelines/integration-pipeline-library.mp4" alt="Biblioteca de pipelines de integración" video=true style="width:80%;">}}

Para usar una pipeline de integración, Datadog recomienda instalar la integración configurando el registro correspondiente en `source`. Después de que Datadog recibe el primer registro con esta fuente, la instalación se activa automáticamente y la pipeline de integración se agrega a la lista de canalizaciones de procesamiento. Para configurar la fuente de registro, consulte la [documentación de integración][11] correspondiente.

También es posible copiar una pipeline de integración usando el botón de clonar.

{{< img src="logs/processing/pipelines/clone-pipeline-from-library.mp4" alt="Clonación de pipeline desde la biblioteca" video=true style="width:80%;">}}

## Agregue un procesador o una pipeline anidada {#add-a-processor-or-nested-pipeline}

1. Navegue a [Pipelines][8] en Datadog.
2. Pase el cursor sobre una canalización y haga clic en la flecha junto a ella para expandir los procesadores y las pipelines anidadas.
3. Seleccione {{< ui >}}Add Processor{{< /ui >}} o {{< ui >}}Add Nested Pipeline{{< /ui >}}.

### Procesadores {#processors}

Un procesador se ejecuta dentro de una pipeline para completar una acción de estructuración de datos. Consulte la [documentación de Processors][3] para aprender a agregar y configurar un procesador por tipo de procesador, dentro de la aplicación o con la API.

Consulte [Parsing dates][12] para obtener información sobre formatos personalizados de fecha y hora y el parámetro `timezone` requerido para marcas de tiempo que no son UTC.

### Precedencia de atributos cuando coinciden varios procesadores {#attribute-precedence}

Cuando varios procesadores dentro de pipelines coincidentes establecen el mismo atributo, el resultado depende del tipo de procesador. Existen tres comportamientos:

| Comportamiento | Descripción | Procesadores |
| --- | --- | --- |
| La última escritura gana | El valor establecido por el procesador posterior (más abajo en el orden) sobrescribe el valor anterior. | Grok parser, procesador de categoría, procesador Arithmetic, procesador String builder, procesador Lookup, analizador URL, analizador User-Agent, analizador GeoIP, procesador Decoder |
| Depende del `override_on_conflict` | Sigue el parámetro `override_on_conflict`. De forma predeterminada (`false`), el elemento de destino no se sobrescribe si ya está establecido. | Procesador Remapper, mapa Array |
| La primera escritura gana | Solo se aplica el primer procesador (excepto Log date remapper, que utiliza el último). Dentro de una misma pipeline, se utiliza el valor del primer procesador; en varias pipelines coincidentes, se aplica la primera que se encuentre. | Remapeador de estado de registro,remapeador de servicio, remapeador de mensaje de registro, remapeador Trace, remapeador Span |

Para obtener detalles sobre cada procesador, consulte [Processors][3].

### Pipelines anidados {#nested-pipelines}

Los Pipelines anidados son pipelines dentro de un pipeline. Utilice Pipelines anidados para dividir el procesamiento en dos pasos. Por ejemplo, primero utilice un filtro de alto nivel como el equipo y luego un segundo nivel de filtrado basado en la integración, el servicio o cualquier otra etiqueta o atributo.

Un pipeline puede contener Pipelines anidados y procesadores, mientras que un pipeline anidado solo puede contener procesadores.

{{< img src="logs/processing/pipelines/nested_pipeline.png" alt="Pipelines anidados" style="width:80%;">}}

Mueva un pipeline a otro pipeline para convertirlo en un pipeline anidado:

1. Pase el cursor sobre el pipeline que desea mover y haga clic en el icono {{< ui >}}Move to{{< /ui >}}.
1. Seleccione el pipeline al que desea mover el pipeline original. **Nota**: Los Pipelines que contienen Pipelines anidados solo se pueden mover a otra posición de nivel superior. No se pueden mover a otro pipeline.
1. Haga clic en {{< ui >}}Move{{< /ui >}}.

## Vista previa de los cambios en el pipeline {#preview-pipeline-changes}

Al crear o editar un pipeline o sus procesadores, puede obtener una vista previa de cómo afectan sus cambios a los registros antes de aplicarlos. La vista previa utiliza un seguimiento de las últimas líneas de sus registros en tiempo real, procesados con los cambios propuestos.

{{< img src="logs/processing/pipelines/pipeline_simulation.png" alt="La vista de simulación del pipeline que muestra los procesadores del pipeline a la izquierda y la diferencia de un registro seleccionado a la derecha" >}}

Para cada registro, compare sus estados anterior y posterior. Seleccione qué cambio comparar:

- **Your changes**: compara la versión implementada actual del pipeline con la versión que incluye sus cambios.
- **Entire pipeline**: compara el registro que ingresa al pipeline con el registro después de que se ejecuta todo el pipeline.

Para limitar la lista de registros, utilice el filtro de consulta o filtre por impacto:

- **All logs**: todos los registros del seguimiento de las últimas líneas en tiempo real.
- **Impacted logs**: solo los registros modificados por sus ediciones en esta sesión.
- **Not impacted logs**: solo los registros que sus ediciones dejan sin cambios.

## Administre sus Pipelines {#manage-your-pipelines}

Identifique cuándo se realizó el último cambio en un pipeline o procesador y qué usuario realizó el cambio utilizando la información de modificación del pipeline. Filtre sus Pipelines utilizando esta información de modificación, así como otras propiedades facetadas, como si el pipeline está habilitado o es de solo lectura.

{{< img src="logs/processing/pipelines/log_pipeline_management.png" alt="Cómo administrar sus Pipelines con búsqueda facetada, información de modificación de Pipelines y el modal de reordenamiento" style="width:50%;">}}

Reordene las Pipelines con precisión con la opción {{< ui >}}Move to{{< /ui >}} en el panel de opciones deslizante. Desplácese y haga clic en la posición exacta a la que desea mover el pipeline seleccionado utilizando el modal {{< ui >}}Move to{{< /ui >}}. Los Pipelines no se pueden mover a otros Pipelines de solo lectura. Los Pipelines que contienen Pipelines anidados solo se pueden mover a otras posiciones de nivel superior. No se pueden mover a otros Pipelines.

{{< img src="logs/processing/pipelines/log_pipeline_move_to.png" alt="Cómo reordenar sus Pipelines con precisión utilizando el modal de mover a" style="width:50%;">}}

Clone Pipelines para reutilizar reglas y procesadores existentes sin tener que empezar de cero. Cuando clona un pipeline, Datadog deshabilita automáticamente el pipeline que clonó. Haga clic en el interruptor para habilitar.

## Métricas de uso estimado {#estimated-usage-metrics}

Se muestran métricas de uso estimadas para cada pipeline. Esto muestra el volumen y la cantidad de registros que se ingieren y modifican mediante cada pipeline. Cada pipeline incluye un enlace al [Dashboard de uso estimado de registros][13] preconfigurado. Este Dashboard ofrece gráficos detallados de las métricas de uso del pipeline.

{{< img src="logs/processing/pipelines/log_pipeline_statistics.png" alt="Cómo visualizar rápidamente las métricas de uso de sus Pipelines" style="width:50%;">}}

<!-- vale Datadog.headings = NO -->
## Auto-Processing {#auto-processing}
<!-- vale Datadog.headings = YES -->

{{< site-region region="us5,gov,gov2" >}}
<div class="alert alert-warning">Auto-Processing no está disponible para su <a href="/getting_started/site">sitio de Datadog</a> seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Auto-Processing analiza los registros de su aplicación personalizada y extrae atributos principales, incluidos la marca de tiempo, el estado, el ID de traza y el ID de tramo. Le ayuda a buscar, filtrar y correlacionar registros sin configurar manualmente canalizaciones.

Auto-Processing solo maneja registros que no coinciden con el filtro de ninguna integración o canalización personalizada. Si un registro coincide con el filtro de una canalización, Auto-Processing no lo procesa, incluso si esa canalización no modifica el registro. Sus configuraciones de Pipelines existentes permanecen sin cambios.

<div class="alert alert-warning">Si el filtro de una canalización coincide con todos los registros (por ejemplo, <code>*</code>), Auto-Processing no procesa ningún registro en su organización. Para usar Auto-Processing, limite el filtro de esa canalización a los registros que necesita procesar.</div>

### Cómo se crean las entradas {#how-entries-are-created}

Datadog agrupa los registros admitidos en entradas de Auto-Processing. Cada entrada cubre un par de fuente y servicio. Por ejemplo, los registros con `source:storefront` y `service:catalog-api` forman una entrada. A medida que aparecen nuevos patrones de registro, Datadog actualiza las entradas para admitirlos sin cambiar la forma en que se parsean los patrones admitidos anteriormente. Los atributos ya extraídos conservan sus nombres, por lo que las facetas, los paneles y los monitores que los utilizan siguen funcionando.

Datadog crea una entrada para un nuevo par de fuente y servicio unos 15 minutos después de recibir los primeros registros para ese par. El par debe tener al menos 1 000 registros indexados en las últimas 24 horas. Los registros descartados por [filtros de exclusión][15] no cuentan para este umbral. Si el volumen está por debajo del umbral, Datadog vuelve a comprobarlo unas 12 horas después. Si el volumen sigue estando por debajo del umbral, Datadog no crea una entrada hasta que aparece un nuevo patrón de registro para ese par.

Cada organización puede tener hasta 100 entradas de Auto-Processing. Si su organización ya envía registros cuando activa Auto-Processing, Datadog crea entradas para hasta 100 pares de fuente y servicio. Datadog selecciona los pares que procesarían la mayor cantidad de registros. Después de eso, Datadog crea entradas para nuevos pares a medida que llegan sus registros, hasta que la organización tenga 100 entradas.

{{< img src="logs/processing/pipelines/auto_processing_list.png" alt="La pestaña Auto-Processing en la página Processing, que enumera las entradas por fuente y servicio con el número de atributos parseados, el uso y un interruptor de activación para cada entrada" style="width:100%;" >}}

### Active o desactive Auto-Processing {#turn-auto-processing-on-or-off}

Para las organizaciones creadas el 4 de noviembre de 2026 o después, Auto-Processing está activado de forma predeterminada y las nuevas entradas se habilitan automáticamente. Para las organizaciones creadas antes del 4 de noviembre de 2026, Auto-Processing está desactivado de forma predeterminada.

En la [página {{< ui >}}Processing{{< /ui >}}][8], seleccione la pestaña {{< ui >}}Auto-Processing{{< /ui >}} y utilice el interruptor de función para activar o desactivar Auto-Processing para su organización.

### Elija cómo se habilitan las nuevas entradas {#choose-how-new-entries-are-enabled}

En la pestaña {{< ui >}}Auto-Processing{{< /ui >}}, elija si las nuevas entradas se habilitan automáticamente:

- **Habilitar automáticamente nuevas entradas**: Las nuevas entradas se habilitan al crearse y comienzan a procesar los registros entrantes que coincidan.
- **Revisar nuevas entradas antes de habilitar**: Las nuevas entradas se deshabilitan al crearse. [Revise sus transformaciones](#review-transformations), luego habilite las que desee utilizar.

### Revisar transformaciones {#review-transformations}

1. En la pestaña {{< ui >}}Auto-Processing{{< /ui >}}, busque el par de fuente y servicio que desea revisar.
2. Haga clic en {{< ui >}}View Transformations{{< /ui >}}.
3. Haga clic en un patrón de registro.
4. Inspeccione los registros de ejemplo para comparar sus atributos originales y procesados.

### Habilitar o deshabilitar una entrada {#enable-or-disable-an-entry}

En la pestaña {{< ui >}}Auto-Processing{{< /ui >}}, use el interruptor de una entrada para habilitar o deshabilitar el procesamiento para ese par de fuente y servicio. Deshabilitar una entrada solo afecta a los registros futuros. Los registros que ya se procesaron no cambian.

### Cambiar a un pipeline manual {#switch-to-a-manual-pipeline}

Para personalizar el parseo o los nombres de los atributos, haga clic en {{< ui >}}Switch to manual pipeline{{< /ui >}} en la página {{< ui >}}View Transformations{{< /ui >}}. Datadog crea una canalización personalizada con el mismo filtro y procesadores, y elimina la entrada de Auto-Processing para ese par de fuente y servicio.

Después de cambiar:

- La canalización aparece en su lista de canalizaciones y analiza los registros de la misma manera. Los nombres de los atributos permanecen iguales, por lo que las facetas, los paneles y los monitores existentes siguen funcionando.
- Datadog ya no actualiza la canalización cuando aparecen nuevos patrones de registro. Usted gestiona su configuración a partir de ese momento.
- Debido a que el filtro de la canalización coincide con estos registros, Auto-Processing ya no los procesa.

Para volver a Auto-Processing, elimine la canalización manual. Datadog crea entonces una nueva entrada para ese par de fuente y servicio después de que sus registros cumplan con los [requisitos de creación de entradas](#how-entries-are-created). La nueva entrada se genera desde cero y no restaura su entrada anterior ni sus ediciones.

### Limitaciones {#limitations}

- Cada organización puede tener hasta 100 entradas de Auto-Processing. Datadog no procesa registros de pares de fuente y servicio que superen este límite. Para obtener más detalles, consulte [Cómo se crean las entradas](#how-entries-are-created).
- Es posible que algunos patrones de registro permanezcan sin parsear, incluso para un par de fuente y servicio que Auto-Processing ya cubre.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<br>
*Logging without Limits es una marca registrada de Datadog, Inc.

[1]: /es/logs/log_configuration/parsing/
[2]: /es/logs/log_collection/?tab=host#attributes-and-tags
[3]: /es/logs/log_configuration/processors/
[4]: /es/logs/explorer/facets/
[5]: https://app.datadoghq.com/logs/pipelines
[6]: /es/logs/log_configuration/processors/grok_parser/
[7]: /es/account_management/rbac/granular_access/
[8]: https://app.datadoghq.com/logs/pipelines
[9]: https://app.datadoghq.com/logs/pipelines/remapping
[10]: https://app.datadoghq.com/logs/pipelines/pipeline/library
[11]: /es/integrations/#cat-log-collection
[12]: /es/logs/log_configuration/parsing/?tab=matchers#parsing-dates
[13]: https://app.datadoghq.com/dash/integration/logs_estimated_usage
[14]: /es/api/latest/restriction-policies/
[15]: /es/logs/log_configuration/indexes/#exclusion-filters