---
description: Aprenda cómo CD Visibility detecta reversiones de despliegue.
further_reading:
- link: /continuous_delivery/deployments/
  tag: Documentación
  text: Aprenda sobre Deployment Visibility
- link: /continuous_delivery/explorer
  tag: Documentación
  text: Aprenda a consultar y visualizar implementaciones
title: Detección de reversiones
---
{{< callout btn_hidden="true" header="false" >}}
CD Visibility está en visión preliminar. El acceso está limitado a las organizaciones ya inscritas.
{{< /callout >}}

## Descripción general {#overview}

Saber cuándo despliegues específicos están realizando una reversión es útil para:
- Entender la estabilidad del despliegue y la frecuencia de las reversiones en sus servicios.
- Identificar patrones en problemas de despliegue que conducen a reversiones.

Para detectar reversiones, Datadog compara la versión de despliegue actual con las versiones anteriores desplegadas para el mismo servicio y entorno. Se identifica una reversión cuando se cumplen las dos condiciones siguientes:
- La versión actual es diferente de la versión anterior. Esto asegura que volver a desplegar la misma versión no constituya una reversión.
- La versión actual coincide con una versión que fue desplegada anteriormente.

Puede buscar despliegues de reversión en [Deployment Executions][1], usando la etiqueta `@deployment.is_rollback`:

{{< img src="continuous_delivery/features/rollbacks-deployment-executions.png" alt="Indicador de reversión en la página Deployment Executions" style="width:100%;">}}

También puede ver información más detallada en los detalles del evento:

{{< img src="continuous_delivery/features/rollbacks-detail.png" alt="Detalle de reversión" style="width:100%;">}}

## Requisitos {#requirements}

La detección de reversiones funciona para despliegues que tienen todo lo siguiente:
- Un servicio (`@deployment.service`)
- Un entorno (`@deployment.env`)
- Un identificador de versión (`@deployment.version`)

### Versión para proveedores basados en CI {#version-for-ci-based-providers}
Para proveedores basados en CI, Datadog utiliza el parámetro `--revision` que usted pasa al comando `datadog ci`. Este parámetro debe contener el identificador de versión para su despliegue (como un SHA de commit, etiqueta de imagen o número de versión).

### Versión para Argo CD {#version-for-argo-cd}
Para los despliegues de Argo CD, Datadog utiliza la versión de las imágenes correlacionadas para detectar reversiones. Datadog identifica la imagen "principal" de su despliegue y extrae de ella la etiqueta de versión.

Para habilitar la detección de reversiones para los despliegues de Argo CD, debe correlacionar sus imágenes con commits mediante el [`datadog-ci deployment correlate-image` comando][2], como se explica en la [documentación de monitoreo de Argo CD][3]. La correlación de imágenes requiere Argo CD v3.1.0 o posterior.

Cuando las imágenes están correctamente correlacionadas, Datadog asigna una etiqueta de versión a partir de los metadatos de la imagen, que luego se utiliza para detectar reversiones.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ci/deployments/executions
[2]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-deployment#correlate
[3]: /es/continuous_delivery/deployments/argocd#correlate-deployments-with-ci-pipelines