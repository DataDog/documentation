---
aliases:
- /es/synthetics/cicd_integrations/jenkins
description: Configure su instancia de Jenkins para ejecutar pruebas de Continuous
  Testing en sus canalizaciones de CI/CD.
further_reading:
- link: https://www.datadoghq.com/blog/jenkins-testing/
  tag: Blog
  text: Ejecute pruebas Synthetic de Datadog en sus canalizaciones de Jenkins
- link: /continuous_integration/setup_pipelines/jenkins/
  tag: Documentación
  text: Configure Tracing en una canalización de Jenkins
title: Jenkins
---
## Descripción general {#overview}

Agregue pruebas de Continuous Testing a su entorno de Jenkins.

Datadog recomienda hablar con sus equipos de SRE e Infrastructure para determinar una solución que modele su arquitectura de Jenkins existente y personalice una instalación que se ajuste a los requisitos de su negocio.

## Configuración {#setup}

Para usar Docker en su entorno de Jenkins, consulte [Uso de Docker con canalización][1].

### Requisitos previos {#prerequisites}

* Node.js v10.24.1+
* Un archivo de configuración JSON global cargado en su instancia de Jenkins a través de [Config File Provider][2]. Necesita este archivo para definir las propiedades globales de su configuración de pruebas de Synthetics.

Puede almacenar variables de entorno directamente dentro del archivo de configuración global o [usar credenciales][3]. Para obtener más información sobre las configuraciones de prueba, consulte [Configurar pruebas][4].

Los ejemplos de esta página leen un [Service Access Token][6] de una credencial de Jenkins llamada `datadog-access-token` y lo exponen como la variable de entorno `DD_ACCESS_TOKEN`. Esto requiere `datadog-ci` v5.29.0 o posterior. Con versiones anteriores, configure el token de acceso en `DATADOG_APP_KEY` en su lugar.

{{< partial name="synthetics/access-token-enforcement.html" >}}

### Ejecute el paquete `@datadog/datadog-ci` {#run-the-datadogdatadog-ci-package}

Instale y ejecute los paquetes de Node.js y npm dentro de su entorno de Jenkins con el plugin de Node.js de Jenkins.

Para obtener más información sobre la integración existente de Datadog-Jenkins, consulte [Configurar Tracing en una canalización de Jenkins][5].

### Agregue una instalación de Node.js {#add-a-nodejs-installation}

Navegue al panel global de {{< ui >}}Configuration{{< /ui >}} de Jenkins y agregue una instalación de {{< ui >}}Node.js{{< /ui >}}.

{{< img src="synthetics/cicd_integrations/jenkins/nodejs-installation.png" alt="Instalaciones de Node.js en Jenkins" style="width:80%;">}}

Instale `@datadog/datadog-ci` globalmente para todas las instalaciones de Node.js relevantes.

#### Etiquetas {#tags}

Para ejecutar pruebas de Continuous Testing con etiquetas en una canalización declarativa de Jenkins:

{{< code-block lang="groovy" disable_copy="false" collapsible="true" >}}
pipeline {
   agent any
   stages {
       stage('Run e2e tests') {
           steps {
               withCredentials([string(credentialsId: 'datadog-access-token', variable: 'DD_ACCESS_TOKEN')]) {
                   nodejs(nodeJSInstallationName: 'Node 10.24.x') {
                       configFileProvider(
                           [configFile(fileId: 'config-file-id', variable: 'DATADOG_CI_CONFIG')]) {
                           sh 'datadog-ci synthetics run-tests -s "tag:e2e" --config $DATADOG_CI_CONFIG'
                       }
                   }
               }
           }
       }
   }
{{< /code-block >}}

#### Archivo de prueba personalizado {#custom-test-file}

Para ejecutar pruebas de Continuous Testing con un archivo de prueba personalizado en una canalización declarativa de Jenkins:

{{< code-block lang="groovy" disable_copy="false" collapsible="true" >}}
pipeline {
   agent any
   stages {
       stage('Run e2e tests') {
           steps {
               withCredentials([string(credentialsId: 'datadog-access-token', variable: 'DD_ACCESS_TOKEN')]) {
                   nodejs(nodeJSInstallationName: 'Node 10.24.x') {
                       configFileProvider(
                           [configFile(fileId: 'config-file-id', variable: 'DATADOG_CI_CONFIG'), configFile(fileId: 'test-file-id', variable: 'DATADOG_CI_TEST_FILE')]) {
                           sh 'datadog-ci synthetics run-tests -f $DATADOG_CI_TEST_FILE --config $DATADOG_CI_CONFIG'
                       }
                   }
               }
           }
       }
   }
}
{{< /code-block >}}

El resultado esperado es el siguiente:

{{< img src="synthetics/cicd_integrations/jenkins/example-test-run.png" alt="Ejemplo de ejecución de prueba en Jenkins" style="width:80%;">}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.jenkins.io/doc/book/pipeline/docker/#using-docker-with-pipeline
[2]: https://plugins.jenkins.io/config-file-provider/
[3]: https://www.jenkins.io/doc/book/using/using-credentials/#adding-new-global-credentials
[4]: /es/continuous_testing/cicd_integrations/configuration#configure-tests
[5]: /es/continuous_integration/pipelines/jenkins/
[6]: /es/account_management/service-access-tokens/