---
aliases:
- /es/synthetics/cicd_integrations/gitlab
description: Configure su instancia de GitLab para ejecutar pruebas de Continuous
  Testing en sus canalizaciones de CI/CD.
further_reading:
- link: https://www.datadoghq.com/blog/monitor-ci-pipelines/
  tag: Blog
  text: Ejecute pruebas Synthetic de Datadog en sus canalizaciones de GitLab
- link: /continuous_integration/pipelines/gitlab/
  tag: Documentación
  text: Configure Tracing en una canalización de GitLab
title: GitLab
---
## Descripción general {#overview}

Ejecute pruebas de Continuous Testing en sus canalizaciones de [GitLab][1], bloquee implementaciones y active reversiones para asegurarse de que su código se agregue a producción cuando sus flujos de trabajo comerciales esenciales funcionen como se espera.

Para integrar pruebas de Continuous Testing con una [canalización de GitLab][2], puede usar el [paquete npm datadog-ci][3].

## Configuración {#setup}

Para comenzar:

1. Cree un [Service Access Token][5] para una cuenta de servicio y agréguelo como una variable `DD_ACCESS_TOKEN` enmascarada en su proyecto de GitLab.
2. Asegúrese de que su ejecutor de GitLab tenga instalada una versión de Node.js >= 10.24.1.

Los ejemplos en esta página usan la bandera `--accessToken`, la cual requiere `datadog-ci` v5.29.0 o posterior. Con versiones anteriores, pase el token de acceso en lugar de la clave de aplicación con `--appKey`.

{{< partial name="synthetics/access-token-enforcement.html" >}}

Para obtener más información, consulte [Configuración de Integrations de CI/CD][4].

## Configuración simple {#simple-configuration}

### Ejecutar pruebas usando identificadores de prueba {#run-tests-using-test-ids}

{{< code-block lang="yaml" >}}
stages:
  - test
synthetic-tests:
  stage: test
  script:
    - npm install -g @datadog/datadog-ci
    - datadog-ci synthetics run-tests --accessToken "$DD_ACCESS_TOKEN" --public-id xtf-w5p-z5n --public-id eif-van-tu7
{{< /code-block >}}

### Ejecutar pruebas usando etiquetas {#run-tests-using-tags}

{{< code-block lang="yaml" >}}
stages:
  - test
synthetic-tests:
  stage: test
  script:
    - npm install -g @datadog/datadog-ci
    - datadog-ci synthetics run-tests --accessToken "$DD_ACCESS_TOKEN" -s 'tag:e2e-tests'
{{< /code-block >}}

### Ejecutar pruebas usando anulaciones de variables {#run-tests-using-variable-overrides}

Si tiene diferentes usuarios de prueba o datos específicos para su entorno de CI/CD, puede anular estas variables con el comando `-v`. Para obtener más información, [consulte el comando Synthetics](https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-synthetics) en el paquete `datadog-ci` NPM.

{{< code-block lang="yaml" >}}
stages:
  - test
synthetic-tests:
  stage: test
  script:
    - npm install -g @datadog/datadog-ci
    - datadog-ci synthetics run-tests --accessToken "$DD_ACCESS_TOKEN" -s 'tag:e2e-tests' -v PASSWORD="$PASSWORD"
{{< /code-block >}}

## Configuración avanzada {#advanced-configuration}

### Ejecutar pruebas usando un archivo de configuración personalizado {#run-tests-using-a-custom-configuration-file}

Agregue un archivo `config.json` personalizado al repositorio de su canalización y acceda a él en la configuración de su canalización.

{{< code-block lang="yaml" >}}
stages:
  - test
synthetic-tests:
  stage: test
  script:
    - npm install -g @datadog/datadog-ci
    - datadog-ci synthetics run-tests --accessToken "$DD_ACCESS_TOKEN" --config synthetics_global.json -f synthetic_test.json
{{< /code-block >}}

### Resultado de la prueba {#test-output}

Este ejemplo demuestra que la canalización ha identificado el archivo de configuración y está ejecutando la prueba:

{{< img src="synthetics/cicd_integrations/gitlab/synthetic_test_run.png" alt="Una prueba Synthetic ejecutándose en GitLab" style="width:100%;" >}}

La salida de una prueba exitosa muestra lo siguiente en GitLab:

{{< img src="synthetics/cicd_integrations/gitlab/successful_test_run.png" alt="El resultado de una ejecución de prueba Synthetic exitosa en una canalización de GitLab" style="width:100%;" >}}


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/integrations/gitlab/
[2]: https://docs.gitlab.com/ee/ci/pipelines/
[3]: https://www.npmjs.com/package/@datadog/datadog-ci
[4]: /es/synthetics/cicd_integrations/configuration
[5]: /es/account_management/service-access-tokens/