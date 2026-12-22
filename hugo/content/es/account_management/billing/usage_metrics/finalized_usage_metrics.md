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

Las métricas de uso finalizadas muestran totales de uso agregados por hora para los productos de Datadog, con desgloses por etiqueta.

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
3. Especifique qué uso rastrear. Seleccione un producto, luego filtre o agrupe por etiquetas.
4. Defina las condiciones de alerta.

   {{< img src="account_management/billing/usage_metrics/usage-monitor-types.png" alt="Configuración del monitor de uso con los tipos de monitor Usage Threshold y Usage Change, la consulta de uso y las condiciones de alerta." style="width:80%;" >}}

## Productos compatibles {#supported-products}

Las métricas de uso finalizadas para cada producto tienen una latencia de **Same Day** (4-12 horas) o **Next Day** (16-24 horas).

### AI {#ai}

| Producto | Latencia |
| --- | --- |
| Agent Observability | Same Day |
| AI Credits | Same Day |
| Bits AI SRE Investigations | Same Day |
| GPU Monitoring | Same Day |

### Application Performance Monitoring {#application-performance-monitoring}

| Producto | Latencia |
| --- | --- |
| APM | Next Day |
| APM DevSecOps | Next Day |
| APM Edge Device Monitoring | Same Day |
| APM Ephemeral | Next Day |
| APM Ingest | Same Day |
| DBM Hosts | Same Day |
| Fargate APM | Same Day |
| Fargate APM (+ Profiler add-on) | Same Day |
| Indexed Spans | Same Day |
| Ingested Spans | Same Day |
| Profiled Containers | Next Day |
| Profiled Fargate Tasks | Next Day |
| Profiled Hosts | Next Day |
| Serverless APM (Functions) | Next Day |
| Serverless APM (Managed Apps) | Next Day |
| USM Hosts | Next Day |
| USM on Infra Hosts | Next Day |

### Data Observability {#data-observability}

| Producto | Latencia |
| --- | --- |
| Data Observability: Jobs Monitoring (Clusters) | Same Day |
| Data Observability: Jobs Monitoring (Databricks Serverless) DBU | Next Day |
| Data Observability: Jobs Monitoring (Orchestrators) | Same Day |
| Data Observability: Quality Monitoring | Same Day |
| Data Stream Monitoring | Same Day |
| DSM Kafka Console Brokers | Same Day |
| Serverless Apps DSM Fargate | Next Day |

### Digital Experience Management {#digital-experience-management}

| Producto | Latencia |
| --- | --- |
| DEM Experiments | Same Day |
| Export Pipelines | Same Day |
| Mobile App Testing and Monitoring | Same Day |
| Parallel Testing Slots | Same Day |
| Product Analytics | Same Day |
| RUM | Next Day |
| RUM Investigate | Same Day |
| RUM Managed Archive (180 Day Retention) | Same Day |
| RUM Managed Archive (30 Day Retention) | Same Day |
| Archivo administrado de RUM (retención de 90 días) | Mismo día |
| RUM Measure | Mismo día |
| Perfilado de RUM | Mismo día |
| RUM con Session Replay | Día siguiente |
| RUM sin Session Replay | Día siguiente |
| Session Replay | Mismo día |
| Ejecuciones de pruebas de API de Synthetics | Mismo día |
| Ejecuciones de pruebas de navegador de Synthetics | Mismo día |

### Infrastructure Monitoring {#infrastructure-monitoring}

| Producto | Latencia |
| --- | --- |
| Cloud Cost Management | Día siguiente |
| Gasto de Cloud Cost Management monitoreado | Día siguiente |
| Network Hosts en la nube | Mismo día |
| Containers | Día siguiente |
| Custom Metrics | Día siguiente |
| Tareas de Fargate | Día siguiente |
| Puntos indexados | Día siguiente |
| Infra básica efímera | Día siguiente |
| Hosts de Infra Basic | Día siguiente |
| Infra DevSecOps Enterprise Containers | Día siguiente |
| Hosts de Infra DevSecOps | Día siguiente |
| Infra DevSecOps Pro Containers | Día siguiente |
| Monitoreo de dispositivos de Infra Edge | Día siguiente |
| Infra efímera | Día siguiente |
| Infra Hosts | Día siguiente |
| Administración de almacenamiento de Infra | Mismo día |
| vCPU de Infra | Día siguiente |
| Custom Metrics ingeridas | Día siguiente |
| Puntos ingeridos | Día siguiente |
| Dispositivos IoT | Día siguiente |
| vCPU de Kubernetes Autoscaling | Mismo día |
| Nombres de métricas | Día siguiente |
| Puntos de acceso inalámbrico NDM | Mismo día |
| Registros de NetFlow | Mismo día |
| Dispositivos de red | Mismo día |
| Network Path | Mismo día |
| Funciones de Serverless | Día siguiente |
| Invocaciones de Serverless | Día siguiente |
| Serverless Monitoring (funciones) | Día siguiente |
| Serverless Monitoring (aplicaciones administradas) | Día siguiente |
| Métricas estándar | Día siguiente |

### Log Management {#log-management}

| Producto | Latencia |
| --- | --- |
| Cómputo de Flex Logs (extra grande) | Mismo día |
| Cómputo de Flex Logs (extra pequeño) | Mismo día |
| Cómputo de Flex Logs (grande) | Mismo día |
| Cómputo de Flex Logs (mediano) | Mismo día |
| Cómputo de Flex Logs (pequeño) | Mismo día |
| Instancias de cómputo de Flex Logs extra pequeñas Plus | Mismo día |
| Flex Logs almacenados | Mismo día |
| Flex Logs almacenados (inicial) | Mismo día |
| Registros indexados | Día siguiente |
| Registros ingeridos | Mismo día |
| GB escaneados en Archive Search de registros | Mismo día |
| Logs Forwarding | Mismo día |
| Observability Pipelines | Día siguiente |
| Archivos en línea | Mismo día |

### Capacidades de la plataforma {#platform-capabilities}

| Producto | Latencia |
| --- | --- |
| Audit Trail | Mismo día |
| Reenvío de eventos de Audit Trail | Mismo día |

### Security {#security}

| Producto | Latencia |
| --- | --- |
| Paquete avanzado de Code Security | Día siguiente |
| Tokens de AI guard | Mismo día |
| App and API Protection (tareas de Fargate) | Día siguiente |
| App and API Protection (hosts) | Mismo día |
| App and API Protection (Serverless) | Día siguiente |
| Cloud Security Management Containers | Día siguiente |
| Cloud Security Management Hosts | Día siguiente |
| Cloud Security Posture Management Containers | Día siguiente |
| Cloud Security Posture Management Hosts | Día siguiente |
| Cloud SIEM | Día siguiente |
| Cloud SIEM: registros analizados (complemento) | Mismo día |
| Cloud SIEM con retención de 12 meses | Mismo día |
| Cloud SIEM con retención de 6 meses | Mismo día |
| Paquete Core de Code Security | Día siguiente |
| IaC Security | Mismo día |
| Paquete Pro de Code Security | Día siguiente |
| Runtime Code Analysis (IAST) | Mismo día |
| Secret Scanning | Mismo día |
| Registros analizados e indexados de Security | Mismo día |
| Sensitive Data Scanner | Mismo día |
| Software Composition Analysis (SCA) | Mismo día |
| Software Composition Analysis (SCA) Fargate | Día siguiente |
| Static Code Analysis (SAST) | Mismo día |
| Software Composition Analysis (SCA) estático | Mismo día |
| Workload Protection Containers | Día siguiente |
| Workload Protection Fargate | Día siguiente |
| Workload Protection Hosts | Mismo día |

### Service Management {#service-management}

| Producto | Latencia |
| --- | --- |
| Aplicaciones publicadas de App Builder | Mismo día |
| Eventos personalizados | Mismo día |
| Licencias empresariales de Incident Response | Mismo día |
| Event Management | Mismo día |
| Incident Management | Mismo día |
| On-Call | Mismo día |
| Ejecuciones de flujo de trabajo | Mismo día |

### Software Delivery y desarrolladores {#software-delivery-and-developers}

| Producto | Latencia |
| --- | --- |
| CI Pipeline Visibility | Mismo día |
| Indexed Spans de CI Pipeline Visibility | Mismo día |
| Code Coverage | Mismo día |
| Error Tracking | Mismo día |
| Feature Flags | Mismo día |
| Committers de Test Optimization | Mismo día |
| Spans de Test Optimization | Mismo día |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/rbac/permissions/
[2]: https://app.datadoghq.com/monitors/create
[3]: /es/metrics/explorer/
[4]: /es/account_management/billing/usage_attribution/
[5]: /es/account_management/plan_and_usage/