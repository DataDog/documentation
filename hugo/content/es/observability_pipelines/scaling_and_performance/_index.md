---
description: Encuentre enlaces a documentación sobre temas como la ejecución de múltiples
  canalizaciones en un servidor, el almacenamiento en búfer y la contrapresión, y
  las mejores prácticas para escalar los Workers de Observability Pipelines.
disable_toc: false
title: Escalabilidad y rendimiento
---
A medida que escala su arquitectura de Observability Pipelines para cubrir sus diferentes casos de uso:

- Si desea ejecutar múltiples canalizaciones en un servidor para poder enviar datos desde diferentes fuentes, siga las instrucciones en [Ejecutar múltiples Pipelines en un servidor][1].
- Observability Pipelines utiliza señales de contrapresión y almacenamiento en búfer para manejar situaciones en las que el sistema no puede procesar eventos inmediatamente después de recibirlos. Consulte [Almacenamiento en búfer y contrapresión][2] para obtener más información.
- Si ejecuta el Worker en Kubernetes con búferes de disco, consulte [Configurar búferes de disco duraderos en Kubernetes][4] para dimensionar volúmenes persistentes, configurar el apagado ordenado y manejar eventos almacenados en búfer cuando se reduce la cantidad de Workers.
- Cuando escala los Workers de Observability Pipelines, cada Worker opera de forma independiente. Consulte [Prácticas recomendadas para escalar Pipelines][3] para conocer la arquitectura de agregador recomendada.

[1]: /es/observability_pipelines/configuration/install_the_worker/run_multiple_pipelines_on_a_host/
[2]: /es/observability_pipelines/scaling_and_performance/buffering_and_backpressure/
[3]: /es/observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/
[4]: /es/observability_pipelines/guide/configure_durable_disk_buffers_on_kubernetes/