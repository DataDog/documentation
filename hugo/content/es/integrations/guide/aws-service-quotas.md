---
description: Realice un seguimiento de cuánto de cada cuota de servicio de AWS está
  utilizando una cuenta y consulte los límites de cuota aplicados.
further_reading:
- link: /getting_started/integrations/aws/
  tag: Documentación
  text: Primeros pasos con AWS
- link: /ddsql_editor/
  tag: Documentación
  text: DDSQL Editor
- link: https://docs.aws.amazon.com/servicequotas/latest/userguide/intro.html
  tag: Sitio externo
  text: Documentación de AWS Service Quotas
title: Monitoree AWS Service Quotas
---
## Descripción general {#overview}

[Las cuotas de servicio de AWS][1] limitan cuánto de un servicio puede usar una cuenta en una región. El monitoreo de cuotas de servicio informa cuánto de cada cuota está consumiendo una cuenta, para que pueda alertar antes de que se alcance una cuota en lugar de después de que una solicitud sea limitada o rechazada.

Datadog recopila los límites de cuota aplicados para la cuenta, lee las métricas de uso de AWS correspondientes de CloudWatch e informa el uso como un porcentaje del límite en la métrica `aws.servicequota.percentage_used`. Los límites provienen de la recopilación de recursos, por lo que la recopilación de recursos debe estar habilitada para la cuenta.

## Configuración {#setup}

1. En Datadog, vaya a la [página de integración de AWS][2], haga clic en la pestaña {{< ui >}}General{{< /ui >}} y seleccione una cuenta de AWS.
1. Verifique que la recopilación de recursos esté habilitada para la cuenta. El interruptor {{< ui >}}Enable service quota tracking{{< /ui >}} solo está disponible si la recopilación de recursos está habilitada.
1. Active {{< ui >}}Enable service quota tracking{{< /ui >}}. Los datos pueden tardar hasta 24 horas en aparecer.

<div class="alert alert-info">
El monitoreo de cuotas de servicio hace llamadas a CloudWatch <code>GetMetricData</code> mediante la API cada 30 minutos en cada región habilitada. AWS factura estas llamadas a su cuenta.
</div>

## Datos recopilados {#data-collected}

Datadog recopila los límites de cuota para cada servicio de AWS que informa cuotas para su cuenta. Informa los porcentajes de uso para un conjunto más pequeño de servicios, identificados por la etiqueta `service_code`:

| Servicio | `service_code` |
| --- | --- |
| Amazon EC2 | `ec2` |
| Amazon VPC | `vpc` |
| AWS Lambda | `lambda` |
| Elastic Load Balancing | `elasticloadbalancing` |
| Amazon RDS | `rds` |
| Amazon DynamoDB | `dynamodb` |
| AWS IAM | `iam` |
| Amazon CloudWatch Logs | `logs` |
| AWS KMS | `kms` |

`aws.servicequota.percentage_used` está etiquetado con `service_code`, `quota_code`, `quota_name`, `region` y `adjustable`, junto con las etiquetas de su cuenta. Úsela en [paneles][3] y [monitores][4] como cualquier otra métrica.

El panel [AWS Service Quota Usage][6] preconfigurado muestra estos datos para sus cuentas, filtrables por servicio, región, cuenta y si la cuota puede aumentarse. Clónelo para agregar sus propios widgets.

**Nota**: AWS no publica una métrica de uso para cada cuota, por lo que Datadog informa un porcentaje solo para las cuotas que tienen una. Los límites de las cuotas sin una métrica de uso y de las cuotas de servicios fuera de esta lista también se recopilan.

## Consultar límites de cuota {#query-quota-limits}

`aws.servicequota.percentage_used` informa qué tan cerca está una cuenta de una cuota, pero no el valor del límite en sí. También cubre solo los servicios enumerados en la sección [Datos recopilados](#data-collected). Para ver los límites aplicados para cada cuota recopilada para su cuenta, consúltelos en el [DDSQL Editor][5] y, opcionalmente, guarde los resultados en un panel.

1. Vaya al [DDSQL Editor][5] e ingrese la siguiente consulta. Reemplace `<ACCOUNT_ID>` con su ID de cuenta de AWS y `<SERVICE_CODE>` con un servicio, como `ec2`:

   {{< code-block lang="sql" >}}
SELECT
  CASE
    WHEN q.global_quota OR split_part(q.quota_arn, ':', 4) = '' THEN 'GLOBAL'
    ELSE split_part(q.quota_arn, ':', 4)
  END                 AS region,
  q.account_id,
  q.service_code,
  q.quota_code,
  q.quota_name,
  q.value             AS limit_value,
  u.value             AS percent_used,
  q.adjustable
FROM aws.service_quotas_service_quota q
LEFT JOIN dd.metrics_scalar(
  'reduce(max:aws.servicequota.percentage_used{*} by {aws_account,service_code,quota_code,region}, max)'
) u
  ON  u.tags->'aws_account'  = q.account_id
  AND u.tags->'service_code' = q.service_code
  AND u.tags->'quota_code'   = lower(q.quota_code)
  AND u.tags->'region'       = split_part(q.quota_arn, ':', 4)
WHERE q.account_id   = '<ACCOUNT_ID>'
  AND q.service_code = '<SERVICE_CODE>'
ORDER BY
  percent_used DESC NULLS LAST,
  region,
  q.quota_name
LIMIT 100
   {{< /code-block >}}

1. Haga clic en {{< ui >}}Run{{< /ui >}} para verificar los resultados, luego haga clic en {{< ui >}}Save{{< /ui >}} para guardar la consulta.
1. Haga clic en {{< ui >}}Save to dashboard{{< /ui >}} y elija el panel al que desea agregarlo.
1. Seleccione las columnas que desea mostrar en el widget.

Cada fila es una cuota en una región, con el límite que Datadog recopiló, el porcentaje de ese límite en uso y si la cuota se puede aumentar. Las cuotas más cercanas a su límite se enumeran primero.

**Nota**: La consulta devuelve una fila por cuota por región, y la mayoría de las cuentas tienen más cuotas que el `LIMIT` de 100 filas. Mantenga la ordenación predeterminada por `percent_used` o agregue una región a la cláusula `WHERE`. Ordenar solo por región devuelve cuotas de la primera región únicamente.

Para ver todos los servicios de la cuenta, elimine la línea `AND q.service_code = '<SERVICE_CODE>'` de la cláusula `WHERE`. Para buscar una sola cuota en todas las regiones, reemplace esa línea con un filtro de código de cuota, como `AND q.quota_code = 'L-1216C47A'`. Estas comparaciones distinguen entre mayúsculas y minúsculas, y los valores `quota_code` están en mayúsculas. La consulta convierte el código a minúsculas al unirlo con la métrica, porque Datadog convierte los valores de las etiquetas de métrica a minúsculas.

Tenga en cuenta lo siguiente sobre los resultados:

- **`region`** se deriva del ARN de la cuota. Las cuotas que se aplican a toda la cuenta, como la mayoría de las cuotas de IAM, se reportan como `GLOBAL`.
- **`percent_used`** está vacío cuando AWS no publica ninguna métrica de uso para esa cuota. El límite sigue siendo preciso; solo el porcentaje no está disponible.
- **`limit_value`** está en la unidad que AWS reporta para esa cuota, la cual es un conteo simple para la mayoría de las cuotas y un tamaño o una tasa para el resto. Las unidades no son comparables entre cuotas, así que evite clasificar cuotas no relacionadas solo por este valor.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.aws.amazon.com/general/latest/gr/aws_service_limits.html
[2]: https://app.datadoghq.com/integrations/amazon-web-services
[3]: /es/dashboards/
[4]: /es/monitors/types
[5]: /es/ddsql_editor/
[6]: https://app.datadoghq.com/dash/integration/aws_servicequotas