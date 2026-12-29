---
description: Cómo los filtros de etiquetas de métricas de AWS pasan del alcance por
  espacio de nombres al alcance por tipo de recurso, qué métricas cambian de comportamiento
  y cómo dejar de usar la API de filtrado v1.
further_reading:
- link: /integrations/amazon_web_services/
  tag: Documentación
  text: Integración de AWS
- link: /api/latest/aws-integration/
  tag: API
  text: API de integración de AWS
private: true
title: Cambios en el filtrado de etiquetas de métricas de AWS
---
## Descripción general {#overview}

Datadog está cambiando la forma en que se almacenan y evalúan los filtros de etiquetas de métricas de AWS. Anteriormente, un filtro de etiquetas tenía como alcance un **espacio de nombres** de CloudWatch y se escribía como una lista de términos de etiquetas separados por comas. Estos filtros se trasladan a un único campo, `resource_type_tag_filters`, que admite:

- Limitar un filtro a un **tipo de recurso** de AWS específico (por ejemplo, un balanceador de carga ELB o una cola SQS) en lugar de a un espacio de nombres completo
- Escribir expresiones de etiquetas más expresivas con operadores explícitos `AND`, `OR` y `NOT` en lugar de una lista plana separada por comas

Para la mayoría de las organizaciones, este cambio no requiere ninguna acción y los filtros existentes se conservan durante la migración. En algunos casos, cambia el alcance de determinadas métricas. Para obtener más detalles, consulte la sección [Cambios en el comportamiento de las métricas](#metric-behavior-changes).

Como parte de este cambio, la API de filtrado de etiquetas de la integración de AWS v1 y el campo `tag_filters` de v2 quedan obsoletos. Para obtener más detalles, consulte la sección [Dejar de usar la API de filtrado v1 y el campo `tag_filters`](#migrate-off-the-v1-filtering-api-and-the-tag_filters-field).

## Línea de tiempo {#timeline}

- **Alcance por tipo de recurso (disponible el 17 de noviembre de 2026)**: los filtros de etiquetas de métricas de AWS pasan del alcance por espacio de nombres de CloudWatch al alcance por tipo de recurso. Vea y configure los filtros de etiquetas por tipo de recurso en la [configuración de integración de AWS][2] y a través de la [API de integración de AWS v2][1] (`resource_type_tag_filters`).
- **Retiro de la API de filtrado v1 y `tag_filters` (17 de marzo de 2027)**: la API de filtrado v1 y el campo `tag_filters` gestionan los mismos filtros heredados, y ambos dejarán de estar disponibles en esa fecha. Tras el retiro, `resource_type_tag_filters` será la única forma admitida de gestionar el filtrado de etiquetas de métricas de AWS mediante la API en todos los métodos de configuración, incluido Terraform.

## Por qué está cambiando el filtrado de etiquetas de métricas de AWS {#why-aws-metric-tag-filtering-is-changing}

Un espacio de nombres de CloudWatch puede contener métricas para más de un tipo de recurso. Limitar un filtro a un espacio de nombres completo significa que un filtro no puede dirigirse a un solo tipo de recurso, y el formato separado por comas no puede expresar nada más allá de una lista plana de términos.

El alcance por tipo de recurso permite que un filtro se aplique a un tipo de recurso específico, y el nuevo formato de expresión admite lógica booleana. El resultado es un control más preciso sobre qué métricas de AWS recopila Datadog.

## Quiénes se ven afectados {#who-is-affected}

Usted se ve afectado si se cumplen las dos condiciones siguientes:

- Tiene instalada la integración de Datadog con AWS.
- Tiene configurado uno o más filtros de etiquetas de métricas de AWS.

La mayoría de las organizaciones afectadas no ven cambios en las métricas recopiladas. Para determinar si alguno de sus filtros entra en un caso que cambia el comportamiento, revise la sección [Cambios en el comportamiento de las métricas](#metric-behavior-changes).

## Cambios en el comportamiento de las métricas {#metric-behavior-changes}

Después de que el alcance por tipo de recurso entre en vigor para su organización, sus filtros existentes seguirán aplicándose. Los siguientes casos son excepciones porque ya no se puede definir el alcance de las métricas afectadas de la misma manera.

### Métricas de nivel de cuenta y de integración de servicios de Step Functions {#step-functions-account-level-and-service-integration-metrics}

Algunas métricas de Step Functions (`AWS/States`) se reportan a nivel de cuenta y no están vinculadas a un recurso específico. Como un filtro por tipo de recurso no tiene ningún recurso con el que pueda coincidir, ya no descarta estas métricas y Datadog las recopila. Las métricas de integración de servicios tampoco están asociadas con un tipo de recurso de AWS específico, por lo que el mismo filtro tampoco las descarta.

Si tenía un filtro de etiquetas de Step Functions antes de la migración, ese filtro ya no descarta las siguientes métricas:

#### Métricas de nivel de cuenta {#account-level-metrics}

- `aws.states.consumed_capacity`
- `aws.states.throttled_events`
- `aws.states.provisioned_bucket_size`
- `aws.states.provisioned_refill_rate`

#### Métricas de integración de servicios {#service-integration-metrics}

- `aws.states.service_integrations_succeeded`
- `aws.states.service_integrations_failed`
- `aws.states.service_integrations_timed_out`
- `aws.states.service_integrations_started`
- `aws.states.service_integrations_scheduled`
- `aws.states.service_integration_time`
- `aws.states.service_integration_run_time`
- `aws.states.service_integration_schedule_time`

### Métricas de invocación de Lambda de Step Functions {#step-functions-lambda-invocation-metrics}

Las métricas de Step Functions que describen las invocaciones de Lambda se resuelven en el tipo de recurso `lambda/function`. Coinciden con su filtro de etiquetas de **AWS Lambda** en lugar de su filtro de Step Functions. Esto afecta a:

- `aws.states.lambda_functions_succeeded`
- `aws.states.lambda_functions_failed`
- `aws.states.lambda_functions_timed_out`
- `aws.states.lambda_functions_started`
- `aws.states.lambda_functions_scheduled`
- `aws.states.lambda_function_time`
- `aws.states.lambda_function_run_time`
- `aws.states.lambda_function_schedule_time`

### Métricas de Amazon DocumentDB y Amazon Neptune {#amazon-documentdb-and-amazon-neptune-metrics}

Las métricas de Amazon DocumentDB y Amazon Neptune se resuelven en el tipo de recurso `rds`, por lo que su filtro de etiquetas de **Amazon RDS** también se aplica a ellas. Si su filtro de RDS excluye recursos, Datadog deja de recopilar las métricas de DocumentDB y Neptune coincidentes.

## Normalización de términos de filtro {#filter-term-normalization}

Cuando un filtro heredado separado por comas se mueve al nuevo formato de expresión, las comas se convierten en operadores `AND` y cada término de etiqueta se normaliza al formato de etiqueta estándar de Datadog. Los términos se escriben en minúsculas y los caracteres que no están permitidos en las etiquetas, como los espacios, se convierten en guiones bajos.

Por ejemplo, el filtro heredado `datadog:monitored,env:prod team` se convierte en `datadog:monitored AND env:prod_team`. El filtro continúa coincidiendo con las mismas métricas; solo cambia su texto almacenado. Para conocer el conjunto completo de reglas de formato de etiquetas, consulte [Introducción a las etiquetas][4].

## Deje de usar la API de filtrado v1 y el campo `tag_filters` {#migrate-off-the-v1-filtering-api-and-the-tag-filters-field}

La API de filtrado de etiquetas de la integración de AWS v1 está obsoleta y su retiro está programado para el 17 de marzo de 2027:

- **Punto de conexión**: `/api/v1/integration/aws/filtering`
- **Referencia**: [Documentación de la API de integración de AWS][1]

Administre sus filtros de etiquetas de métricas de AWS a través de la [configuración de integración de AWS][2] en Datadog, o a través de la [API de integración de AWS v2][1]. Después de la fecha de retiro, el punto de conexión v1 ya no crea, actualiza ni elimina filtros. Sus filtros existentes se conservan; en su lugar, adminístrelos mediante las opciones compatibles.

Junto con la API v1, el campo `tag_filters` en la configuración de métricas de AWS v2 está obsoleto en favor del campo `resource_type_tag_filters`. El punto de conexión v1 y el campo `tag_filters` administran los mismos filtros heredados, por lo que la misma fecha de retirada se aplica a ambos. El campo `tag_filters` continúa aplicándose durante la migración, pero configure nuevos filtros usando `resource_type_tag_filters` en su lugar. Después de configurar `resource_type_tag_filters` para una cuenta, `tag_filters` ya no controla qué métricas se recopilan para esa cuenta.

### Si utiliza Terraform {#if-you-use-terraform}

Si administra filtros de etiquetas de AWS con el proveedor de Terraform de Datadog, su ruta de migración depende de la versión de su proveedor. La versión 4.30.0 y las posteriores del proveedor de Terraform de Datadog admiten filtros de etiquetas por tipo de recurso a través del bloque `resource_type_tag_filters` en el recurso `datadog_integration_aws_account`. El bloque `tag_filters` está en desuso en favor de `resource_type_tag_filters`, y los dos no pueden coexistir en una misma cuenta. En versiones anteriores del proveedor, su configuración `tag_filters` existente permanece intacta y continúa aplicándose hasta la retirada de la versión v1 el 17 de marzo de 2027, después de lo cual `tag_filters` ya no controla qué métricas se filtran.

<div class="alert alert-warning">Después de que el alcance por tipo de recurso entre en vigor para su organización, su configuración de Terraform <code>tag_filters</code> continúa controlando el filtrado hasta que realice un cambio manual en los filtros de etiquetas por tipo de recurso a través de la interfaz de usuario de Datadog o la API v2. Después de ese punto, su configuración de Terraform <code>tag_filters</code> ya no controla qué métricas se filtran. Para seguir administrando filtros en Terraform, mueva su configuración a <code>resource_type_tag_filters</code>.</div>

## Próximos pasos {#next-steps}

1. Compare sus filtros de etiquetas de métricas de AWS en Step Functions, Amazon RDS y AWS Lambda con los casos de la sección [Cambios en el comportamiento de las métricas](#metric-behavior-changes).
2. Confirme que las métricas enumeradas en la sección [Cambios en el comportamiento de las métricas](#metric-behavior-changes) se recopilen o filtren de la manera que espera, y actualice los paneles o monitores que dependan de ellas.
3. Si llama al punto de conexión de filtrado v1 desde scripts, trabajos de CI u otras herramientas, mueva esas llamadas a la [API de integración de AWS v2][1], o administre los filtros en la [configuración de integración de AWS][2] en su lugar.
4. Si administra filtros con Terraform, actualice a la versión del proveedor `4.30.0` o posterior y mueva su configuración `tag_filters` a `resource_type_tag_filters`.

## ¿Necesita ayuda? {#need-help}

Si necesita ayuda para identificar cuáles de sus filtros, monitores o paneles se ven afectados, comuníquese con [Soporte de Datadog][3].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/api/latest/aws-integration/
[2]: https://app.datadoghq.com/integrations/amazon-web-services
[3]: /es/help/
[4]: /es/getting_started/tagging/#define-tags