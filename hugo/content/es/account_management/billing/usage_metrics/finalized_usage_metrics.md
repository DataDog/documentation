---
further_reading:
- link: /account_management/billing/usage_metrics/
  tag: Documentación
  text: Métricas de uso
- link: /account_management/billing/usage_metrics/estimated_usage_metrics/
  tag: Documentación
  text: Métricas de uso estimado
- link: /account_management/billing/usage_attribution/
  tag: Documentación
  text: Atribución de uso
title: Métricas de uso finalizadas
---
## Descripción general {#overview}

Las métricas de uso finalizadas muestran los totales de uso agregados por hora para los productos de Datadog, con desgloses por etiqueta.

En la mayoría de los lugares donde consulta métricas, como el Metrics Explorer, los paneles, los notebooks y los monitores, puede cambiar la fuente de su consulta de **Metrics** a **Usage**. La fuente Usage enumera los productos que utiliza su organización y muestra el uso de cada uno. Puede filtrar y agrupar el uso mediante etiquetas de [Usage Attribution][4] y otras etiquetas relevantes para el producto, de la misma manera que lo hace con otras métricas.

### Métricas de uso finalizadas en cuentas multi-org {#finalized-usage-metrics-in-multi-org-accounts}

Si su cuenta de Datadog tiene varias organizaciones, las métricas de uso finalizadas muestran el uso en cada nivel de la cuenta. Cada organización ve su propio uso y el uso de sus organizaciones secundarias, con una etiqueta `child_org_name` que identifica a cada organización secundaria. Las organizaciones no ven el uso de organizaciones hermanas o principales.

### Métricas de uso finalizadas y su factura {#finalized-usage-metrics-and-your-bill}

Las métricas de uso finalizadas muestran el uso total procesado de un producto, el cual puede diferir del uso facturado en la página [Plan & Usage][5]. Su contrato puede facturar el uso basándose en diferentes agregaciones y ventanas de tiempo. Las métricas de uso finalizadas son totales de uso procesado precisos y son datos de entrada para su factura.

## Requisito {#requirement}

Para ver y usar las métricas de uso finalizadas, necesita el [permiso][1] Usage Read (`usage_read`).

## Ver métricas de uso finalizadas {#view-finalized-usage-metrics}

Para ver las métricas de uso finalizadas en un notebook, un panel, el [Metrics Explorer][3] o en cualquier otro lugar donde consulte métricas:

1. En el editor de consultas, haga clic en **Metrics** y seleccione **Usage**.

   {{< img src="account_management/billing/usage_metrics/select-usage-source.png" alt="Menú desplegable de fuente de consulta en un editor de gráficos con Usage seleccionado en lugar de Metrics." style="width:100%;" >}}

2. Seleccione el producto del cual desea ver el uso.
3. (Opcional) Filtre o agrupe por etiquetas específicas del producto y etiquetas de Usage Attribution.

   {{< img src="account_management/billing/usage_metrics/filter-group-usage.png" alt="Consulta de uso para Infra Hosts filtrada por child_org_name:self y agrupada por env, con un rollup de suma por hora." style="width:100%;" >}}

## Cree un monitor de uso {#create-a-usage-monitor}

Cree un monitor sobre métricas de uso finalizadas para recibir alertas cuando su uso difiera de lo que espera.

1. Vaya a [**Monitors > New Monitor**][2] y seleccione **Usage**.

   {{< img src="account_management/billing/usage_metrics/new-monitor-usage-option.png" alt="Opción Usage en la página New Monitor." style="width:20%;" >}}

2. Seleccione un tipo de monitor de uso: **Usage Threshold** o **Usage Change**.
3. Especifique qué uso desea rastrear. Seleccione un producto, luego filtre o agrupe por etiquetas.
4. Defina las condiciones de alerta.

   {{< img src="account_management/billing/usage_metrics/usage-monitor-types.png" alt="Configuración del monitor de uso con los tipos de monitor Usage Threshold y Usage Change, la consulta de uso y las condiciones de alerta." style="width:80%;" >}}

## Productos compatibles {#supported-products}

Las métricas de uso finalizadas para cada producto tienen una latencia del mismo día o del día siguiente.

### Latencia de mismo día {#same-day-latency}

Las métricas de uso finalizadas para los siguientes productos están disponibles en un plazo de 4 a 12 horas:

- Agent Observability
- AI Credits
- App Builder Published Apps
- Audit Trail
- Custom Events
- DBM Hosts
- Fargate APM
- Incident Management
- Ingested Logs
- Logs Forwarding
- Mobile App Testing and Monitoring
- NDM Wireless Access Points
- NetFlow Records
- Network Devices
- Parallel Testing Slots
- Product Analytics
- Synthetics API Test Runs
- Synthetics Browser Test Runs
- Test Optimization
- Workflow Executions

### Latencia del día siguiente {#next-day-latency}

Las métricas de uso finalizadas para los siguientes productos están disponibles en un plazo de 16 a 24 horas:

- APM
- CI Pipeline Visibility
- Containers
- Custom Metrics
- Error Tracking
- Event Management
- Flex Logs Compute
- Flex Logs Stored
- Incident Response
- Indexed Logs
- Indexed Points
- Indexed Spans
- Infra Hosts
- Infra vCPU
- Ingest Points
- Ingested Points
- Ingested Spans
- Metric Names
- RUM
- Session Replay
- Análisis estático de código (SAST)
- Static Software Composition Analysis (SCA)

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/rbac/permissions/
[2]: https://app.datadoghq.com/monitors/create
[3]: /es/metrics/explorer/
[4]: /es/account_management/billing/usage_attribution/
[5]: /es/account_management/plan_and_usage/