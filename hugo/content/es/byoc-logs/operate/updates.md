---
description: Aprenda cómo Datadog versiona, publica y recomienda implementar BYOC
  para las actualizaciones de Logs.
disable_toc: false
further_reading:
- link: /byoc-logs/release_notes/
  tag: Documentación
  text: Notas de la versión de BYOC para Logs
- link: /observability_pipelines/guide/upgrade_worker/
  tag: Documentación
  text: Actualice el Observability Pipelines Worker
- link: /byoc-logs/install/
  tag: Documentación
  text: Instale o actualice BYOC para Logs
title: Versiones y actualizaciones de BYOC para Logs
---
BYOC (Bring Your Own Cloud) para Logs incluye dos componentes implementados por el cliente:

- El motor de BYOC, distribuido a través del `datadog/cloudprem` chart de Helm
- El Observability Pipelines Worker (OPW)

Los componentes tienen versiones independientes. Cada versión de BYOC es un par de versiones validado, que consiste en una versión de cada componente y su correspondiente chart de Helm. Datadog recomienda implementar este par de versiones; otras combinaciones no están validadas como una versión de BYOC.

## Cadencia de versiones {#release-cadence}

Datadog publica al menos una versión del motor de BYOC por mes. Las versiones pueden publicarse con mayor frecuencia y las versiones de parche se publican según sea necesario. Cada versión del motor incluye el chart de Helm correspondiente y notas de la versión.

Una versión de BYOC se publica cuando el motor cambia o cuando Datadog agrega una actualización del OPW al par validado. Un componente puede permanecer sin cambios entre versiones.

## Control de versiones {#versioning}

Cada componente utiliza un número de versión `MAJOR.MINOR.PATCH`. El número de versión comunica el impacto esperado de una actualización:

| Tipo de versión | Impacto esperado |
|--------------|-----------------|
| **Mayor** | Contiene un cambio que rompe la compatibilidad o una migración obligatoria. Las notas de la versión proporcionan una ruta de actualización. |
| **Menor** | Agrega funciones o mejoras compatibles con versiones anteriores. |
| **Parche** | Agrega correcciones compatibles con versiones anteriores, actualizaciones de seguridad o mejoras incrementales. |

Las actualizaciones menores y de parche están diseñadas para mantener la compatibilidad con versiones anteriores. Datadog no garantiza que las correcciones se incorporen a versiones anteriores. Manténgase en la versión mayor más reciente y aplique las actualizaciones menores y de parche al menos una vez al mes.

## Comunicación de versiones {#release-communication}

Cada comunicación de una versión de BYOC incluye:

- La fecha de lanzamiento, el tipo de versión y el cronograma de actualización recomendado
- Cambios, correcciones, problemas conocidos e instrucciones de actualización específicas de la versión

La comunicación de la versión identifica el par de versiones en el siguiente formato:

| Componente | Versión |
|-----------|---------|
| Motor de BYOC | `<ENGINE_VERSION>` (`datadog/cloudprem` Helm chart `<ENGINE_CHART_VERSION>`) |
| OPW | `<OPW_VERSION>` (`datadog/observability-pipelines-worker` Helm chart `<OPW_CHART_VERSION>`) |

Utilice las versiones exactas enumeradas en la comunicación de la versión. Es posible que la versión de un componente o de un Helm chart no cambie en cada versión publicada.

## Congelaciones de producción {#production-freezes}

Usted controla cuándo se implementan las actualizaciones y puede mantener las versiones fijas durante una congelación de producción. Las actualizaciones rutinarias pueden esperar a una ventana de cambio aprobada. Para un problema de seguridad crítico, un riesgo de estabilidad o un defecto grave, Datadog podría recomendar aplicar una actualización durante la congelación. La comunicación de la versión identifica la urgencia y cualquier acción requerida.

## Planifique una actualización {#plan-an-update}

1. Utilice el par de versiones validado. Revise las notas de la versión para la versión de destino y cualquier versión que omita, incluidos los problemas conocidos, las versiones intermedias requeridas y las limitaciones de reversión.
2. Pruebe el tráfico de registros representativo, las reglas de procesamiento, la ingesta, las consultas, las integraciones y la supervisión en un entorno de preproducción. Verifique los procedimientos de copia de seguridad y recuperación antes de la actualización.
3. Siga las instrucciones específicas de la versión e implemente por etapas. Supervise el estado de los componentes, los errores y los retrasos en el procesamiento. Evite ejecutar versiones mixtas durante más tiempo del necesario.
4. Realice una reversión solo cuando las notas de la versión confirmen que es compatible. De lo contrario, comuníquese con [Datadog Support][1].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/help/