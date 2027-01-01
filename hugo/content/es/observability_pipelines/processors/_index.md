---
aliases:
- /es/observability_pipelines/processors/tail_based_sampling/
description: Obtenga información sobre los procesadores disponibles para el parseo,
  la estructuración y el enriquecimiento de registros, métricas y trazas en Observability
  Pipelines.
disable_toc: false
further_reading:
- link: https://www.datadoghq.com/blog/rehydrate-archived-logs-with-observability-pipelines
  tag: Blog
  text: Rehidrata los registros archivados en cualquier SIEM o proveedor de registros
    con Observability Pipelines.
- link: https://www.datadoghq.com/blog/observability-pipelines-transform-and-enrich-logs/
  tag: blog
  text: Transforme y enriquezca sus registros con Datadog Observability Pipelines
title: Procesadores
---
## Descripción general {#overview}

<div class="alert alert-info">Los procesadores descritos en esta documentación son específicos para entornos de registro locales. Para realizar el parseo, estructurar y enriquecer registros basados en la nube, consulte la documentación de <a href="https://docs.datadoghq.com/logs/log_configuration/logs_to_metrics">Log Management</a>.</div>

Utilice los procesadores de Observability Pipelines para realizar el parseo, estructurar y enriquecer sus registros y métricas. Cuando crea una canalización en la UI, se agregan procesadores preseleccionados a su grupo de procesadores según la plantilla seleccionada. Puede agregar procesadores adicionales y eliminar cualquiera de los existentes según sus necesidades de procesamiento.

Los grupos de procesadores se ejecutan de arriba a abajo. El orden de los procesadores es importante porque cada procesador revisa los eventos, pero solo procesa los que coinciden con sus filtros. Para modificar el orden de los procesadores, utilice el controlador de arrastre en la esquina superior izquierda del procesador que desea mover.

**Nota**: Cada canvas de canalización tiene un límite de 25 grupos de procesadores y 150 procesadores en total.

## Procesadores {#processors}

Estos son los procesadores disponibles:

{{< tabs >}}
{{% tab "Registros" %}}

- [Add Environment Variables Processor][1]
- [Procesador Agregar nombre de servidor][2]
- [Custom Processor][3]
- [Deduplicate Processor][4]
- [Edit Fields Processor][5]
- [Procesador de tabla de enriquecimiento][6]
- [Filter Processor][7]
- [Procesador Generate Metrics][8]
- [Procesador Grok Parser][9]
- [Parse JSON Processor][10]
- [Parse XML Processor][11]
- [Quota Processor][12]
- [Reduce Processor][13]
- [Remap to OCSF Processor][14]
- [Sample Processor][15]
- [Sawmill Processor (Preview)][20]
- [Procesador Sensitive Data Scanner][16]
- [Spike Protection Processor (Preview)][21]
- [Split Array][17]
- [Etiquetas][18]
- [Throttle][19]

**Nota**: El procesador Generate Metrics y el procesador Quota con un destino de desbordamiento no están disponibles como [procesadores por fuente o compartidos](#per-source-and-shared-processors).

[1]: /es/observability_pipelines/processors/add_environment_variables/
[2]: /es/observability_pipelines/processors/add_hostname/
[3]: /es/observability_pipelines/processors/custom_processor/
[4]: /es/observability_pipelines/processors/dedupe/
[5]: /es/observability_pipelines/processors/edit_fields/
[6]: /es/observability_pipelines/processors/enrichment_table/
[7]: /es/observability_pipelines/processors/filter/
[8]: /es/observability_pipelines/processors/generate_metrics/
[9]: /es/observability_pipelines/processors/grok_parser/
[10]: /es/observability_pipelines/processors/parse_json/
[11]: /es/observability_pipelines/processors/parse_xml/
[12]: /es/observability_pipelines/processors/quota/
[13]: /es/observability_pipelines/processors/reduce/
[14]: /es/observability_pipelines/processors/remap_ocsf/
[15]: /es/observability_pipelines/processors/sample/
[16]: /es/observability_pipelines/processors/sensitive_data_scanner/
[17]: /es/observability_pipelines/processors/split_array/
[18]: /es/observability_pipelines/processors/tags/
[19]: /es/observability_pipelines/processors/throttle/
[20]: /es/observability_pipelines/processors/sawmill/
[21]: /es/observability_pipelines/processors/spike_protection/

{{% /tab %}}
{{% tab "Métricas" %}}

- [Aggregate][1]
- [Editar etiquetas][2]
- [Filter][3]
- [Lista de etiquetas permitidas/bloqueadas][4]
- [Control de cardinalidad de etiquetas][5]

[1]: /es/observability_pipelines/processors/aggregate/
[2]: /es/observability_pipelines/processors/edit_tags/
[3]: /es/observability_pipelines/processors/filter/
[4]: /es/observability_pipelines/processors/tag_allow_block_list/
[5]: /es/observability_pipelines/processors/tag_cardinality_control/

{{% /tab %}}
{{< /tabs >}}

## Procesadores por fuente y compartidos para múltiples fuentes {#per-source-and-shared-processors}

{{< callout url="#" btn_hidden="true" header="¡Únase a la vista previa!">}}
Los procesadores por fuente y compartidos están en Preview. Comuníquese con su administrador de cuenta para solicitar acceso.
{{< /callout >}}

Cuando tiene múltiples fuentes para una canalización, es posible que desee modificar eventos de fuentes específicas o de todas las fuentes antes de que el Worker los envíe a través de diferentes ramas, las cuales tienen sus propios grupos de procesadores. Al utilizar procesadores por fuente y compartidos, puede evitar tener que agregar los mismos procesadores al grupo de procesadores de cada rama.

Por ejemplo, la canalización de registros de la siguiente imagen tiene tres fuentes: Datadog Agent, Amazon Data Firehose y HTTP/S Client. El Worker envía todos los registros de esas fuentes a dos ramas diferentes.

{{< img src="observability_pipelines/processors/multiple_sources_branches.png" alt="Una canalización con tres fuentes y dos ramas que envían registros a Datadog, Datadog Archives y CrowdStrike NG-SIEM." style="width:100%;" >}}

Suponga que desea:

- Muestrear todos los registros de la fuente Datadog Agent
- Deduplicar registros de todas las fuentes

En lugar de agregar los mismos procesadores al grupo de procesadores de cada rama, agregue un procesador por fuente para Datadog Agent y un procesador compartido para deduplicar registros de todas las fuentes.

{{< img src="observability_pipelines/processors/per_source_shared_processors_tab.png" alt="El panel de la fuente Datadog Agent con los procesadores por fuente Sample y Tags, y un procesador compartido Dedupe." style="width:50%;" >}}

El Worker envía los registros a través de los procesadores por fuente primero, y luego a través de los procesadores compartidos.

{{< img src="observability_pipelines/processors/per_source_shared_processors_diagram.png" alt="Un diagrama que muestra los registros enviados desde tres fuentes a través de procesadores por fuente y compartidos, y luego a las ramas y destinos." style="width:100%;" >}}

Los siguientes no están disponibles como procesadores por fuente ni como procesadores compartidos:

- Procesador Generate Metrics
- Procesador Quota con un destino de desbordamiento
- Packs

**Nota**: Los grupos de procesadores por fuente y compartidos cuentan para el límite de 25 grupos de procesadores por canvas.

## Grupos de procesadores {#processor-groups}

<div class="alert alert-info">La configuración de una canalización con grupos de procesadores solo está disponible para las versiones 2.7 y posteriores de Worker.</div>

{{< img src="observability_pipelines/processors/processor_groups.png" alt="Una fuente Splunk HEC que envía registros a tres grupos de procesadores filtrados, luego a Microsoft Sentinel y a Splunk HEC." style="width:100%;" >}}

Puede organizar sus procesadores en grupos lógicos para ayudarle a administrarlos. Cada grupo de procesadores tiene un Group Filter para que esos procesadores solo se apliquen a eventos específicos. Por ejemplo, si desea que los procesadores del grupo solo procesen eventos provenientes de `vpc`, utilice el filtro de grupo `source:vpc`. También puede agregar filtros para cada procesador individual.

Los grupos de procesadores y los procesadores dentro de cada grupo se ejecutan de arriba hacia abajo. El orden de los procesadores es importante porque cada procesador revisa los eventos, pero solo procesa los que coinciden con sus filtros. Para cambiar el orden de los procesadores, utilice el controlador de arrastre en la esquina superior izquierda del procesador que desea mover.

**Nota**: Hay un límite de 25 grupos de procesadores por canvas de canalización. Por ejemplo, en una canalización dual-ship con dos destinos, el número combinado de grupos de procesadores en ambos destinos no puede exceder 25. Puede distribuir los grupos de cualquier forma, como 15 en un destino y 10 en el otro.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}