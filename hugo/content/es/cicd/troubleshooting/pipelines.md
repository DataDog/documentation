---
aliases:
- /es/continuous_integration/troubleshooting/
further_reading:
- link: /continuous_integration/tests
  tag: Documentación
  text: Aprenda a monitorear sus pruebas de CI
- link: /continuous_integration/pipelines
  tag: Documentación
  text: Aprenda a monitorear sus canalizaciones de CI
- link: /tests/test_impact_analysis
  tag: Documentación
  text: Obtenga información sobre Test Impact Analysis
title: Solución de problemas de CI Visibility
---
## Descripción general {#overview}

Esta página proporciona información para ayudarle a solucionar problemas con CI Visibility. Si necesita ayuda adicional, comuníquese con [Datadog Support][2].

## Su instancia de Jenkins está instrumentada, pero Datadog no muestra ningún dato {#your-jenkins-instance-is-instrumented-but-datadog-isnt-showing-any-data}

1. Asegúrese de que al menos una canalización haya terminado de ejecutarse. La información de ejecución de la canalización solo se envía después de que la canalización haya terminado.
2. Asegúrese de que el servidor del Datadog Agent esté configurado correctamente y sea accesible para Datadog Plugin. Puede probar la conectividad haciendo clic en el botón {{< ui >}}Check connectivity with the Datadog Agent{{< /ui >}} en la interfaz de usuario de configuración del plugin de Jenkins.
3. Compruebe si hay errores en los registros de Jenkins. Puede habilitar los registros de nivel de depuración para el plugin de Datadog [creando un archivo `logging.properties`][1] y agregando la línea: `org.datadog.level = ALL`.

## Pipeline not found {#pipeline-not-found}

Se muestra un mensaje de "Pipeline not found" cuando hace clic en datos incompletos provenientes de una canalización en curso para aquellos [proveedores de CI que no admiten canalizaciones `running`][15]. Los datos se reciben progresivamente para etapas, trabajos o comandos personalizados. Espere a que la canalización haya terminado y vuelva a intentarlo.

## Canalizaciones faltantes en la página Pipelines {#missing-pipelines-on-the-pipelines-page}

La página Pipelines solo muestra canalizaciones sin información de Git o canalizaciones con información de Git que pertenecen a la rama predeterminada del repositorio de Git.

## Etapas o trabajos faltantes en las tablas de resumen {#missing-stages-or-jobs-in-summary-tables}

La falta de etapas o trabajos en la página {{< ui >}}Pipeline Details{{< /ui >}} podría deberse a una configuración incorrecta. Asegúrese de que el nombre de la canalización almacenado en las ejecuciones de etapa o trabajo coincida con el **mismo** nombre de su canalización principal. Si está utilizando canalizaciones personalizadas, consulte la [especificación del punto de conexión de la API pública][15].

## Variables faltantes en canalizaciones de GitLab {#missing-variables-in-gitlab-pipelines}

Las [variables definidas por el usuario en GitLab][16] deben informarse en el campo `@ci.parameters` en CI Visibility. Sin embargo, esta información solo está presente en algunos casos, como en las canalizaciones descendentes, y puede faltar en el resto de los casos, ya que GitLab [no siempre proporciona esta información][17] a Datadog.

## Limitaciones de las canalizaciones en ejecución {#limitations-on-running-pipelines}

### Los proveedores de CI no garantizan la entrega de eventos de webhook {#delivery-of-webhook-events-is-not-guaranteed-by-ci-providers}

La compatibilidad con las canalizaciones en ejecución depende de los datos que envían los proveedores de CI para indicar el estado de ejecución. Si estos datos no están disponibles, las ejecuciones marcadas como `Running` en Datadog podrían haber finalizado ya.

### Duración máxima de la ejecución de una canalización {#maximum-duration-for-a-pipeline-execution}

Una ejecución de canalización puede mantener el estado `Running` durante un máximo de tres días. Si sigue ejecutándose después de ese tiempo, la ejecución de la canalización no aparece en CI Visibility. Si una ejecución de canalización finaliza después de tres días, aparece en CI Visibility con su estado final correspondiente (`Success`, `Error`, `Canceled`, `Skipped`) y con la duración correcta.

## Limitaciones de los trabajos en ejecución {#limitations-on-running-jobs}

Los trabajos que aún no han comenzado a ejecutarse no aparecen como trabajos en ejecución en CI Visibility hasta que su ejecutor los toma. Esto incluye trabajos en estado `Pending`, `Queued` o `Manual`. Por ejemplo, un trabajo manual de GitLab que requiere activación no aparece en CI Visibility hasta que se activa y su ejecutor comienza la ejecución.

## Limitaciones de los trabajos finalizados de las canalizaciones {#limitations-on-finished-jobs-from-pipelines}

Los datos de los trabajos deben procesarse dentro de los tres días posteriores a su finalización. Si una canalización incluye trabajos que finalizan más de tres días antes de que se reciba la canalización, esos trabajos no se procesan y no aparecen en CI Visibility.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.jenkins.io/doc/book/system-administration/viewing-logs/
[2]: /es/help/
[3]: /es/continuous_integration/tests/
[4]: https://app.datadoghq.com/ci/test-runs
[5]: https://app.datadoghq.com/ci/test-services
[6]: /es/tracing/troubleshooting/tracer_debug_logs
[7]: /es/continuous_integration/tests/containers/
[8]: /es/continuous_integration/tests/junit_upload/?tabs=linux#collecting-environment-configuration-metadata
[9]: https://app.datadoghq.com/source-code/repositories
[10]: /es/tests/test_impact_analysis
[11]: https://developer.harness.io/kb/continuous-integration/articles/using_git_credentials_from_codebase_connector_in_ci_pipelines_run_step/
[12]: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/syncing-a-fork#syncing-a-fork-branch-from-the-web-ui
[13]: /es/api/latest/ci-visibility-pipelines/#send-pipeline-event
[14]: /es/continuous_integration/tests/#supported-features
[15]: /es/continuous_integration/pipelines/#supported-features
[16]: https://docs.gitlab.com/ee/ci/variables/#define-a-cicd-variable-in-the-gitlab-ciyml-file
[17]: https://gitlab.com/gitlab-org/gitlab/-/issues/29539