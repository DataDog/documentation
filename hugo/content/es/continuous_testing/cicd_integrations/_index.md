---
aliases:
- /es/synthetics/ci
- /es/synthetics/cicd_testing
- /es/synthetics/cicd_integrations
description: Ejecute pruebas de Continuous Testing bajo demanda o en intervalos predefinidos
  en sus canalizaciones de CI/CD.
further_reading:
- link: https://www.datadoghq.com/blog/datadog-synthetic-ci-cd-testing/
  tag: Blog
  text: Incorpore pruebas Synthetic de Datadog en su canalización de CI/CD
- link: https://www.datadoghq.com/blog/shift-left-testing-best-practices/
  tag: Blog
  text: Prácticas recomendadas para pruebas de shift-left
- link: https://learn.datadoghq.com/courses/synthetic-tests-ci-cd-pipeline
  tag: Centro de aprendizaje
  text: Aprenda a ejecutar pruebas Synthetic en una canalización de CI/CD
- link: /synthetics/api_tests/
  tag: Documentación
  text: Aprenda a configurar una prueba de API
- link: /synthetics/multistep
  tag: Documentación
  text: Aprenda a configurar una prueba de API en varios pasos
- link: /synthetics/browser_tests/
  tag: Documentación
  text: Aprenda a configurar una prueba de navegador
title: Continuous Testing y CI/CD
---
<div class="alert alert-info">Esta página trata sobre la ejecución de pruebas de Continuous Testing en sus canalizaciones de integración continua (CI) y entrega continua (CD). Si desea incluir sus métricas y datos de CI/CD en los paneles de Datadog, consulte la sección <a href="/continuous_integration/" target="_blank">CI Visibility</a>.</div>

{{< partial name="synthetics/access-token-enforcement.html" >}}

## Descripción general {#overview}

Además de ejecutar pruebas en intervalos predefinidos, puede reutilizar sus pruebas Synthetic de Datadog y ejecutarlas bajo demanda utilizando el paquete `@datadog/datadog-ci` o la API. Ejecute pruebas de Datadog Continuous Testing en sus canalizaciones de integración continua (CI) para evitar que las ramas se implementen y dañen su aplicación en producción.

Utilice Continuous Testing y CI/CD para ejecutar también pruebas como parte de su proceso de entrega continua (CD) y evaluar el estado de sus aplicaciones y servicios en producción inmediatamente después de que finalice una implementación o se cree una nueva versión. Puede detectar posibles regresiones que puedan afectar a sus usuarios y activar automáticamente una reversión cuando una prueba crítica falla.

Esta funcionalidad reduce el tiempo dedicado a solucionar problemas en producción al detectar de forma proactiva errores y regresiones al principio del proceso, lo que permite que sus equipos de ingeniería se concentren en trabajos no urgentes. 

Para comenzar, consulte [Integrations](#integrations) y [utilice la API](#use-the-api) o el [paquete CLI de código abierto](#use-the-cli). 

## Integrations {#integrations}

Con Continuous Testing y CI/CD, puede ejecutar pruebas de Continuous Testing en cualquier proveedor de plataforma de CI de su elección. Para obtener información sobre las siguientes integraciones:

{{< partial name="continuous_testing/ct-cicd-integrations.html" >}}

<br>

O bien, lea más sobre la [configuración del paquete NPM de Datadog CI][3].

## Utilice la CLI {#use-the-cli}

El [`@datadog/datadog-ci` paquete][1] le permite ejecutar pruebas de Continuous Testing directamente dentro de su canalización de CI/CD. Para utilizar el [`@datadog/datadog-ci` paquete NPM][2], consulte [Configuration][3].

Puede activar pruebas buscando con etiquetas. Por ejemplo, utilice `"ci": "datadog-ci synthetics run-tests --config fileconfig.json -s 'tag:staging'"`. Este comando funciona como un argumento. No utilice esto en sus archivos de configuración.

## Utilice la API {#use-the-api}

Los puntos de conexión de la API de Synthetics le permiten lanzar pruebas en cualquier etapa del ciclo de vida de staging y despliegue. Por ejemplo, después de un despliegue canario con una reversión automatizada.

Utilice los puntos de conexión de la API para verificar rápidamente que un nuevo despliegue no introduzca ninguna regresión. Consulte los puntos de conexión [Activar pruebas desde canalizaciones de CI/CD][4] y [Obtener detalles del lote][5] para utilizarlos dentro de su CI mediante cURL o un cliente compatible.

### Activar pruebas desde canalizaciones de CI/CD {#trigger-tests-from-cicd-pipelines}

El punto de conexión de activación de pruebas admite hasta 100 pruebas en una sola solicitud.

* **Punto de conexión**: `https://api.{{< region-param key="dd_site" >}}/api/v1/synthetics/tests/trigger/ci`
* **Método**: `POST`
* **Argumento**: Un objeto JSON que contiene la lista de todas las pruebas que se van a activar y su anulación de configuración.

#### Estructura de datos de la solicitud {#request-data-structure}

```json
{
    "tests": [TEST_TO_TRIGGER, TEST_TO_TRIGGER, ...]
}
```

Los objetos `TEST_TO_TRIGGER` se componen del `public_id` obligatorio para la prueba que desea activar y las anulaciones de configuración opcionales. Para obtener descripciones de cada campo, consulte [Configurar pruebas][6].

El identificador público de una prueba es el identificador de la prueba que se encuentra en la URL de la página de detalles de una prueba (por ejemplo: el identificador de `https://app.datadoghq.com/synthetics/details/abc-def-ghi` es `abc-def-ghi`) o la URL completa de la página de detalles de una prueba (por ejemplo: `https://app.datadoghq.com/synthetics/details/abc-def-ghi`).

Para obtener más información, consulte la [documentación del punto de conexión de la API de Synthetics][4].

### Obtener detalles del lote {#get-details-of-batch}

El punto de conexión para obtener detalles del lote recupera los resultados del grupo de pruebas activadas en su canalización de CI/CD, también conocido como lote. Debe proporcionar el `batch_id` para la ejecución de CI correspondiente.

* **Punto de conexión**: `https://api.{{< region-param key="dd_site" >}}/api/v1/synthetics/ci/batch/{batch_id}
* **Método**: `GET`
* **Parámetros**: El `batch_id` para el lote de resultados de prueba que desea inspeccionar.

Para obtener más información, consulte la [documentación del punto de conexión de la API de Synthetics][5].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/datadog-ci
[2]: https://www.npmjs.com/package/@datadog/datadog-ci
[3]: /es/continuous_testing/cicd_integrations/configuration
[4]: /es/api/latest/synthetics/#trigger-tests-from-cicd-pipelines
[5]: /es/api/latest/synthetics/#get-details-of-batch
[6]: /es/continuous_testing/cicd_integrations/configuration#configure-tests