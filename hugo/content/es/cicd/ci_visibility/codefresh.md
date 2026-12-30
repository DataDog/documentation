---
aliases:
- /es/continuous_integration/setup_pipelines/codefresh
- /es/continuous_integration/pipelines/codefresh/
further_reading:
- link: /continuous_integration/pipelines
  tag: Documentación
  text: Explore los resultados de la ejecución del pipeline y su rendimiento
- link: /continuous_integration/troubleshooting/
  tag: Documentación
  text: Solución de problemas de CI Visibility
title: Configuración de Codefresh para CI Visibility
---
## Descripción general {#overview}

[Codefresh][1] es una plataforma de integración y entrega continua creada para Kubernetes que ofrece funciones de automatización que agilizan la compilación, las pruebas y la implementación de sus aplicaciones.

Configure CI Visibility para Codefresh para recopilar datos sobre cada paso de sus canalizaciones, analizar cuellos de botella en el rendimiento, solucionar problemas operativos y monitorear sus flujos de trabajo de implementación.

### Compatibilidad {#compatibility}

| Pipeline Visibility | Plataforma | Definición |
|---|---|---|
| [Reintentos parciales][7] | Canalizaciones parciales | Visualice las ejecuciones de canalizaciones reintentadas parcialmente. |
| [Pasos manuales][8] | Pasos manuales | Consulte las Pipelines activadas manualmente. |
| [Parámetros][9] | Parámetros | Establezca parámetros personalizados (por ejemplo, [variables de Codefresh][6]) cuando se active una canalización. |
| [Motivos de falla de la canalización][10] | Motivos de falla de la canalización | Identifique los motivos de falla de la canalización a partir de los mensajes de error. |
| [Filtrar trabajos de CI en la ruta crítica][12] | Filtrar trabajos de CI en la ruta crítica | Filtre por trabajos en la ruta crítica. |
| [Tiempo de ejecución][13] | Tiempo de ejecución  | Consulte la cantidad de tiempo que las canalizaciones han estado ejecutando trabajos. |

## Configurar la integración de Datadog {#configure-the-datadog-integration}

Para configurar la integración de Datadog para [Codefresh][1]:

1. Vaya a **[Account Settings > Configuration > Integrations][2]** en Codefresh y haga clic en {{< ui >}}Configure{{< /ui >}} en la fila de Datadog.
2. Haga clic en {{< ui >}}Add Integration{{< /ui >}}.
3. Complete el formulario con la siguiente información:
   * {{< ui >}}Datadog site{{< /ui >}}: Seleccione `{{< region-param key="dd_site" code="true" >}}` del menú desplegable.
   * {{< ui >}}Token{{< /ui >}}: Agregue su [clave de API de Datadog][3].
4. Haga clic en {{< ui >}}Save{{< /ui >}} para guardar la integración.

## Visualice datos de Pipelines en Datadog {#visualize-pipeline-data-in-datadog}

Las páginas [**CI Pipeline List**][4] y [**Executions**][5] se completan con datos una vez que finalizan las canalizaciones.

La página {{< ui >}}CI Pipeline List{{< /ui >}} muestra datos solo para la rama predeterminada de cada repositorio. Para obtener más información, consulte [Buscar y administrar Pipelines de CI][11].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://codefresh.io/
[2]: https://g.codefresh.io/account-admin/account-conf/integration/datadog
[3]: https://app.datadoghq.com/organization-settings/api-keys
[4]: https://app.datadoghq.com/ci/pipelines
[5]: https://app.datadoghq.com/ci/pipeline-executions
[6]: https://codefresh.io/docs/docs/codefresh-yaml/variables/#user-provided-variables
[7]: /es/glossary/#partial-retry
[8]: /es/glossary/#manual-step
[9]: /es/glossary/#parameter
[10]: /es/glossary/#pipeline-failure
[11]: /es/continuous_integration/search/#search-for-pipelines
[12]: /es/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
[13]: /es/glossary/#pipeline-execution-time