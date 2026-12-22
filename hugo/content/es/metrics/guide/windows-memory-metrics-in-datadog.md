---
description: Comprenda las métricas de memoria de Windows y cómo se corresponden con
  las métricas del sistema de Datadog, Live Processes y los contadores de rendimiento
  de Windows.
further_reading:
- link: /metrics/summary/
  tag: Documentación
  text: Catálogo de métricas
- link: /metrics/explorer/
  tag: Documentación
  text: Metrics Explorer
- link: /infrastructure/process/
  tag: Documentación
  text: Live Processes
- link: /integrations/windows_performance_counters/
  tag: Documentación
  text: Integración de contadores de rendimiento de Windows
- link: /agent/basic_agent_usage/windows/
  tag: Documentación
  text: Uso básico de Agent para Windows
title: Métricas de memoria de Windows en Datadog
---
## Descripción general {#overview}

Windows ofrece múltiples métricas de memoria que sirven para diferentes propósitos de monitoreo, desde el seguimiento del uso de RAM física hasta la comprensión de la asignación de memoria virtual y los cargos de confirmación.

Utilice esta guía para:
- Comprenda las diferencias clave entre la memoria física, la memoria virtual, el cargo de confirmación y el límite de confirmación
- Identifique qué métricas de Datadog corresponden a conceptos específicos de memoria de Windows
- Encuentre las métricas equivalentes en las herramientas de monitoreo de Datadog y los contadores de rendimiento nativos de Windows
- Seleccione las métricas adecuadas para sus necesidades de monitoreo específicas

Para obtener contexto adicional sobre la arquitectura de memoria de Windows, consulte la documentación de Microsoft sobre [información del rendimiento de la memoria][1].

## Términos clave {#key-terms}

Memoria física
: RAM física real que está en uso. A veces también llamada "conjunto de trabajo" o RSS.

Cargo de confirmación
: Total de toda la memoria que debe estar respaldada por la RAM o los archivos de paginación. A veces también llamado "bytes privados".

Límite de confirmación
: El cargo de confirmación máximo de todo el sistema es la suma de la capacidad de los archivos de paginación y la memoria RAM física.

Memoria virtual
: Cantidad de espacio de direcciones virtuales que utiliza un proceso. Dado que las direcciones virtuales se pueden reservar sin ocupar realmente memoria, este valor puede ser enorme y, a menudo, no es representativo de cuánta memoria se está utilizando realmente.

**Nota**: Windows puede alcanzar una condición de falta de memoria al agotar la memoria física o al alcanzar el límite de confirmación. Es útil monitorear ambos.

## Correspondencia de métricas: principales tipos de memoria y fuentes de monitoreo {#metric-mapping-key-memory-types-to-monitoring-sources}

La siguiente tabla muestra qué métricas de Datadog utilizar para monitorear tipos específicos de memoria de Windows. Por ejemplo, para monitorear el uso de RAM física, utilice `system.mem.total`, `system.mem.usable` o `system.processes.mem.rss`. Para realizar un seguimiento del cargo de confirmación (bytes privados), utilice `system.mem.committed` o `system.processes.mem.vms`.

Utilice las columnas de métricas de Live Processes y los contadores de rendimiento nativos de Windows para realizar referencias cruzadas de datos al solucionar problemas o establecer correlaciones entre diferentes herramientas de monitoreo.

| Tipo de memoria | Métrica del sistema de Datadog | Métrica de Live Processes | Contador de rendimiento de Windows |
| :---- | :---- | :---- | :---- | :---- |
| Memoria física | `system.mem.total` `system.mem.usable` `system.mem.pct_usable` `system.mem.used` `system.mem.shared` `system.processes.mem.rss` | RSS Memory RSS Memory % | `\Memory\Available Bytes` `\Process()\Working Set` `\Process()\Working Set - Private` |
| Cargo de confirmación | `system.mem.pagefile.*` `system.swap.*` `system.mem.committed` `system.processes.mem.vms` | N/A | `\Memory\Committed Bytes` `\Process()\Private Bytes` |
| Límite de confirmación | `system.mem.pagefile.total` `system.swap.total` | N/A | `\Memory\Commit Limit` |
| Memoria virtual |  | Memoria virtual | `\Process()\Virtual Bytes` |

### Ejemplo: Windows Process Explorer {#example-windows-process-explorer}

Las siguientes capturas de pantalla muestran cómo los valores de memoria que se muestran en Windows Process Explorer corresponden a las métricas de la tabla anterior. Las columnas resaltadas en Process Explorer muestran las métricas de Working Set (memoria física), Private Bytes (cargo de confirmación) y Virtual Size que se corresponden con las métricas del sistema y la vista de Live Processes de Datadog.

{{< img src="metrics/guide/windows_memory_metrics_in_datadog/windows_process_explorer.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="Windows Process Explorer con las propiedades de agent.exe expandidas" caption="El valor de Private Bytes se asigna a system.processes.mem.vms, y el valor de Working Set se asigna a system.processes.mem.rss" >}}

{{< img src="metrics/guide/windows_memory_metrics_in_datadog/windows_system_information.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="La pestaña Memory del panel System Information. En Commit Charge, el valor Current se asigna a system.mem.pagefile.used y system.swap.used, y el valor Limit se asigna a system.swap.total y system.mem.pagefile. En Physical Memory, el valor Total se asigna a system.mem.total, el valor Available se asigna a system.mem.available y el valor Cache WS se asigna a system.mem.cached" >}}

## Cómo entender los nombres de las métricas del archivo de paginación {#understanding-pagefile-metric-names}

En Windows, el archivo de paginación y la memoria de intercambio se consideran lo mismo, por lo que las métricas `system.swap.*` y `system.mem.pagefile.*` informan el mismo valor. 

Es importante entender qué miden realmente las métricas `system.mem.pagefile.*`. Datadog Agent recopila estas métricas de la [estructura MEMORYSTATUS][2] de Windows, que las define como:

* `dwTotalPageFile`: El tamaño actual del límite de memoria confirmada, en bytes. Esto es la memoria física más el tamaño del archivo de paginación, menos una pequeña sobrecarga.  
* `dwAvailPageFile`: La cantidad máxima de memoria que el proceso actual puede confirmar, en bytes. Este valor debe ser menor que la confirmación disponible en todo el sistema. Para calcular este valor, llame a [GetPerformanceInfo][3] y reste el valor de **CommitTotal** de **CommitLimit**.

Según estas definiciones, las métricas `system.mem.pagefile.*` miden la memoria confirmada (cargo de confirmación y límite de confirmación), no el tamaño del archivo de paginación en sí. Datadog conserva la convención de nomenclatura de la API de Windows por coherencia.

Lo que mide cada métrica:

* `system.mem.pagefile.total` = Límite de confirmación (el cargo de confirmación máximo, no el tamaño del archivo de paginación)  
* `system.mem.pagefile.used` = Cargo de confirmación actual (memoria confirmada por todos los procesos, no el uso del archivo de paginación)  
* `system.mem.pagefile.free` = Confirmación disponible (capacidad de confirmación restante, no espacio libre en el archivo de paginación)

## Métricas del archivo de paginación por versión de Agent {#paging-file-metrics-by-agent-version}

{{< tabs >}}
{{% tab "Agent 7.76 y versiones posteriores (recomendado)" %}}

**Datadog recomienda actualizar a la versión 7.76 de Agent o posterior** para acceder a métricas de archivo de paginación más claras y con nombres más precisos. A diferencia de las métricas `system.mem.pagefile.*` (que en realidad miden el cargo de confirmación), estas métricas monitorean directamente el uso de su pagefile.sys.

Las versiones `7.76` de Agent y posteriores tienen las siguientes métricas disponibles para monitorear el uso del archivo de paginación (pagefile.sys):

| Métrica | Descripción |
| :---- | :---- |
| `system.paging.total` | La cantidad total de espacio asignado al archivo de paginación, en bytes. |
| `system.paging.used` | La cantidad de espacio utilizado del archivo de paginación, en bytes |
| `system.paging.pct_free` | El porcentaje del archivo de paginación que no se utiliza. |
| `system.paging.free` | La cantidad de espacio sin utilizar del archivo de paginación, en bytes. |

{{% /tab %}}
{{% tab "Agent 7.75 y versiones anteriores" %}}

Si está utilizando una versión de Agent anterior a la 7.76, el tamaño total de todos los archivos de paginación (pagefile.sys) se puede calcular con la siguiente fórmula (abra [Metric Explorer][4] para probarla):

```
system.mem.pagefile.total - system.mem.total
```

Los siguientes contadores de rendimiento también se pueden recopilar a través de la integración de contadores de rendimiento de Windows:

* `\Paging File()% Usage`   
* `\Paging File()% Usage Peak`

[4]: https://app.datadoghq.com/metric/explorer?graph_layout=stacked&split_mode=single&state=H4sIAAAAAAAACl2RXYrDMAyE76LHxZSk7bbUV1mKMbGcCvyTWk4hDbn7oqTtwr5Jw-fRSJ7hgYUpJ9Cwb_ZH07amaUFBX-xwY9A_Mzj0lKiu0AyVakDQAGorDdNT-vb0UWygXgwD-iriNAhQKSJjIWRQUPA-ItdtQEEecmI0Ppdo63_2Pm6VoMlG8RJpkpjOVms4j6UTOWIt1L3fTKDBPnrNE1eMu24YdyNjmb8WWK4KZNgY7Ob7av6sl-tyXQTjIVA1jiImuZPgH7XLyVO_GgSKVEG3jQLOpcqlcnFYQIND7mD1krV8WVeYgasVrj2fm_3hdDgf28O3AkzurV0uL62gL8g3E7OTLTmQo9SDgsGOjA60t4FxUeApVCyviJ_I5kFP8_6EPATiCssvmYyBFvkBAAA&paused=false#N4Ig7glgJg5gpgFxALlAGwIYE8D2BXJVEADxQEYAaELcqyKBAC1pEbghkcLIF8qo4AMwgA7CAgg4RKUAiwAHOChASAtnADOcAE4RNIKtrgBHPJoQaUAbVBGN8qVoD6gnNtUZCKiOq279VKY6epbINiAiGOrKQdpYZAYgUJ4YThr42gDGSsgg6gi6mZaBZnHKGABuMMgaWBoIcKoAdOrN8hjwwmhwTQg4CBhowABUPCB8oJHRubFYAEyJyQNpGdnK+YXFILPlVTV1Dc2tvf2DI2M8ALpUru54mKHht6r3GDGl8QAEALSfswtXKj1LDdGQgdrdBANZRQHAwJyZB4aCCZRJoURwJxyRTKdLoqBojFOehMZQiNweNDjfgQeyYLBYhQ5EDokRKK48PggOniADCUmEMBQInuaB4QA
{{% /tab %}}
{{< /tabs >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://learn.microsoft.com/windows/win32/memory/memory-performance-information
[2]: https://learn.microsoft.com/windows/win32/api/winbase/ns-winbase-memorystatus
[3]: https://learn.microsoft.com/windows/win32/api/psapi/nf-psapi-getperformanceinfo