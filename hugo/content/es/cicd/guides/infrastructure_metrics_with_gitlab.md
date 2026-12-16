---
aliases:
- /es/continuous_integration/guides/infrastructure_metrics_with_gitlab/
description: Aprenda a correlacionar las métricas de infraestructura con las ejecuciones
  de sus trabajos de GitLab Autoscale.
further_reading:
- link: /continuous_integration/pipelines/gitlab
  tag: Documentación
  text: Configure CI Visibility en una canalización de GitLab
- link: /continuous_integration/search/#pipeline-details-and-executions
  tag: Documentación
  text: Aprenda a buscar y administrar las ejecuciones de sus canalizaciones
title: Correlacione las métricas de infraestructura con los trabajos de GitLab en
  Datadog
---
<div class="alert alert-info">Este método solo se aplica a los runners que utilizan los ejecutores "Instance" o "Docker Autoscaler".</div>

## Descripción general {#overview}

Cuando hace clic en un trabajo de GitLab en el [CI Visibility Explorer][9], puede acceder a una pestaña **Infrastructure** con información sobre el servidor, el sistema, las etiquetas del servidor, las métricas del servidor y más.

{{< img src="continuous_integration/infrastructure_tab.png" alt="La pestaña Infrastructure que muestra información sobre un servidor y su sistema, junto con métricas del servidor como el uso de CPU y los promedios de carga." style="width:100%;">}}

Esta guía explica cómo correlacionar las métricas de infraestructura con sus trabajos de GitLab si utiliza ejecutores de GitLab “Instance” o “Docker Autoscaler” y [CI Visibility][1].

## Requisitos previos {#prerequisites}

El Datadog Agent debe estar instalado en las máquinas virtuales (VM) donde se ejecutarán los trabajos de GitLab. No se trata del entorno donde se ejecutan la [instancia de GitLab][2] o el ejecutor [Docker Autoscaler][3], sino de las VM que se crean con el complemento fleeting.

## Asegúrese de que el Datadog Agent esté instalado en sus instancias {#ensure-that-the-datadog-agent-is-installed-in-your-instances}

Si utiliza un [AWS Autoscaling Group][4], debe asegurarse de que la imagen de máquina configurada en la plantilla se inicie con el [Datadog Agent][5].

Para probar que ha realizado este paso correctamente, puede intentar ejecutar un trabajo y debería ver aparecer el servidor en la [página Infrastructure List][6].

Si utiliza AWS, asegúrese de que el nombre del servidor tenga el formato `“i-xxxxx”`. Si este no es el caso, debe verificar que su instancia sea compatible con IMDSv1. Para obtener más información, consulte la [documentación oficial de AWS][7].

Puede configurar esto dentro de la plantilla de su AWS Autoscaling Group. El Datadog Agent utiliza el punto de conexión del servicio de metadatos para resolver el nombre del servidor.

## Configure CI Visibility y la recopilación de registros para sus trabajos de GitLab {#set-up-ci-visibility-and-log-collection-for-your-gitlab-jobs}

Para obtener instrucciones sobre cómo configurar CI Visibility para sus trabajos de GitLab, consulte [Configure Pipeline Visibility en una canalización de GitLab][1].

Para probar que ha realizado la configuración correctamente, puede intentar ejecutar una canalización de GitLab y verificar si aparece en la [página **Executions**][8].

Debe habilitar la recopilación de registros de trabajos. Puede verificar si Datadog está recibiendo los registros correctamente haciendo clic en la pestaña Logs de la ejecución de su canalización. Asegúrese de que los registros de trabajo de GitLab estén indexados e incluyan mensajes en la forma `Instance <hostname> connected`. Los usuarios también necesitan [acceso de lectura a registros][11] para ver la pestaña Infrastructure. Los registros de trabajo de GitLab incluyen las etiquetas `datadog.product:cipipeline` y `source:gitlab`, que puede usar en los filtros de [Log Indexes][10].

Después de completar estos pasos, sus trabajos de GitLab deberían estar correlacionados con las métricas de infraestructura. La correlación es por trabajo y no por canalización, ya que diferentes trabajos pueden ejecutarse en diferentes servidores. La pestaña **Infrastructure** aparece después de que el trabajo finaliza y Datadog recibe los registros de ese trabajo.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/continuous_integration/pipelines/gitlab
[2]: https://docs.gitlab.com/runner/executors/instance.html
[3]: https://docs.gitlab.com/runner/executors/docker_autoscaler.html
[4]: https://docs.aws.amazon.com/autoscaling/ec2/userguide/auto-scaling-groups.html
[5]: /es/agent/
[6]: https://app.datadoghq.com/infrastructure
[7]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html
[8]: https://app.datadoghq.com/ci/pipeline-executions
[9]: /es/continuous_integration/explorer/?tab=pipelineexecutions
[10]: /es/logs/indexes/
[11]: /es/logs/guide/logs-rbac/