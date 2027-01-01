---
description: Visualice e inspeccione los Datadog Agents y OpenTelemetry Collectors
  en toda su flota.
further_reading:
- link: /agent/fleet_automation/
  tag: Documentación
  text: Fleet Automation
- link: /agent/fleet_automation/otel_collectors/
  tag: Documentación
  text: Administrar OpenTelemetry Collectors
- link: /agent/troubleshooting/send_a_flare/
  tag: Documentación
  text: Envíe un flare
- link: /containers/kubernetes/installation/
  tag: Documentación
  text: Instale el Datadog Agent en Kubernetes
title: Fleet View
---
Utilice [Fleet View][1] para obtener información sobre las brechas de observabilidad en sus servidores, Agents u OTel Collectors desactualizados, y Agents con problemas de integración.

Para cada Datadog Agent, puede ver:
- La versión del Agent
- Si el Agent tiene integraciones sin configurar o mal configuradas
- Los servicios que el Agent está monitoreando
- El estado de Remote Configuration del Agent
- Los productos que están habilitados en el Agent
- Eventos de Audit Trail del Agent, incluidos cambios de configuración, actualizaciones y flares

Para cada OTel Collector, puede ver:
- La versión del Collector
- La distribución del Collector
- El YAML de configuración del Collector
- Vistas de canalización y topología del Collector

Para ver qué funciones de Fleet Automation admite cada tipo de Collector, consulte [Administrar OpenTelemetry Collectors][10].

## Requisitos previos {#prerequisites}

- La vista de configuración está habilitada de forma predeterminada para Agents y OTel Collectors con la versión 7.47.0 y posteriores. Para habilitarlo manualmente en versiones anteriores, establezca `inventories_configuration_enabled` en `true` en su [archivo de configuración del Datadog Agent][3], o utilice la variable de entorno `DD_INVENTORIES_CONFIGURATION_ENABLED`.
- La configuración de integración del Datadog Agent está habilitada de forma predeterminada en la versión 7.49.0 del Datadog Agent o posterior. Para habilitarlo manualmente en versiones anteriores, establezca `inventories_checks_configuration_enabled` en `true` en su [archivo de configuración del Datadog Agent][3], o utilice la variable de entorno `DD_INVENTORIES_CHECKS_CONFIGURATION_ENABLED`.

<div class="alert alert-info">Para mostrar la configuración y las canalizaciones de un OpenTelemetry Collector upstream, Fleet Automation requiere la <a href="/opentelemetry/integrations/datadog_extension/#setup">Datadog Extension</a> (recomendada) o la <a href="/opentelemetry/integrations/opamp_extension/">OpAMP extension</a>. Para conocer los requisitos por tipo de Collector, consulte <a href="/agent/fleet_automation/otel_collectors/#prerequisites">Administrar OpenTelemetry Collectors</a>.</div>

## Examine un Datadog Agent o un OpenTelemetry Collector {#examine-a-datadog-agent-or-opentelemetry-collector}

Seleccione un Datadog Agent o un OTel Collector para visualizar su configuración, integraciones conectadas, eventos de auditoría y una pestaña de soporte para enviar un flare remoto.

{{< img src="agent/fleet_automation/fleet-automation-view-config.png" alt="El panel de detalles del Agent que muestra la configuración, las integraciones conectadas y los eventos de auditoría." style="width:100%;" >}}

El estado de **Remote Configuration** del Agent indica si puede recibir configuración de Datadog. Su estado de **Remote Agent Management** indica si la administración remota está habilitada. Un Agent puede aparecer en Fleet View y estar conectado a Remote Configuration mientras la administración remota figura como **NOT ENABLED**. Para habilitar actualizaciones y cambios de configuración en máquinas virtuales, consulte [Habilitar la administración remota del Agent][8].

## Buscar y filtrar {#search-and-filter}

Utilice la barra de búsqueda en la parte superior de Fleet View para encontrar Agentes, colectores OTel o clústeres específicos en toda su flota. Usted puede:

- Realice una búsqueda de texto libre por nombre de servidor o nombre de clúster
- Filtre por etiquetas de servidor y de Agent, como sistema operativo, entorno (`env`), equipo y productos habilitados (`products_enabled`)

## Monitorear el estado del Agent y del OTel Collector {#monitor-agent-and-otel-collector-health}

<div class="alert alert-info">Las señales de estado del Agent y del OTel Collector están en Preview. Para configurar señales de estado para OTel Collectors, consulte <a href="/agent/fleet_automation/otel_collectors/#monitor-otel-collector-health">Monitorear el estado del OTel Collector</a>.</div>

Con las señales de estado del Agent y del OTel Collector, puede:

- Comprender el estado de salud de su flota de Agents y OTel Collectors.
- Identificar y solucionar problemas de telemetría con pasos guiados de diagnóstico y remediación.

## Visualice las canalizaciones OTel {#visualize-otel-pipelines}

La pestaña {{< ui >}}Configuration{{< /ui >}} para un colector OTel incluye vistas de {{< ui >}}Pipeline{{< /ui >}} y {{< ui >}}Topology{{< /ui >}}. Para abrir y usar estas vistas, consulte [Visualizar canalizaciones de OTel][11].

## Ver eventos de Audit Trail {#view-audit-trail-events}

La pestaña {{< ui >}}Audit Events{{< /ui >}} muestra los eventos de Audit Trail asociados con el Agent o OTel Collector seleccionado.
Utilice esta pestaña para:
- Identifique cambios de configuración, actualizaciones de claves de API, instalaciones, actualizaciones y flares de soporte para Agents y el Collector del Agent
- Determinar cuándo y dónde se realizaron los cambios

La visibilidad de los eventos de Audit Trail depende de su plan. Cuando Audit Trail está habilitado en su organización, puede visualizar los eventos del Agent durante un máximo de 90 días según la configuración de retención de su Audit Trail. Si Audit Trail no está habilitado en su organización, puede visualizar los eventos de las últimas 24 horas.

## Envíe una señal remota {#send-a-remote-flare}

Puede enviar un flare desde el Datadog Agent o el Collector del Agent después de habilitar Remote Configuration en el Agent. Para obtener instrucciones, consulte [Enviar una señal desde el sitio de Datadog][2].

Cuando se comunica con el soporte de Datadog con Remote Configuration habilitado, el equipo de soporte puede iniciar una señal desde su entorno para ayudar a resolver su problema más rápido.

{{< img src="agent/fleet_automation/fleet_automation_remote_flare.png" alt="La pestaña de soporte para un Agent con el botón Enviar señal." style="width:100%;" >}}

## Vista de Kubernetes {#kubernetes-view}

La vista de Kubernetes le permite ver los Datadog Agents y los OTel Collectors que se ejecutan en entornos de Kubernetes. Proporciona una vista unificada de su flota en toda la infraestructura basada en servidores y en contenedores.

De forma predeterminada, Fleet View enumera la infraestructura como servidores individuales. Utilice el interruptor {{< ui >}}View by infra type{{< /ui >}} para cambiar a la [vista de Kubernetes][4], que muestra los Agent por clúster de Kubernetes en su lugar.

Cada fila es un clúster administrado por el Datadog Operator [5] o el Helm chart. Los Node Agents, el Cluster Agent y los Cluster Check Runners del clúster aparecen agrupados en lugar de como servidores individuales.

### Requisitos previos para la vista de Kubernetes {#prerequisites-for-kubernetes-view}

La mayoría de las funciones de la vista de Kubernetes están disponibles sin requisitos de versión. Las capacidades específicas requieren:

| Capacidad | Requisito |
|---|---|
| View `DatadogAgent` configuración | Datadog Operator v1.24 o posterior |
| View Helm Chart values | Datadog Helm Chart v3.157.0 o posterior |
| Visualizar integraciones en un Cluster Agent | Agent v7.72.0 o posterior |
| Visualizar estado de integración en un Cluster Agent | Agent v7.79.0 o posterior |

### Visualizar clústeres de Kubernetes {#view-kubernetes-clusters}

Los clústeres se enumeran alfabéticamente por nombre de clúster. La tabla enumera el nombre de cada clúster, el método de implementación (Datadog Operator o Helm), el namespace, la versión del Agent, el estado del pod del Agent, la disponibilidad, la antigüedad y el número de reinicios.

Para encontrar un clúster específico, puede [buscar](#search-and-filter) por nombre de clúster.

Haga clic en un clúster para ver:

- Detalles del clúster, como el entorno y las etiquetas
- Agents a nivel de clúster (Cluster Agent y Cluster Check Runners)
- Node Agents

En la pestaña {{< ui >}}Configuration{{< /ui >}}, puede visualizar la configuración:

- **Datadog Operator v1.24 o posterior**: vea la configuración del recurso personalizado `DatadogAgent`.
- **Datadog Helm Chart v3.157.0 o posterior**: vea los valores del Helm Chart (`values.yaml`).

### Limitaciones {#limitations}

En comparación con la vista predeterminada, la vista de Kubernetes tiene las siguientes limitaciones:

- No puede enviar flares de soporte remoto.
- Puede ver cuáles OTel Collectors se están ejecutando, pero no puede ver su configuración en la vista de Kubernetes.
- El acceso a la API de Fleet Automation no está disponible.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/fleet
[2]: /es/agent/troubleshooting/send_a_flare/#send-a-flare-from-the-datadog-site
[3]: /es/agent/configuration/agent-configuration-files/
[4]: https://app.datadoghq.com/fleet?view_by=clusters
[5]: /es/containers/datadog_operator
[8]: /es/agent/guide/setup_remote_config/#enable-remote-agent-management
[10]: /es/agent/fleet_automation/otel_collectors/
[11]: /es/agent/fleet_automation/otel_collectors/#visualize-otel-pipelines