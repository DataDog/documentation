---
description: Vea y visualice los OpenTelemetry Collectors en toda su flota y configure
  el Collector del Agent con Fleet Automation.
further_reading:
- link: /agent/fleet_automation/fleet_view/
  tag: Documentación
  text: Fleet View
- link: /agent/fleet_automation/configure_agents/
  tag: Documentación
  text: Configurar Agents
- link: /opentelemetry/integrations/datadog_extension/
  tag: Documentación
  text: Extensión de Datadog
- link: /opentelemetry/integrations/opamp_extension/
  tag: Documentación
  text: OpAMP Extension
- link: /opentelemetry/setup/agent/
  tag: Documentación
  text: Enviar datos de OpenTelemetry a través del Datadog Agent
- link: https://www.datadoghq.com/blog/manage-opentelemetry-collectors-with-datadog-fleet-automation
  tag: Blog
  text: Administre todos sus OpenTelemetry Collectors con Datadog Fleet Automation
title: Administrar OpenTelemetry Collectors
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">
La recopilación remota de flares desde el Collector del Agent no es compatible con US1-FED o US2-FED.
</div>
{{< /site-region >}}

[Fleet Automation][1] enumera sus OpenTelemetry (OTel) Collectors junto con sus Datadog Agents. Funciona con tres tipos de Collectors:

- **El Collector del Agent**: El OTel Collector que se ejecuta junto al Datadog Agent.
- **El DDOT Collector**: La versión de Datadog del OpenTelemetry Collector. No requiere el Datadog Agent, pero Datadog recomienda ejecutar el Agent junto a él.
- **Upstream Collectors**: Collectors del proyecto OpenTelemetry, como la distribución contrib o una compilación personalizada.

Para cada tipo de Collector, puede ver su versión, distribución y configuración, y observar cómo fluyen los datos de telemetría a través de sus canalizaciones. Para el Collector del Agent, puede [configurarlo](#configure-the-agents-collector), [enviar flares](#send-a-remote-flare-from-the-agents-collector) y [actualizarlo](#upgrade-the-agents-collector) desde Fleet Automation. Estas capacidades utilizan [Remote Configuration][2], por lo que no están disponibles para el DDOT Collector ni para los Upstream Collectors.

## Requisitos previos {#prerequisites}

- **Collector del Agent**: No se necesita configuración. La vista de configuración está habilitada de forma predeterminada.
- **DDOT Collector**: Datadog Extension se habilita automáticamente. No la configure manualmente.
- **OpenTelemetry Collector upstream**: Agregue [Datadog Extension][4] (recomendada) o [OpAMP Extension][15] a la configuración de su Collector.

## Examinar un OpenTelemetry Collector {#examine-an-opentelemetry-collector}

En [Fleet View][1], filtre por OTel Collectors y seleccione un Collector para abrir su panel de detalles. Para cada Collector, puede ver:

- La versión del Collector
- La distribución del Collector
- El YAML de configuración del Collector
- Vistas de canalización y topología del Collector
- [Eventos de Audit Trail][6], tales como cambios de configuración, actualizaciones y flares (solo para el Collector del Agent)

## Monitorear la salud del OTel Collector {#monitor-otel-collector-health}

{{< callout url="https://www.datadoghq.com/product-preview/otel-collector-health-in-fleet-automation/" header="¡Únase a la vista previa!" >}}
La salud del OTel Collector está en Preview. Si le interesa esta función, complete el formulario para solicitar acceso.
{{< /callout >}}

Para mostrar las señales de salud de un Collector, habilite la [telemetría interna][16] del Collector. Si utiliza la extensión OpAMP, consulte [Enviar la telemetría interna del Collector][17].

Con las señales de salud del OTel Collector, puede:

- Detectar pérdidas silenciosas de telemetría y anomalías que afectan a sus canalizaciones de OTel y servicios.
- Diagnosticar y solucionar problemas con las configuraciones en ejecución y las topologías de las canalizaciones, con contexto para la resolución guiada de problemas.
- Identificar y mitigar de un vistazo los riesgos emergentes de las canalizaciones en toda su flota.

{{< img src="/agent/fleet_automation/fa-otel-collector-health.png" alt="Fleet View con el panel Agent & Collector Health Issues abierto, que muestra Agents y OTel Collectors con estados de salud de error o advertencia." style="width:100%;" >}}

Para ver las señales de salud en Fleet View, consulte [Monitorear la salud del Agent y OTel Collector][7].

## Visualice las canalizaciones OTel {#visualize-otel-pipelines}

La pestaña {{< ui >}}Configuration{{< /ui >}} para un colector OTel incluye vistas de {{< ui >}}Pipeline{{< /ui >}} y {{< ui >}}Topology{{< /ui >}}. Estas vistas muestran cómo fluyen los datos de telemetría a través de sus canalizaciones de OTel.

Para acceder a estas vistas:

1. Navegue a [**Fleet Automation**][1].
1. Filtre por OTel Collectors.
1. Seleccione un colector para abrir el panel de detalles.
1. Haga clic en la pestaña {{< ui >}}Configuration{{< /ui >}}.
1. Seleccione {{< ui >}}Pipeline{{< /ui >}} o {{< ui >}}Topology{{< /ui >}} de las {{< ui >}}View as{{< /ui >}} opciones.

### Vista de canalización {#pipeline-view}

La vista {{< ui >}}Pipeline{{< /ui >}} muestra la canalización de telemetría para un solo OTel Collector. Utilice la vista de canalización para:

- Valide el enrutamiento de telemetría entre receptores, procesadores y exportadores configurados.
- Identifique problemas de flujo de datos, como pérdidas de datos y cuellos de botella, activando el interruptor {{< ui >}}Show traffic{{< /ui >}}. El interruptor requiere la [telemetría interna][16] del Collector.
- Investigue alertas de canalización examinando las alertas de monitoreo activas que aparecen en los nodos de los componentes.

{{< img src="/agent/fleet_automation/fleet-automation-pipeline-view.png" alt="Vista de canalización que muestra el enrutamiento de telemetría entre los componentes de OTel Collector." style="width:100%;" >}}

### Vista de topología {#topology-view}

<div class="alert alert-info">Para mostrar los Collectors de puerta de enlace en la vista Topology, configure Datadog Extension en cada Collector de la canalización. Consulte <a href="/opentelemetry/integrations/datadog_extension/#5-optional-configure-gateway-topology">Configurar la topología de puerta de enlace</a>.</div>

La vista {{< ui >}}Topology{{< /ui >}} muestra la cadena de reenvío a través de los OTel Collectors implementados como DaemonSets y gateways. Utilice la vista de topología para:

- Valide el enrutamiento de telemetría a través de los Collectors en una arquitectura de DaemonSet a gateway.
- Detecte pérdidas de datos y cuellos de botella activando el interruptor {{< ui >}}Show traffic{{< /ui >}} para superponer las tasas de flujo de datos en cada borde.
- Investigue problemas de canalización examinando las alertas de monitoreo activas que aparecen en los nodos del Collector.

{{< img src="/agent/fleet_automation/fleet-automation-gateway-topology.png" alt="Vista de topología que muestra los Collectors de DaemonSet reenviando a través de los Collectors de gateway hacia Datadog." style="width:100%;" >}}

## Configurar el Collector del Agent {#configure-the-agents-collector}

{{< callout url="https://www.datadoghq.com/product-preview/remote-configuration-for-datadogs-distribution-of-opentelemetry-collector-ddot/" header="¡Únase a la vista previa!" >}}
La configuración del Collector del Agent con Fleet Automation está en Preview. Si le interesa esta función, complete el formulario para solicitar acceso.
{{< /callout >}}

Utilice Fleet Automation para actualizar la configuración de OTel del Collector del Agent en muchos hosts a la vez. Puede actualizar campos específicos o reemplazar la configuración YAML completa.

### Requisitos previos para configurar el Collector del Agent {#prerequisites-for-configuring-the-agents-collector}

- [Remote Configuration][2] habilitada para su organización y la clave de API del Agent
- Agent versión 7.83.1 o posterior, con el [Collector del Agent][9] habilitado
- VMs de Linux instaladas con el script de instalación o el rol de Ansible de Datadog, o VMs de Windows

### Configurar el Collector del Agent en varios hosts {#configure-the-agents-collector-on-multiple-hosts}

1. En Fleet Automation, abra la pestaña [Configuration][10].
1. En la tarjeta {{< ui >}}Configure OTel with YAML{{< /ui >}}, haga clic en {{< ui >}}Configure{{< /ui >}}.

   {{< img src="/agent/fleet_automation/fa-configure-otel-yaml.png" alt="Pestaña Configuration de Fleet Automation con la tarjeta Configure OTel with YAML resaltada entre las opciones de configuración del Agent." style="width:100%;" >}}

1. Limite el contexto de la configuración a los Collectors de destino. Filtre por información de servidor o etiquetas para dirigirse a un grupo específico.
1. Actualice los campos de destino o reemplace la configuración YAML completa.

1. Revise el plan de implementación para confirmar los Collectors incluidos en el contexto y la configuración de la implementación, como la simultaneidad del despliegue.
1. Haga clic en {{< ui >}}Deploy Configuration{{< /ui >}} para iniciar la implementación. Realice un seguimiento de su progreso en la [Deployments page][11].

Para editar la configuración del Collector de un solo Agent, consulte [Editar la configuración de un solo Agent o su Collector][12].

## Enviar un flare remoto desde el Collector del Agent {#send-a-remote-flare-from-the-agents-collector}

Puede enviar un flare desde el Collector del Agent después de habilitar Remote Configuration en el Agent. Para obtener instrucciones, consulte [Enviar un flare remoto][13].

## Actualizar el Collector del Agent {#upgrade-the-agents-collector}

El Collector del Agent viene incluido con el Agent, por lo que actualizar el Agent también actualiza su Collector. Para actualizar Agents de forma remota, consulte [Actualizar Agents][14].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/fleet
[2]: /es/agent/guide/setup_remote_config
[4]: /es/opentelemetry/integrations/datadog_extension/#setup
[6]: /es/agent/fleet_automation/fleet_view/#view-audit-trail-events
[7]: /es/agent/fleet_automation/fleet_view/#monitor-agent-and-otel-collector-health
[9]: /es/opentelemetry/setup/ddot_collector/install/
[10]: https://app.datadoghq.com/fleet/agent-management
[11]: https://app.datadoghq.com/fleet/deployments
[12]: /es/agent/fleet_automation/configure_agents/#edit-the-configuration-of-a-single-agent-or-its-collector
[13]: /es/agent/fleet_automation/fleet_view/#send-a-remote-flare
[14]: /es/agent/fleet_automation/upgrade_agents/
[15]: /es/opentelemetry/integrations/opamp_extension/
[16]: /es/opentelemetry/integrations/datadog_extension/#4-enable-the-collectors-internal-telemetry
[17]: /es/opentelemetry/integrations/opamp_extension/#3-send-the-collectors-internal-telemetry