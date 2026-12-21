---
aliases:
- /es/observability_pipelines/processors/integration_pipelines/
description: Utilice el procesador Sawmill para aplicar las canalizaciones de integración
  predeterminadas de Datadog y las canalizaciones personalizadas en Observability
  Pipelines, y realice el parseo y la normalización de los registros antes de enviarlos
  a sus destinos.
disable_toc: false
products:
- icon: logs
  name: Registros
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Procesador Sawmill
---
{{< product-availability >}}

{{< callout url="#" btn_hidden="true" header="¡Únase a la vista previa!" >}}
El procesador Sawmill está en versión preliminar. Comuníquese con su administrador de cuenta para solicitar acceso.
{{< /callout >}}

## Descripción general {#overview}

El procesador Sawmill (anteriormente el procesador Integration Pipelines) lleva las canalizaciones de procesamiento de registros predeterminadas de Datadog a Observability Pipelines. Utilícelo para realizar el parseo y la normalización de registros de integraciones, como Apache y NGINX, antes de enviarlos a sus destinos. También puede importar sus canalizaciones personalizadas de Log Management a Observability Pipelines.

<div class="alert alert-warning">Datadog no recomienda utilizar este procesador al enviar registros al destino de Datadog Logs. Procesar registros tanto en el Worker como en Datadog duplica el trabajo y podría producir resultados contradictorios. Las canalizaciones de integración de Datadog Log Management se actualizan automáticamente y con mayor frecuencia que el catálogo del Worker. El destino de Datadog Logs también podría revertir parte del parseo y la normalización del procesador.</div>

El catálogo de canalizaciones de integración se actualiza a través de las versiones del Worker. Consulte [Actualizar el catálogo de canalizaciones de integración](#update-the-integration-pipelines-catalog) para obtener más información.

Para cada registro que coincida con el filtro del procesador:

1. El Worker normaliza y preprocesa el registro, independientemente de si coincide con una canalización de integración. Puede configurar el preprocesamiento para sus atributos de registro específicos. Consulte [Normalización común](#common-normalization) y [Opciones de preprocesamiento](#preprocessing-options) para obtener más información.
1. El Worker utiliza el `source` del registro normalizado para hacerlo coincidir con una canalización de integración, como `source:nginx` para la canalización de NGINX.
1. La canalización de integración realiza el parseo del registro, lo reasigna y lo enriquece. Los registros que no coinciden con una canalización omiten este paso.
1. Cada [canalización personalizada](#custom-pipelines) habilitada procesa el registro si este coincide con su filtro.
1. El Worker agrupa los atributos que no son [atributos reservados](/logs/log_configuration/attributes_naming_convention/#reserved-attributes) bajo `attributes`.

{{< img src="observability_pipelines/processors/sawmill_panel.png" alt="La pestaña Integration Pipelines del panel Manage Sawmill, que enumera las canalizaciones habilitadas y sus filtros de fuente." style="width:100%;" >}}

**Notas**:

- Datadog recomienda encarecidamente utilizar este procesador para realizar el parseo y la normalización de los registros al enviarlos a los destinos de Datadog Archives.
- Habilitar una canalización de integración no significa que el Worker envíe todos los registros a través de ella. El atributo de registro `source` o `ddsource`, como `source:nginx`, determina si un registro coincide con una canalización de integración. Asegúrese de que sus registros tengan uno de esos atributos.
    - Los registros del Datadog Agent enviados al Worker ya tienen `ddsource` agregado.
- Las canalizaciones de integración no admiten el procesador GeoIP.
- El catálogo de canalizaciones de integración incluye solo las canalizaciones listas para usar que vienen incluidas con el Worker. Para importar canalizaciones personalizadas de Log Management a Observability Pipelines, consulte [Canalizaciones personalizadas](#custom-pipelines).

## Configuración {#setup}

Para configurar un procesador Sawmill:

1. Defina una consulta de filtro para seleccionar los registros que ingresan al procesador. Consulte [Sintaxis de búsqueda][1] para obtener más información.
    - Solo los registros que coinciden se normalizan y procesan.
    - Todos los registros, independientemente de si coinciden con la consulta de filtro, se envían al siguiente paso de la canalización.
1. (Opcional) Haga clic en {{< ui >}}Normalization & Preprocessing{{< /ui >}} para configurar las asignaciones de atributos reservados que el Worker utiliza para el preprocesamiento. Consulte [Opciones de preprocesamiento](#preprocessing-options) para obtener más información.
1. Haga clic en {{< ui >}}Edit{{< /ui >}} en la fila {{< ui >}}Integration Pipelines{{< /ui >}} para ver una lista de las canalizaciones de integración que se han habilitado o deshabilitado.
1. En el panel {{< ui >}}Manage Sawmill{{< /ui >}}, habilite o deshabilite las canalizaciones de integración. Cuando se selecciona el botón {{< ui >}}Enabled{{< /ui >}}, la lista muestra todas las canalizaciones de integración habilitadas.
    {{< img src="observability_pipelines/processors/integration_pipelines_enabled_disabled.png" alt="Panel Manage Sawmill con el interruptor Enabled y Disabled resaltado." style="width:100%;" >}}
    - To enable integration pipelines:
      1. Click {{< ui >}}Disabled{{< /ui >}} to see the list of disabled pipelines.
      1. Select the checkboxes for the pipelines you want to enable.
      1. Click {{< ui >}}Enable Selected{{< /ui >}}.
    - To disable integration pipelines:
      1. Click {{< ui >}}Enabled{{< /ui >}} to see the list of enabled pipelines.
      1. Select the checkboxes for the pipelines you want to disable.
      1. Click {{< ui >}}Disable Selected{{< /ui >}}.
1. (Opcional) Haga clic en {{< ui >}}Edit{{< /ui >}} en la fila {{< ui >}}Custom Pipelines{{< /ui >}} para importar y administrar canalizaciones personalizadas. Consulte [Canalizaciones personalizadas](#custom-pipelines) para obtener más información.
1. Haga clic en {{< ui >}}Save{{< /ui >}}.
1. Si realizó cambios en las canalizaciones de integración o en las canalizaciones personalizadas, vuelva a implementar su canalización de Observability Pipelines para que los cambios surtan efecto.

### Opciones de preprocesamiento {#preprocessing-options}

El preprocesamiento asigna atributos de registro a atributos reservados. Cada atributo reservado tiene una lista ordenada de atributos de registro que se deben verificar, y el Worker utiliza el valor del primer atributo coincidente en la lista. Puede agregar más atributos de registro a cada lista en la configuración de {{< ui >}}Normalization & Preprocessing{{< /ui >}}.

Por ejemplo, si agrega `custom_host` antes de `hostname` en la lista para el atributo reservado `host`, el Worker verificará `custom_host` primero. Borrar una lista deshabilita el remapeo para ese atributo reservado.

**Nota**: Si `status` no está configurado, se establece de forma predeterminada en `info`, incluso cuando la lista para `status` está vacía.

| Atributo reservado | Atributos de registro predeterminados, en orden                                                                                |
| ------------------ | --------------------------------------------------------------------------------------------------------------- |
| `timestamp`        | `@timestamp`, `timestamp`, `_timestamp`, `Timestamp`, `eventTime`, `date`, `published_date`, `syslog.timestamp` |
| `host`             | `host`, `hostname`, `syslog.hostname`                                                                           |
| `message`          | `message`, `msg`, `log`                                                                                         |
| `service`          | `service`, `syslog.appname`, `dd.service`                                                                       |
| `status`           | `status`, `severity`, `level`, `syslog.severity`                                                                |
| `trace_id`         | `dd.trace_id`, `contextMap.dd.trace_id`, `named_tags.dd.trace_id`, `trace_id`                                   |
| `span_id`          | `dd.span_id`, `contextMap.dd.span_id`, `named_tags.dd.span_id`, `span_id`                                       |

## Canalizaciones personalizadas {#custom-pipelines}

Puede importar canalizaciones personalizadas creadas en [Log Management][3] al procesador Sawmill para procesar sus registros. El procesador primero comprueba si los registros coinciden con los filtros de las canalizaciones de integración y luego comprueba si coinciden con los filtros de las canalizaciones personalizadas.

Las canalizaciones personalizadas se ejecutan en el orden en que aparecen en la pestaña {{< ui >}}Custom Pipelines{{< /ui >}}, de arriba a abajo. Cada registro se procesa en todas las canalizaciones personalizadas habilitadas con cuyos filtros coincide, incluso si ya se procesó en una canalización de integración.

**Nota**: Las canalizaciones personalizadas requieren la versión 2.25.0 o posterior de Worker. Actualice todos los Workers en la canalización antes de implementar canalizaciones personalizadas.

<div class="alert alert-warning">El Worker no admite analizadores GeoIP, búsquedas en Reference Table ni procesadores de inteligencia de amenazas. La importación de una canalización elimina cualquier procesador no admitido de la copia importada. El modal de importación muestra cuántos procesadores no admitidos tiene cada canalización.</div>

### Importar canalizaciones desde Log Management {#import-pipelines-from-log-management}

1. En el procesador Sawmill, haga clic en {{< ui >}}Edit{{< /ui >}} en la fila {{< ui >}}Custom Pipelines{{< /ui >}}.
1. Haga clic en {{< ui >}}Import Pipelines{{< /ui >}}.
1. En el modal {{< ui >}}Import Custom Pipelines{{< /ui >}}, seleccione las canalizaciones de Log Management que desea importar. Puede buscar canalizaciones por nombre, ID o filtro. El interruptor de cada canalización refleja si la canalización está habilitada o deshabilitada en Log Management.
    {{< img src="observability_pipelines/processors/integration_pipelines_import_custom_pipelines.png" alt="El modal Import Custom Pipelines enumera las canalizaciones de Log Management y muestra tres canalizaciones seleccionadas para importar." style="width:100%;" >}}
1. Haga clic en {{< ui >}}Import{{< /ui >}}.
1. Haga clic en {{< ui >}}Save{{< /ui >}} y, luego, vuelva a implementar su canalización de registros.

**Notas**:

- La importación de una canalización personalizada crea una copia en el procesador. Los cambios posteriores en la canalización personalizada en Log Management no se sincronizan. Para aplicar los cambios, importe la canalización personalizada nuevamente y vuelva a implementar su canalización de registros.
- Eliminar una canalización personalizada del procesador no afecta a la canalización original en Log Management.
- Una canalización personalizada importada mantiene su estado habilitado o deshabilitado de Log Management.
- Una canalización personalizada importada mantiene el ID que tiene en Log Management. Importar la misma canalización de nuevo sobrescribe la canalización personalizada existente, incluidos su nombre, filtro, estado habilitado y procesadores.
- A una canalización personalizada clonada se le asigna un nuevo ID, por lo que importar la canalización original de nuevo no sobrescribe el clon.
- A una canalización personalizada sin filtro en Log Management se le asigna el filtro `*`, que coincide con todos los registros.

### Administrar canalizaciones personalizadas {#manage-custom-pipelines}

En la pestaña {{< ui >}}Custom Pipelines{{< /ui >}}, puede:

- Habilitar o deshabilitar canalizaciones personalizadas. Use el interruptor {{< ui >}}Enabled{{< /ui >}} y {{< ui >}}Disabled{{< /ui >}} para cambiar entre las listas.
- Arrastre las canalizaciones para cambiar el orden en el que se ejecutan.
- Edite el nombre y la consulta de filtro de una canalización. Los procesadores no se pueden editar en Observability Pipelines. Para cambiarlos, edite la canalización en Log Management e impórtela de nuevo.
- Clone o elimine una canalización.

Después de realizar cambios, haga clic en {{< ui >}}Save{{< /ui >}} y luego vuelva a implementar su canalización de registros para que los cambios surtan efecto.

{{< img src="observability_pipelines/processors/sawmill_custom_pipelines_tab.png" alt="La pestaña Custom Pipelines del panel Manage Sawmill, que enumera dos canalizaciones personalizadas habilitadas con controles para reordenarlas." style="width:100%;" >}}

## Dimensionamiento de CPU {#cpu-sizing}

El procesador Sawmill consume muchos recursos de CPU. Use **10.000 eventos por segundo por CPU virtual (vCPU)** como una estimación inicial conservadora, luego dimensione los Workers usando registros de muestra y canalizaciones habilitadas.

El uso de CPU depende de:

- La proporción de registros que coinciden con una canalización de integración habilitada.
- La cantidad de procesamiento requerida por la canalización de integración. Por ejemplo, los analizadores Grok, User-Agent y URL normalmente requieren más procesamiento que los remappers.
- La sobrecarga de procesamiento de normalizar cada registro que coincide con el filtro del procesador, incluidos los registros sin una canalización de integración coincidente.

Habilitar más canalizaciones de integración no aumenta necesariamente la sobrecarga de procesamiento por evento porque el Worker enruta cada registro según su atributo `source` o `ddsource`. No envía registros a través de todas las canalizaciones de integración habilitadas. Utilice el filtro del procesador para dirigirse a registros específicos cuando sea apropiado y deje margen de CPU para picos de tráfico.

## Normalización común {#common-normalization}

El Worker normaliza cada registro que coincide con el filtro del procesador, incluso si el registro no coincide con una canalización de integración. El proceso de normalización:

- Analiza objetos JSON en `message` y extrae sus campos. Por ejemplo, este registro:
  ```json
  {
    "message": "{\"message\":\"request complete\",\"http.status_code\":200}"
  }
  ```
  se normaliza a:
  ```json
  {
    "message": "request complete",
    "attributes": {
      "http": {
        "status_code": 200
      }
    }
  }
  ```
    In this example, the Worker:
    - Parses the JSON in `message`.
    - Expands the dotted key `http.status_code` into a nested object.
    - Moves the non-reserved `http` attribute under `attributes`.
- Asigna atributos de registro a atributos reservados como `timestamp`, `host`, `service`, `message`, `status`, `trace_id` y `span_id`. Por ejemplo, `hostname` puede completar `host`, y `level` puede completar `status`. Consulte [Opciones de preprocesamiento](#preprocessing-options) para obtener más información.
- Resuelve la fuente del registro antes de seleccionar una canalización de integración.

## Actualice el catálogo de canalizaciones de integración {#update-the-integration-pipelines-catalog}

El catálogo de canalizaciones de integración del Worker se actualiza solo a través de nuevas versiones del Worker. Debe actualizar su Worker para recibir actualizaciones del catálogo.

Todas las canalizaciones de integración disponibles están habilitadas de forma predeterminada cuando agrega e implementa por primera vez un procesador Sawmill. Sin embargo, las canalizaciones de integración introducidas en versiones posteriores del Worker **no** se habilitan automáticamente para los procesadores existentes. Debe habilitarlas manualmente.

## Métricas de salud {#health-metrics}

Consulte [Métricas del búfer del procesador][2] para obtener más información sobre las métricas emitidas por todos los procesadores. Para filtrar o agrupar por este procesador, use `component_type:integration_pipelines`.

### Métricas de Sawmill {#sawmill-metrics}

El procesador Sawmill emite las siguientes métricas para cada canalización de integración y canalización personalizada.

Eventos ingeridos
: **Métrica**: `pipelines.sawmill_ingested_events_total`
: **Descripción**: La cantidad de eventos procesados por una canalización.

Bytes de eventos ingeridos
: **Métrica**: `pipelines.sawmill_ingested_event_bytes_total`
: **Descripción**: El tamaño en bytes de los eventos procesados por una canalización. El tamaño se mide cuando el evento entra al procesador, antes del preprocesamiento.

Además de las [etiquetas de componente][4], las métricas de Sawmill tienen las siguientes etiquetas:

- `sawmill_pipeline_id`: El ID de la canalización de integración, como `apache`, o de la canalización personalizada. **Nota**: Los valores de las etiquetas están en minúsculas, así que filtre por IDs en minúsculas.
- `sawmill_pipeline_name`: El nombre de la canalización, cuando tiene uno.
- `is_transformed`: `true` si la canalización modificó el evento, `false` de lo contrario.
    - Use `is_transformed:true` para ver los eventos o bytes que modificó una canalización. Compare el valor con el total para ver qué cantidad de datos está procesando la canalización.

Por ejemplo, use la siguiente consulta en [Metrics Explorer][5] o en un [gráfico de panel][6] para ver la cantidad de eventos que modificó cada canalización de integración o canalización personalizada en un procesador Sawmill:

```text
sum:pipelines.sawmill_ingested_events_total{component_id:<COMPONENT_ID>, is_transformed:true} by {sawmill_pipeline_id}.as_count()
```
Reemplace los siguientes marcadores de posición `<COMPONENT_ID>` con el ID del procesador de Sawmill.


[1]: /es/observability_pipelines/search_syntax/logs/
[2]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/?tab=processors#buffer
[3]: /es/logs/log_configuration/pipelines/
[4]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[5]: /es/metrics/explorer/
[6]: /es/dashboards/widgets/types/