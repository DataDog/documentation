---
description: 'Descontinuación de las métricas de AWS Application Load Balancer en
  el espacio de nombres aws.elb.*: métricas afectadas, línea de tiempo y pasos de
  migración.'
further_reading:
- link: /integrations/amazon_elb/
  tag: Documentación
  text: Integración de Amazon ELB
- link: /integrations/amazon_web_services/
  tag: Documentación
  text: Integración de AWS
private: true
title: Descontinuación de las métricas de Application Load Balancer en el espacio
  de nombres aws.elb
---
## Descripción general {#overview}

Esta guía se aplica solo a los clientes de Datadog contactados por [Datadog Support][2] sobre un comportamiento heredado en la integración de AWS de Datadog. En su cuenta, las métricas de AWS Application Load Balancer (ALB) se reportaban bajo los espacios de nombres `aws.applicationelb.*` y `aws.elb.*`. En junio de 2026, Datadog eliminó este reporte dual heredado para que las métricas de ALB se reporten solo bajo `aws.applicationelb.*`, que es el espacio de nombres correcto y previsto.

**Las métricas de Classic ELB no se ven afectadas.** Continúan reportándose bajo `aws.elb.*`.

Si tiene métricas de ALB en monitores, paneles o notebooks que hacen referencia al espacio de nombres `aws.elb.*`, actualice esas consultas para usar `aws.applicationelb.*` en su lugar.

## Por qué este cambio {#why-this-change}

Cuando AWS introdujo Application Load Balancers en 2016, Datadog comenzó a reportar métricas de ALB bajo `aws.applicationelb.*` y `aws.elb.*` para ayudar a los clientes que migraban de Classic ELB a ALB. Este reporte dual no ha estado habilitado para clientes nuevos desde 2018.

Classic ELB y ALB reportan conjuntos de métricas diferentes y superpuestos. Tener los mismos nombres de métricas bajo dos espacios de nombres ha generado confusión sobre lo que representa cada métrica. Eliminar el reporte dual heredado hizo que el monitoreo fuera más claro y consistente.

## Línea de tiempo {#timeline}

Datadog eliminó las métricas de ALB heredadas del espacio de nombres `aws.elb.*` en junio de 2026. Si aún no lo ha hecho, revise y actualice cualquier monitor, panel o notebook afectado.

## Quién está afectado {#who-is-affected}

Usted está afectado si todas las siguientes afirmaciones son ciertas:

- Tiene instalada la integración de Datadog con AWS.
- Recopila métricas del espacio de nombres `AWS/ApplicationELB`.
- Usted usa Application Load Balancers en una o más cuentas de AWS integradas.
- Su organización se encuentra en el sitio de Datadog US1.

**Nota**: Datadog Support contacta directamente a todos los clientes afectados. Si no se han comunicado con usted, esta descontinuación no se aplica a su cuenta.

## Cómo identificar las consultas afectadas {#how-to-identify-affected-queries}

Las métricas bajo `aws.elb.*` pueden provenir de Classic ELB o de Application Load Balancer. Use las etiquetas en cada métrica para determinar la fuente:

- Las métricas etiquetadas con `loadbalancer:app/*` provienen de un Application Load Balancer. **Estas se ven afectadas.** Después del cambio, ya no se reportan bajo `aws.elb.*`. Hay métricas equivalentes disponibles bajo `aws.applicationelb.*`.
- Las métricas etiquetadas con `loadbalancername:*` provienen de Classic ELB. **Estas no se ven afectadas.**

**Nota**: Tanto Classic ELB como ALB usan la etiqueta `name:` con el nombre del balanceador de carga como valor. No puede usar `name` por sí sola para distinguir la fuente.

## Encuentre los monitores, paneles y notebooks afectados {#find-affected-monitors-dashboards-and-notebooks}

Para encontrar monitores, paneles y notebooks que hagan referencia a una métrica afectada:

1. Vaya a la [página de Metrics Catalog][1] en Datadog.
2. Busque una métrica en la tabla [Métricas para actualizar](#metrics-to-update-application-load-balancer) que aparece a continuación, como `aws.elb.peak_lcus`.
3. En el panel de detalles de la métrica, abra **Related Assets**.
4. Revise la lista de monitores, paneles y notebooks que utilizan la métrica.
5. Actualice cada activo como se describe en [Qué hacer](#what-to-do).

Si necesita ayuda para identificar los activos afectados en toda su organización, comuníquese con [Datadog Support][2].

## Qué hacer {#what-to-do}

Revise sus monitores, paneles y notebooks en busca de consultas que hagan referencia al espacio de nombres `aws.elb.*`. Según la intención de cada consulta, realice la acción correspondiente:

| Intención de la consulta | Acción |
| --- | --- |
| Monitorear solo Classic ELB | No se requiere ningún cambio. Las métricas de Classic ELB continúan reportándose bajo `aws.elb.*`. |
| Monitorear Application Load Balancer | Actualice las consultas para usar el espacio de nombres `aws.applicationelb.*` en lugar de `aws.elb.*`. |
| Monitorear tanto Classic ELB como Application Load Balancer | Separe las consultas. Mantenga `aws.elb.*` para Classic ELB y cree nuevas consultas que utilicen `aws.applicationelb.*` para Application Load Balancer. |

**Nota**: Los nombres de las métricas de reemplazo bajo `aws.applicationelb.*` coinciden exactamente con los nombres heredados de `aws.elb.*`, excepto por las dos métricas JWT enumeradas en la tabla. Esas métricas tienen un guion bajo adicional entre `jwt` y `validation` en el nuevo nombre.

## Métricas afectadas {#affected-metrics}

Las secciones a continuación enumeran cada métrica bajo `aws.elb.*`: 68 para actualizar, 9 para verificar y 24 no afectadas.

### Métricas para actualizar (Application Load Balancer) {#metrics-to-update-application-load-balancer}

Estas métricas siempre provienen de Application Load Balancers y nunca de Classic Load Balancers. Eran duplicadas de métricas también reportadas bajo `aws.applicationelb.*`. Ahora se reportan solo bajo `aws.applicationelb.*`. Actualice sus consultas para usar la métrica `aws.applicationelb.*` equivalente.

{{% collapse-content title="Ver las 68 métricas" level="h4" expanded=false %}}

| Métrica anterior (`aws.elb.*`) | Métrica actual (`aws.applicationelb.*`) |
| --- | --- |
| `aws.elb.active_connection_count` | `aws.applicationelb.active_connection_count` |
| `aws.elb.active_zonal_shift_host_count` | `aws.applicationelb.active_zonal_shift_host_count` |
| `aws.elb.anomalous_host_count` | `aws.applicationelb.anomalous_host_count` |
| `aws.elb.app_cookie_non_stickiness_count` | `aws.applicationelb.app_cookie_non_stickiness_count` |
| `aws.elb.byoip_util_percentage` | `aws.applicationelb.byoip_util_percentage` |
| `aws.elb.client_tlsnegotiation_error_count` | `aws.applicationelb.client_tlsnegotiation_error_count` |
| `aws.elb.consumed_lcus` | `aws.applicationelb.consumed_lcus` |
| `aws.elb.desync_mitigation_mode_non_compliant_request` | `aws.applicationelb.desync_mitigation_mode_non_compliant_request` |
| `aws.elb.dropped_invalid_header_request_count` | `aws.applicationelb.dropped_invalid_header_request_count` |
| `aws.elb.elbauth_error` | `aws.applicationelb.elbauth_error` |
| `aws.elb.elbauth_failure` | `aws.applicationelb.elbauth_failure` |
| `aws.elb.elbauth_latency` | `aws.applicationelb.elbauth_latency` |
| `aws.elb.elbauth_refresh_token_success` | `aws.applicationelb.elbauth_refresh_token_success` |
| `aws.elb.elbauth_success` | `aws.applicationelb.elbauth_success` |
| `aws.elb.elbauth_user_claims_size_exceeded` | `aws.applicationelb.elbauth_user_claims_size_exceeded` |
| `aws.elb.excessive_low_reputation_packets` | `aws.applicationelb.excessive_low_reputation_packets` |
| `aws.elb.forwarded_invalid_header_request_count` | `aws.applicationelb.forwarded_invalid_header_request_count` |
| `aws.elb.grpc_request_count` | `aws.applicationelb.grpc_request_count` |
| `aws.elb.healthy_state_dns` | `aws.applicationelb.healthy_state_dns` |
| `aws.elb.healthy_state_routing` | `aws.applicationelb.healthy_state_routing` |
| `aws.elb.httpcode_elb_3xx` | `aws.applicationelb.httpcode_elb_3xx` |
| `aws.elb.httpcode_elb_5_0_0` | `aws.applicationelb.httpcode_elb_5_0_0` |
| `aws.elb.httpcode_elb_5_0_2` | `aws.applicationelb.httpcode_elb_5_0_2` |
| `aws.elb.httpcode_elb_5_0_3` | `aws.applicationelb.httpcode_elb_5_0_3` |
| `aws.elb.httpcode_elb_5_0_4` | `aws.applicationelb.httpcode_elb_5_0_4` |
| `aws.elb.httpcode_target_2xx` | `aws.applicationelb.httpcode_target_2xx` |
| `aws.elb.httpcode_target_3xx` | `aws.applicationelb.httpcode_target_3xx` |
| `aws.elb.httpcode_target_4xx` | `aws.applicationelb.httpcode_target_4xx` |
| `aws.elb.httpcode_target_5xx` | `aws.applicationelb.httpcode_target_5xx` |
| `aws.elb.httpfixed_response` | `aws.applicationelb.httpfixed_response` |
| `aws.elb.httpredirect` | `aws.applicationelb.httpredirect` |
| `aws.elb.httpredirect_url_limit_exceeded` | `aws.applicationelb.httpredirect_url_limit_exceeded` |
| `aws.elb.ipv_6processed_bytes` | `aws.applicationelb.ipv_6processed_bytes` |
| `aws.elb.ipv_6request_count` | `aws.applicationelb.ipv_6request_count` |
| `aws.elb.jwtvalidation_failure_count` | `aws.applicationelb.jwt_validation_failure_count` |
| `aws.elb.jwtvalidation_success_count` | `aws.applicationelb.jwt_validation_success_count` |
| `aws.elb.lambda_internal_error` | `aws.applicationelb.lambda_internal_error` |
| `aws.elb.lambda_target_processed_bytes` | `aws.applicationelb.lambda_target_processed_bytes` |
| `aws.elb.lambda_user_error` | `aws.applicationelb.lambda_user_error` |
| `aws.elb.low_reputation_packets_dropped` | `aws.applicationelb.low_reputation_packets_dropped` |
| `aws.elb.low_reputation_requests_denied` | `aws.applicationelb.low_reputation_requests_denied` |
| `aws.elb.mitigated_host_count` | `aws.applicationelb.mitigated_host_count` |
| `aws.elb.new_connection_count` | `aws.applicationelb.new_connection_count` |
| `aws.elb.non_sticky_request_count` | `aws.applicationelb.non_sticky_request_count` |
| `aws.elb.peak_lcus` | `aws.applicationelb.peak_lcus` |
| `aws.elb.peak_lcus.maximum` | `aws.applicationelb.peak_lcus.maximum` |
| `aws.elb.peak_lcus.samplecount` | `aws.applicationelb.peak_lcus.samplecount` |
| `aws.elb.peak_lcus.sum` | `aws.applicationelb.peak_lcus.sum` |
| `aws.elb.processed_bytes` | `aws.applicationelb.processed_bytes` |
| `aws.elb.rejected_connection_count` | `aws.applicationelb.rejected_connection_count` |
| `aws.elb.request_count_per_target` | `aws.applicationelb.request_count_per_target` |
| `aws.elb.reserved_lcus` | `aws.applicationelb.reserved_lcus` |
| `aws.elb.rule_evaluations` | `aws.applicationelb.rule_evaluations` |
| `aws.elb.target_connection_error_count` | `aws.applicationelb.target_connection_error_count` |
| `aws.elb.target_control_active_channel_count` | `aws.applicationelb.target_control_active_channel_count` |
| `aws.elb.target_control_channel_error_count` | `aws.applicationelb.target_control_channel_error_count` |
| `aws.elb.target_control_new_channel_count` | `aws.applicationelb.target_control_new_channel_count` |
| `aws.elb.target_control_processed_bytes` | `aws.applicationelb.target_control_processed_bytes` |
| `aws.elb.target_control_request_count` | `aws.applicationelb.target_control_request_count` |
| `aws.elb.target_control_request_reject_count` | `aws.applicationelb.target_control_request_reject_count` |
| `aws.elb.target_control_work_queue_length` | `aws.applicationelb.target_control_work_queue_length` |
| `aws.elb.target_response_time.average` | `aws.applicationelb.target_response_time.average` |
| `aws.elb.target_response_time.maximum` | `aws.applicationelb.target_response_time.maximum` |
| `aws.elb.target_response_time.p50` | `aws.applicationelb.target_response_time.p50` |
| `aws.elb.target_response_time.p90` | `aws.applicationelb.target_response_time.p90` |
| `aws.elb.target_response_time.p95` | `aws.applicationelb.target_response_time.p95` |
| `aws.elb.target_response_time.p99` | `aws.applicationelb.target_response_time.p99` |
| `aws.elb.target_tlsnegotiation_error_count` | `aws.applicationelb.target_tlsnegotiation_error_count` |
| `aws.elb.unhealthy_routing_request_count` | `aws.applicationelb.unhealthy_routing_request_count` |
| `aws.elb.unhealthy_state_dns` | `aws.applicationelb.unhealthy_state_dns` |
| `aws.elb.unhealthy_state_routing` | `aws.applicationelb.unhealthy_state_routing` |

{{% /collapse-content %}}

### Métricas a verificar (pueden verse afectadas) {#metrics-to-verify-may-be-affected}

Estos nombres de métricas existen tanto en Classic ELB como en Application Load Balancer. Que se vieran afectadas dependía del tipo de balanceador de carga del que provenían. Utilice la lógica de etiquetas en [Cómo identificar las consultas afectadas](#how-to-identify-affected-queries) para determinar la fuente.

**Nota**: Tres de las métricas coincidentes cambiaron su comportamiento al migrar, más allá del cambio de espacio de nombres:

- **`aws.elb.request_count`** → `aws.applicationelb.request_count`: la métrica heredada es una tasa (dividida por 60); el reemplazo es un conteo. Después de migrar, agregue `.as_rate()` o ajuste la consulta para tratar la métrica como un conteo.
- **`aws.elb.httpcode_elb_4xx`** y **`aws.elb.httpcode_elb_5xx`** → `aws.applicationelb.httpcode_elb_4xx` y `aws.applicationelb.httpcode_elb_5xx`: cuando provienen de un ALB, las métricas heredadas reportaban valores 60 veces más altos que la tasa real. Datadog divide por 60 solo para Classic ELB. Las métricas de reemplazo reportan correctamente como conteos. Después de migrar, espere números diferentes; agregue `.as_rate()` o mantenga la consulta como un conteo.

| Nombre de la métrica | Afectada cuando la fuente es |
| --- | --- |
| `aws.elb.healthy_host_count` | Application Load Balancer |
| `aws.elb.healthy_host_count.maximum` | Application Load Balancer |
| `aws.elb.healthy_host_count.minimum` | Application Load Balancer |
| `aws.elb.httpcode_elb_4xx` | Application Load Balancer |
| `aws.elb.httpcode_elb_5xx` | Application Load Balancer |
| `aws.elb.request_count` | Application Load Balancer |
| `aws.elb.un_healthy_host_count` | Application Load Balancer |
| `aws.elb.un_healthy_host_count.maximum` | Application Load Balancer |
| `aws.elb.un_healthy_host_count.minimum` | Application Load Balancer |

### Métricas no afectadas (Classic ELB) {#metrics-not-affected-classic-elb}

Estas métricas de Classic ELB siguen reportándose bajo `aws.elb.*` sin necesidad de cambios.

{{% collapse-content title="Ver las 24 métricas no afectadas" level="h4" expanded=false %}}

- `aws.elb.backend_connection_errors`
- `aws.elb.consumed_lbcapacity_units`
- `aws.elb.desync_mitigation_mode_non_compliant_request_count`
- `aws.elb.estimated_albactive_connection_count`
- `aws.elb.estimated_albactive_connection_count.average`
- `aws.elb.estimated_albconsumed_lcus`
- `aws.elb.estimated_albnew_connection_count`
- `aws.elb.estimated_processed_bytes`
- `aws.elb.healthy_host_count_deduped`
- `aws.elb.httpcode_backend_2xx`
- `aws.elb.httpcode_backend_3xx`
- `aws.elb.httpcode_backend_4xx`
- `aws.elb.httpcode_backend_5xx`
- `aws.elb.latency`
- `aws.elb.latency.maximum`
- `aws.elb.latency.minimum`
- `aws.elb.latency.p50`
- `aws.elb.latency.p95`
- `aws.elb.latency.p99`
- `aws.elb.spillover_count`
- `aws.elb.spillover_count.maximum`
- `aws.elb.surge_queue_length`
- `aws.elb.surge_queue_length.average`
- `aws.elb.un_healthy_host_count_deduped`

{{% /collapse-content %}}

## Obtener ayuda {#get-help}

Si necesita ayuda para determinar cuáles de sus monitores, paneles o notebooks se ven afectados por este cambio, comuníquese con [Datadog Support][2]. El equipo de soporte puede ayudar a identificar los recursos afectados en su organización y guiarle durante la migración de las consultas.

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/metric/catalog
[2]: /es/help/