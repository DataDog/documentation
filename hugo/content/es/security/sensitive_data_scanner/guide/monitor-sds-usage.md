---
description: Grafique y cree alertas sobre el volumen de datos que escanea Sensitive
  Data Scanner, desglosado por producto y servicio, utilizando la métrica de uso estimado
  de bytes escaneados.
further_reading:
- link: /account_management/billing/usage_metrics/
  tag: Documentación
  text: Obtenga más información sobre las métricas de uso estimado
- link: /security/sensitive_data_scanner/
  tag: Documentación
  text: Configure Sensitive Data Scanner
- link: /metrics/explorer/
  tag: Documentación
  text: Obtenga más información sobre el Metrics Explorer
- link: /monitors/types/metric/
  tag: Documentación
  text: Aprenda a configurar monitores de métricas
title: Monitoree el uso de Sensitive Data Scanner
---
## Descripción general {#overview}

Sensitive Data Scanner informa el volumen de datos que escanea en Logs, APM, RUM y Eventos con la `datadog.estimated_usage.sds.scanned_bytes` [métrica de uso estimado][1]. Utilice esta guía para realizar un seguimiento del volumen escaneado en un gráfico o crear una alerta sobre él, y para leer correctamente el desglose por producto y servicio. Esta guía es para equipos que gestionan la adopción o el costo de Sensitive Data Scanner y desean ver qué productos y servicios generan el volumen escaneado.

La métrica incluye las siguientes etiquetas:

`product`
: El producto del que provienen los datos escaneados: Logs, APM, RUM o Eventos.

`service`
: El servicio del que provienen los datos escaneados. Los datos sin una etiqueta `service` se agrupan bajo `service:unknown`. Algunos datos de Eventos y Logs aparecen bajo `service:undefined` en su lugar. Considere ambos valores como datos sin servicio al leer el desglose.

`scanning_group_id`
: El grupo de escaneo que escaneó los datos. El valor `scanning_group_id:global` evita que el mismo evento se cuente varias veces cuando diferentes grupos de escaneo lo escanean. Exclúyalo de sus consultas. No afecta la facturación.

## Requisitos previos {#prerequisites}

Antes de comenzar, verifique que tiene:

- Sensitive Data Scanner configurado con grupos de escaneo y reglas de escaneo. Consulte [Configurar Sensitive Data Scanner][2] para obtener más información.
- [Permisos][3] para crear paneles o monitores.

## Graficar el volumen escaneado por producto y servicio {#graph-scanned-volume-by-product-and-service}

1. Navegue a [Metrics Explorer][4] o agregue un widget de series temporales a un [panel][5].
1. En el campo de métrica, seleccione `datadog.estimated_usage.sds.scanned_bytes`.
1. En el campo {{< ui >}}from{{< /ui >}}, agregue `!scanning_group_id:global` para excluir el grupo de escaneo global.
1. Establezca el desglose espacial en `sum` y agrupe por `product` y `service`.
1. Aplique la función `as_count()` para graficar los bytes escaneados en cada intervalo. La consulta resultante es:

   ```
   sum:datadog.estimated_usage.sds.scanned_bytes{!scanning_group_id:global} by {product,service}.as_count()
   ```

## Cree un monitor sobre el volumen escaneado {#create-a-monitor-on-scanned-volume}

1. Navegue a [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}}][6] y seleccione el tipo de monitor {{< ui >}}Metric{{< /ui >}}.
1. En la sección {{< ui >}}Define the metric{{< /ui >}}, ingrese la misma consulta:

   ```
   sum:datadog.estimated_usage.sds.scanned_bytes{!scanning_group_id:global} by {product,service}.as_count()
   ```

1. Establezca la agregación de la consulta del monitor en {{< ui >}}sum{{< /ui >}} y elija una ventana de evaluación, por ejemplo, el último período de 1 hora. El prefijo `sum` en la consulta agrega los datos solo entre etiquetas. De forma predeterminada, el monitor promedia los valores a lo largo de la ventana. Las consultas que utilizan `as_count()` requieren `sum` para evaluar el total de bytes en la ventana.
1. En la sección {{< ui >}}Set alert conditions{{< /ui >}}, establezca un umbral en bytes para la ventana de evaluación. Para establecer una línea base, revise los bytes escaneados para el mismo tamaño de ventana durante 1-2 semanas y, luego, establezca el umbral por encima de esa línea base.
1. Configure [notificaciones][7] y agregue un mensaje de monitor que mencione al equipo responsable del servicio afectado.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/billing/usage_metrics/
[2]: /es/security/sensitive_data_scanner/
[3]: /es/account_management/rbac/permissions/
[4]: https://app.datadoghq.com/metric/explorer
[5]: /es/dashboards/
[6]: https://app.datadoghq.com/monitors/create/metric
[7]: /es/monitors/notify/