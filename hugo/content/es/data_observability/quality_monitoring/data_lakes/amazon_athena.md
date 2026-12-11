---
description: Conecte Amazon Athena a Datadog Data Observability para monitorear el
  historial de consultas, fallas, rendimiento y costos.
further_reading:
- link: /data_observability/quality_monitoring/data_lakes/aws_glue/
  tag: Documentación
  text: AWS Glue
- link: /data_observability/lineage/
  tag: Documentación
  text: Linaje de Data Observability
- link: /integrations/amazon-web-services/
  tag: Documentación
  text: Integración de AWS
- link: /monitors/types/data_observability/
  tag: Documentación
  text: Seguimiento de Data Observability
title: Historial de consultas de Amazon Athena
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
El monitoreo del historial de consultas de Amazon Athena está en versión preliminar. Comuníquese con su representante de Datadog para habilitarlo en su organización.
{{< /callout >}}

## Descripción general {#overview}

La integración de Amazon Athena recopila el historial de las consultas que se ejecutan en sus grupos de trabajo de Athena. Úselo para:

- Realice un seguimiento del volumen de consultas, los datos escaneados y la duración en los grupos de trabajo y regiones.
- Encuentre consultas fallidas y de larga duración.
- Estime el costo de cómputo de las consultas de Athena.
- Cree un linaje entre las tablas de AWS Glue que sus consultas leen y escriben.

{{< img src="data_observability/amazon_athena/query-history-explorer.png" alt="Consultas de Athena en Data Observability, que muestran consultas normalizadas con grupo de trabajo, recuento, duración, bytes escaneados y costo estimado." style="width:100%;" >}}

Datadog recopila metadatos de consultas de la API de Athena. No lee los resultados de las consultas ni accede a la ubicación de los resultados de sus consultas en Amazon S3.

## Requisitos previos {#prerequisites}

Antes de comenzar, asegúrese de tener:

- Una [cuenta de AWS conectada en Datadog][1].
- Permisos de IAM para modificar las políticas del rol de Datadog.
- (Recomendado) La [integración de AWS Glue][2] configurada para la misma cuenta de AWS, para que Datadog pueda vincular las consultas a sus tablas de Glue en el linaje.

## Agregue los permisos de IAM requeridos {#add-required-iam-permissions}

Adjunte la siguiente política al rol de IAM de Datadog configurado para su integración de AWS:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AthenaQueryHistory",
      "Effect": "Allow",
      "Action": [
        "athena:ListQueryExecutions",
        "athena:BatchGetQueryExecution",
        "athena:ListWorkGroups"
      ],
      "Resource": "*"
    }
  ]
}
```

## Configure el historial de consultas {#configure-query-history}

1. Navegue a [{{< ui >}}Datadog Data Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][3].
2. Haga clic en {{< ui >}}Configure{{< /ui >}} junto a Amazon Athena.
3. Seleccione una cuenta de AWS existente que ya esté conectada a Datadog, o agregue una nueva. Para obtener ayuda sobre cómo agregar una cuenta nueva, consulte la [documentación de integración de AWS][1]. Luego, haga clic en {{< ui >}}Next{{< /ui >}}.
4. Habilite el interruptor {{< ui >}}Athena query history{{< /ui >}}.
5. Haga clic en {{< ui >}}Add AWS Region{{< /ui >}} y seleccione una región.
6. (Opcional) Ingrese los nombres de los grupos de trabajo para monitorear en esa región:
   - **Deje la lista vacía** para descubrir y monitorear todos los grupos de trabajo en la región, incluidos los grupos de trabajo creados posteriormente.
   - **Ingrese uno o más nombres de grupo de trabajo** para monitorear solo esos grupos de trabajo.

   Datadog no verifica los nombres de los grupos de trabajo con AWS durante la configuración, así que asegúrese de que cada nombre coincida con un grupo de trabajo existente.
7. Repita los pasos 5 y 6 para cada región adicional.

   {{< img src="data_observability/amazon_athena/query-history-configuration.png" alt="Configuración de Amazon Athena con el historial de consultas habilitado, una región seleccionada y los permisos de IAM requeridos." style="width:100%;" >}}

8. Haga clic en {{< ui >}}Add Account{{< /ui >}}.

Para dejar de monitorear una región, elimínela de la configuración. Para dejar de monitorear todas las regiones, deshabilite el interruptor {{< ui >}}Athena query history{{< /ui >}}.

## Cómo se recopila el historial de consultas {#how-query-history-is-collected}

- Datadog sincroniza el historial de consultas cada hora para cada grupo de trabajo configurado.
- La primera sincronización recopila las consultas enviadas en las últimas 24 horas. Datadog no incorpora consultas más antiguas de forma retroactiva.
- Datadog recopila las consultas una vez que han finalizado: exitosas, fallidas o canceladas. El historial de consultas no incluye las consultas en cola ni en curso.

Las consultas recopiladas pueden tardar más de una hora en aparecer, dependiendo de cuándo finalicen en relación con el horario de sincronización.

### Datos recopilados {#collected-data}

Para cada consulta, Datadog recopila:

- El texto SQL, el tipo de sentencia, el catálogo y la base de datos.
- El grupo de trabajo, la región de AWS y la versión del motor de Athena.
- El estado final y, para las consultas fallidas, la categoría y el tipo de error.
- Estadísticas de tiempo, incluyendo el tiempo total, de cola, de planificación y de ejecución del motor.
- Datos escaneados y, para consultas de reserva de capacidad, el recuento de DPU.
- Si Athena reutilizó un resultado de consulta anterior.

## Estimaciones de costo {#cost-estimates}

Datadog clasifica cada consulta según cómo Athena facturó su cómputo:

| Modo de facturación | Descripción |
|--------------|-------------|
| Bajo demanda | Athena facturó la consulta según los datos escaneados. |
| Reserva de capacidad | La consulta se ejecutó en capacidad aprovisionada. |
| Desconocido | Athena no devolvió suficiente información para clasificar la consulta. |

Según el modo de facturación, Datadog informa dos medidas de costo:

- **Costo estimado bajo demanda**: El cargo de cómputo estimado para consultas facturadas bajo demanda. Esta medida no se informa para consultas de reserva de capacidad, porque el costo de la reserva no es atribuible a una consulta individual.
- **Equivalente bajo demanda**: Lo que costaría la consulta según las tarifas bajo demanda, en función de los datos escaneados. Esta medida se informa tanto para consultas bajo demanda como para consultas de reserva de capacidad. Úsela para comparar cargas de trabajo o evaluar si un grupo de trabajo es adecuado para reservas de capacidad. No representa el gasto real.

Ambas medidas cubren solo el cómputo de consultas de Athena. Excluyen las tarifas de capacidad reservada, el almacenamiento y las solicitudes de Amazon S3, la transferencia de datos, los cargos de AWS Glue Data Catalog, los cargos de conectores federados y cualquier descuento, crédito o tarifa negociada.

## Linaje {#lineage}

Datadog analiza el texto SQL de las consultas recopiladas para crear un linaje entre las tablas de AWS Glue que cada consulta lee y escribe. Las consultas realizadas en el catálogo predeterminado `AwsDataCatalog` se vinculan a las tablas correspondientes de la [integración de AWS Glue][2]. Para obtener más información, consulte [Linaje][4].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/integrations/amazon-web-services/
[2]: /es/data_observability/quality_monitoring/data_lakes/aws_glue/
[3]: https://app.datadoghq.com/data-obs/settings/integrations
[4]: /es/data_observability/lineage/