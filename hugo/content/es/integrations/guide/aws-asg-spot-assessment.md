---
description: Identifique los grupos de AWS Auto Scaling para evaluar la migración
  a Spot, compare los ahorros estimados y revise los tipos de instancia compatibles.
further_reading:
- link: integrations/amazon_web_services/
  tag: Documentación
  text: Integración de AWS
- link: cloud_cost_management/setup/aws/
  tag: Documentación
  text: Configurar AWS Cloud Cost Management
title: Evaluar grupos de AWS Auto Scaling para la migración a Spot
---
{{< callout url="https://www.datadoghq.com/product-preview/spot-migration-assessment/" header="false" >}}
La evaluación de migración a Spot está en versión preliminar. Complete el formulario para solicitar acceso.
{{< /callout >}}

## Descripción general {#overview}

<!-- vale Datadog.words_case_insensitive = NO -->
La evaluación de migración a Spot identifica los grupos de Amazon EC2 Auto Scaling (ASG) que son candidatos para pasar de instancias bajo demanda a instancias Spot. Úsela para comparar los ahorros mensuales estimados, revisar el potencial de Spot e inspeccionar los tipos de instancia de reemplazo compatibles en las cuentas y regiones de AWS conectadas.
<!-- vale Datadog.words_case_insensitive = YES -->

La evaluación utiliza los datos de recursos de AWS que recopila Datadog, hasta 30 días de métricas de ASG y datos de precios e interrupciones de AWS. Cuando está disponible, Cloud Cost Management proporciona la línea base de costos de cómputo actual.

El potencial de Spot ayuda a priorizar los grupos para su investigación. Antes de migrar, valide que la aplicación pueda tolerar interrupciones y ejecutarse en los tipos de instancia sugeridos. La evaluación no cambia los recursos de AWS.

## Configuración {#setup}

1. [Conecte las cuentas de AWS][1] que contienen los ASG.
2. Habilite la recopilación de recursos para esas cuentas y regiones con los [permisos de recopilación de recursos de la integración de AWS][2]. La evaluación necesita información de los ASG y la configuración de inicio de EC2 que utilizan esos grupos.
3. En la pestaña **Metric Collection** de la integración de AWS, habilite el espacio de nombres `AWS/AutoScaling`. Verifique que los filtros de métricas incluyan `aws.autoscaling.group_in_service_instances`. No necesita habilitar el espacio de nombres `AWS/EC2`.
4. (Recomendado) [Habilite las métricas de grupo en AWS][3], incluyendo `GroupInServiceInstances`, para que las estimaciones puedan utilizar el historial de instancias en ejecución.
5. (Opcional) [Configure Cloud Cost Management para AWS][8] para basar las estimaciones de costos actuales en sus costos reales de AWS. Sin datos de costos para un ASG, la evaluación utiliza precios públicos bajo demanda.

Las estimaciones son más representativas con un historial completo de 30 días. Si falta el historial de las instancias, las estimaciones utilizan la capacidad deseada configurada del ASG cuando es posible.

## Buscar grupos para evaluar {#find-groups-to-evaluate}

1. Abra [Evaluación de migración a Spot][4].
2. Verifique la marca de tiempo **Assessed** para ver cuándo se actualizó la evaluación por última vez. Los resultados reflejan la última evaluación completada.
3. Filtre por cuenta o región de AWS, o busque un ASG por nombre. Use **Spot candidacy** para filtrar por la calificación de **Spot potential**.
4. Revise los ahorros mensuales estimados y la calificación **Spot potential** de cada grupo.
5. Seleccione un ASG para abrir sus detalles.

La evaluación cubre los grupos en ejecución configurados para usar solo instancias bajo demanda. Los resultados no son un inventario completo de sus ASG. Los siguientes grupos no aparecen en la evaluación:

- Grupos ya configurados para Spot
- Grupos que utilizan capacidad ponderada o selección de instancias basada en atributos
- Grupos a los que les faltan los datos de recursos o de mercado necesarios para completar una evaluación

Los grupos con capacidad insuficiente están ocultos de forma predeterminada. Para inspeccionar estos grupos, seleccione **Show ASGs outside migration scope** (si está disponible).

### Interpretar la calificación de potencial de Spot {#interpret-the-spot-potential-rating}

| Potencial de Spot | Cómo usarlo |
| --- | --- |
| **HIGH** | Los tipos de reemplazo disponibles, los datos de interrupciones y los ahorros estimados hacen que el grupo sea un candidato sólido para Spot. Valide el comportamiento de la aplicación antes de migrar. |
| **MEDIUM** | El grupo tiene potencial para Spot, pero algunas señales de evaluación necesitan una revisión adicional. Revise la explicación y la evidencia de respaldo del panel de detalles antes de migrar. |
| **LOW** | Revise la explicación en el panel de detalles. El grupo podría carecer de suficientes instancias, diversidad de reemplazos compatibles o ahorros estimados positivos. |

Una calificación alta no garantiza la capacidad de Spot ni la resiliencia de la aplicación. La falta de historial o una única zona de disponibilidad no hacen, por sí solos, que un grupo no sea apto para Spot.

## Revisar un grupo {#review-a-group}

Use el panel de detalles para inspeccionar:

- **Monthly costs**: Compare la línea base actual con el costo proyectado y los ahorros estimados.
- **Projected cost at your Spot mix**: Ajuste el porcentaje de Spot para comparar escenarios de costos.
- **Spot pricing by instance type**: Revise los tipos sugeridos, los precios públicos por hora, las zonas de disponibilidad y el riesgo de interrupción.
- **Spot potential**: Revise la evidencia detrás de la calificación, incluida la capacidad observada, la conexión del balanceador de carga y la diversidad de reemplazos.
- **Instance and cost history**: Inspeccione el historial de instancias en ejecución y costos de cómputo cuando los datos estén disponibles.

Los tipos de reemplazo se evalúan para determinar la compatibilidad de hardware con los tipos de instancia actuales. Valide la compatibilidad de AMI, el rendimiento de la aplicación, el almacenamiento y los requisitos de red antes de usarlos. Configure varios tipos de instancia adecuados para que AWS tenga más opciones de capacidad.

El riesgo de interrupción proviene del [AWS Spot Instance Advisor][6] y describe los rangos históricos de interrupción. No predice interrupciones para una instancia específica. Considere usar más de una zona de disponibilidad y siga las [mejores prácticas de AWS Spot][7] al planificar una migración.

## Comprender las estimaciones de ahorro {#understand-savings-estimates}

El escenario predeterminado modela **50% de capacidad Spot y 50% bajo demanda**. Las estimaciones mensuales utilizan 730 horas y, cuando está disponible, la cantidad promedio observada de instancias en ejecución. Sin ese historial, la estimación de precio público asume que la capacidad deseada configurada se ejecuta durante el mes.

La línea base de costos actual depende de la disponibilidad de datos:

| Línea base | Lo que representa |
| --- | --- |
| **Current monthly** | Costo de cómputo mensual estimado a partir de los costos netos amortizados de AWS registrados en Cloud Cost Management, sin ajustes de costos personalizados. |
| **Modeled current monthly** | Costo de cómputo estimado a precios públicos bajo demanda, ajustado por el **On-Demand discount** que ingrese. |

El costo proyectado combina la parte restante de la línea base actual con los precios públicos de Spot para los tipos de reemplazo. Por ejemplo, tome una línea base mensual de 1.000 $ y una estimación de 400 $ para la misma capacidad totalmente en Spot. Una combinación del 50% de Spot proyecta 700 $ por mes, o un ahorro estimado de 300 $.

Para estimaciones de precio público, ingrese un **On-Demand discount** efectivo para comparar Spot con las tarifas bajo demanda con descuento. Este control no aplica otro descuento a los costos de Cloud Cost Management. Un descuento que elimina los ahorros positivos puede cambiar el potencial de Spot a **LOW**.

Para explorar otros porcentajes, ajuste el porcentaje de Spot en **Projected cost at your Spot mix**. Esto actualiza los costos proyectados y los ahorros estimados para la combinación seleccionada. El potencial de Spot sigue reflejando el escenario predeterminado del 50%.

Las estimaciones de precio público utilizan precios de Linux y excluyen los cargos por licencias de software. Las estimaciones cubren los costos de cómputo y no garantizan una reducción en la factura de AWS. El escenario de Cloud Cost Management asume que los compromisos liberados por la migración pueden utilizarse en otro lugar. Revise la utilización de Savings Plans y Reserved Instances antes de actuar sobre los ahorros estimados.

## Solucionar problemas de resultados de evaluación faltantes o desactualizados {#troubleshoot-missing-or-stale-assessment-results}

| Lo que ve | Qué verificar |
| --- | --- |
| **Assessment is being prepared** | Aún no hay una evaluación completada disponible. Verifique la recopilación de recursos y los permisos, luego regrese después de que se complete una evaluación. |
| Falta un ASG | Borre los filtros de la tabla y seleccione **Show ASGs outside migration scope**. Verifique la recopilación de cuentas y regiones, las instancias en ejecución y la configuración de grupos admitidos. La falta de configuraciones de lanzamiento, precios o datos de interrupción puede impedir una evaluación. |
| No hay historial de instancias en ejecución | Verifique la publicación de la métrica del grupo de AWS y la recopilación de `aws.autoscaling.group_in_service_instances` por parte de Datadog. La recopilación recién habilitada no proporciona inmediatamente un historial completo de 30 días. |
| Estimaciones de precios públicos en lugar de costos de Cloud Cost Management | Verifique la [configuración de AWS Cloud Cost Management][8] y los datos de costos atribuidos al ASG para el período de evaluación. Los precios públicos son la alternativa cuando no hay datos de costos utilizables disponibles. |
| Falta un gráfico de historial | Los gráficos se ocultan cuando los datos no están disponibles. El historial de costos disponible aún puede aparecer sin el historial de instancias en ejecución. |
Resultados | **desactualizados** | La evaluación mostrada tiene más de 48 horas de antigüedad. Verifique la configuración de recopilación y comuníquese con [Soporte de Datadog][5] si los resultados siguen desactualizados. Al actualizar la página se carga la última evaluación completada. |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/getting_started/integrations/aws/
[2]: /es/integrations/amazon_web_services/#resource-collection
[3]: https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-metrics.html#as-enable-group-metrics
[4]: https://app.datadoghq.com/integrations/amazon-web-services/spot-assessment
[5]: /es/help/
[6]: https://aws.amazon.com/ec2/spot/instance-advisor/
[7]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-best-practices.html
[8]: /es/cloud_cost_management/setup/aws/