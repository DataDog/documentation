---
aliases:
- /es/continuous_integration/setup_pipelines/circleci
- /es/continuous_integration/pipelines/circleci/
further_reading:
- link: /cicd/ci_visibility/
  tag: Documentación
  text: Explore los resultados de la ejecución del pipeline y su rendimiento
- link: /cicd/ci_visibility/custom_commands/
  tag: Documentación
  text: Extienda Pipeline Visibility mediante el rastreo de comandos individuales
- link: /cicd/troubleshooting/pipelines/
  tag: Documentación
  text: Solución de problemas de CI Visibility
- link: /cicd/ci_visibility/custom_tags_and_measures/
  tag: Documentación
  text: Amplíe Pipeline Visibility añadiendo etiquetas y métricas personalizadas
- link: https://www.datadoghq.com/blog/circleci-monitoring-datadog/
  tag: Blog
  text: Monitoree su entorno de CircleCI con Datadog
title: Configuración de CircleCI para CI Visibility
---
## Descripción general {#overview}

[CircleCI][1] es una plataforma de integración y entrega continua que permite a los equipos compilar, probar e implementar software a escala.

Configure CI Visibility para CircleCI a fin de optimizar el rendimiento de sus pipelines, mejorar la colaboración entre equipos y garantizar procesos de compilación consistentes y conformes.

### Compatibilidad {#compatibility}

| Pipeline Visibility | Plataforma | Definición |
|---|---|---|
| [Reintentos parciales][12] | Pipelines parciales | Consulte las ejecuciones de pipelines reintentadas parcialmente. |
| [Logs Analysis][20] | Logs Analysis | Utiliza modelos LLM en los registros relevantes para analizar la causa raíz de los trabajos de CI fallidos. |
| Correlación de registros                                | Correlación de registros                    | Correlacione los rangos de pipeline y trabajo con los registros. Requiere [Logs Storage][10]. |
| [Custom spans][13] | Custom spans | Configure custom spans para sus pipelines. |
| Etiquetas personalizadas predefinidas | Etiquetas personalizadas predefinidas | Establezca [etiquetas personalizadas][6] para todos los tramos de pipeline y trabajos generados. |
| [Etiquetas personalizadas][14] [y medidas en tiempo de ejecución][15] | Etiquetas y medidas personalizadas en tiempo de ejecución | Configure [etiquetas y medidas personalizadas][7] en tiempo de ejecución. |
| [Filtrar trabajos de CI en la ruta crítica][18] | Filtrar trabajos de CI en la ruta crítica | Filtre por trabajos en la ruta crítica. |
| [Tiempo de ejecución][19] | Tiempo de ejecución  | Consulte la cantidad de tiempo que los pipelines han estado ejecutando trabajos. |

### Terminología {#terminology}

Esta tabla muestra el mapeo de conceptos entre Datadog CI Visibility y CircleCI:

| Datadog                    | CircleCI  |
|----------------------------|-----------|
| Pipeline | flujo de trabajo       |
| Trabajo                        | Trabajo       |
| _No disponible en Datadog_ | Paso      |

## Configurar la integración de Datadog {#configure-the-datadog-integration}

La integración de Datadog para [CircleCI][1] funciona mediante el uso de [webhooks][2] para enviar datos a Datadog.

1. Para cada proyecto, vaya a {{< ui >}}Project Settings{{< /ui >}} > {{< ui >}}Webhooks{{< /ui >}} en CircleCI y añada un nuevo webhook:

   * {{< ui >}}Webhook Name{{< /ui >}}: `Datadog CI Visibility` o cualquier otro nombre de identificador que desee proporcionar.
   * {{< ui >}}Receiver URL{{< /ui >}}: <code>https://webhook-intake.{{< region-param key="dd_site" >}}/api/v2/webhook/?dd-api-key=<API_KEY></code> donde `<API_KEY>` es su [clave de API de Datadog][3].
   * {{< ui >}}Certificate verifications{{< /ui >}}: Habilite esta verificación.
   * {{< ui >}}Events{{< /ui >}}: Seleccione {{< ui >}}Workflow Completed{{< /ui >}} y {{< ui >}}Job Completed{{< /ui >}}.

2. Haga clic en {{< ui >}}Add Webhook{{< /ui >}} para guardar el nuevo webhook.

## Configuración avanzada {#advanced-configuration}

### Configure varios proyectos de forma masiva {#configure-multiple-projects-in-bulk}

Datadog ofrece un [script][9] para ayudarle a habilitar webhooks de servicio en varios o todos sus proyectos de CircleCI utilizando la API de CircleCI. El script requiere Python 3 y el paquete `requests`.

Para ejecutar este script, necesita:

- Su clave de API de Datadog
- Un token de API personal de CircleCI

Para obtener más información, puede ejecutar el siguiente comando:

```shell
./service_hooks.py --help
```

Para configurar webhooks de forma masiva para sus proyectos:

1. Inicie sesión en su cuenta de CircleCI y siga todos los proyectos en los que desea habilitar los webhooks. Opcionalmente, utilice el botón {{< ui >}}Follow All{{< /ui >}} en la página de Proyectos.

2. Ejecute el script utilizando las variables de entorno `DD_API_KEY` y `DD_SITE`, o pasando los parámetros de flag `--dd-api-key` y `--dd-site`:

   Por ejemplo:

   ```shell
   ./service_hooks.py \
       --dd-api-key <DD_API_KEY> \
       --circle-token <CIRCLECI_TOKEN> \
       --dd-site {{< region-param key="dd_site" code="true" >}} \
       --threads 4
   ```

### Set custom tags 

To set custom tags to all the pipeline and job spans generated by the integration, add to the {{< ui >}}Receiver URL{{< /ui >}} a URL-encoded query parameter `tags` with `key:value` pairs separated by commas.

If a `key:value` pair contains any commas, surround it with quotes. For example, to add `key1:value1,"key2: value with , comma",key3:value3`, the following string would need to be appended to the {{< ui >}}Receiver URL{{< /ui >}}: `?tags=key1%3Avalue1%2C%22key2%3A+value+with+%2C+comma%22%2Ckey3%3Avalue3`.



#### Integrate with Datadog Teams 

To display and filter the teams associated with your pipelines, add `team:<your-team>` as a custom tag. The custom tag name must match your [Datadog Teams][8] team handle exactly.

### Manage job logs 

#### Logs Analysis 

Logs Analysis uses LLM models to classify job failures by root cause based on relevant logs coming from CircleCI.

For a full explanation, see the guide on [using Logs Analysis][20].

Logs Analysis is enabled by default in Datadog. To receive CircleCI job logs for analysis, install and configure the integration as described in the [CircleCI integration documentation][11]. To manage Logs Analysis settings, go to [CI/CD Repository settings][21], and configure Logs Analysis at the Datadog organization level or for the desired repositories.

#### Logs Storage 

To enable Logs Storage, go to [CI/CD Repository settings][21], and enable Logs Storage at the Datadog organization level or for the desired repositories.

Logs Storage is billed separately from CI Visibility. Log retention, exclusion, and indexes are configured in [Log Management][16]. Logs for CircleCI jobs can be identified by the `datadog.product:cipipeline` and `source:circleci` tags.

## Visualize pipeline data in Datadog 

The [**CI Pipeline List**][4] and [**Executions**][5] pages populate with data after the workflows finish.

The {{< ui >}}CI Pipeline List{{< /ui >}} page shows data for only the default branch of each repository. For more information, see [Search and Manage CI Pipelines][17].

## Further reading 

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://circleci.com/
[2]: https://circleci.com/docs/2.0/webhooks
[3]: https://app.datadoghq.com/organization-settings/api-keys
[4]: https://app.datadoghq.com/ci/pipelines
[5]: https://app.datadoghq.com/ci/pipeline-executions
[6]: /es/continuous_integration/pipelines/circleci/#set-custom-tags
[7]: /es/continuous_integration/pipelines/custom_tags_and_measures/?tab=linux
[8]: /es/account_management/teams/
[9]: https://raw.githubusercontent.com/DataDog/ci-visibility-circle-ci/main/service_hooks.py
[10]: /es/continuous_integration/pipelines/circleci/#logs-storage
[11]: /es/integrations/circleci/#setup
[12]: /es/glossary/#partial-retry
[13]: /es/glossary/#custom-span
[14]: /es/glossary/#custom-tag
[15]: /es/glossary/#custom-measure
[16]: /es/logs/guide/best-practices-for-log-management/
[17]: /es/continuous_integration/search/#search-for-pipelines
[18]: /es/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
[19]: /es/glossary/#pipeline-execution-time
[20]: /es/continuous_integration/guides/use_ci_jobs_failure_analysis/
[21]: https://app.datadoghq.com/ci/settings/ci-cd/repositories