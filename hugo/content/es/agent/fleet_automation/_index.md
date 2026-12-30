---
aliases:
- /es/agent/fleet_automation/remote_management
description: Gobierne de forma centralizada y administre de forma remota los Datadog
  Agents y OpenTelemetry Collectors a escala con vistas de configuración, actualizaciones,
  recopilación de flares y rotación de clave de API.
disable_toc: false
further_reading:
- link: /remote_configuration
  tag: Documentación
  text: Obtenga más información sobre Remote Configuration
- link: /infrastructure/list/#agent-configuration
  tag: Documentación
  text: Obtenga información sobre la vista de configuración del Agent
- link: https://www.datadoghq.com/blog/fleet-automation-central-configuration
  tag: Blog
  text: Configure y escale de forma centralizada el monitoreo de su infraestructura
    y aplicaciones con Datadog Fleet Automation
- link: https://www.datadoghq.com/blog/manage-opentelemetry-collectors-with-datadog-fleet-automation
  tag: Blog
  text: Administre todos sus OpenTelemetry Collectors con Datadog Fleet Automation
- link: https://www.datadoghq.com/blog/ddot-gateway
  tag: Blog
  text: Centralice y gobierne su canalización de OpenTelemetry con el gateway DDOT
- link: https://www.datadoghq.com/blog/fleet-automation/
  tag: Blog
  text: Gobierne de forma centralizada y administre de forma remota los Datadog Agents
    a escala con Fleet Automation
title: Fleet Automation
---
## Descripción general {#overview}

Datadog Fleet Automation le permite gobernar de forma centralizada y administrar de forma remota los Datadog Agents y OpenTelemetry (OTel) Collectors a escala para respaldar sus necesidades de observabilidad en evolución.

{{< img src="/agent/fleet_automation/fleet-automation-main.png" alt="La página de Fleet Automation que muestra una lista de Agents con sus versiones, estados y productos habilitados." style="width:100%;" >}}

## Capacidades clave {#key-capabilities}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">
Las actualizaciones de SDK y la recopilación remota de flares no son compatibles con US1-FED o US2-FED.
</div>
{{< /site-region >}}

Con Fleet Automation, usted puede:
- **[Ver configuraciones de Agent y OTel Collector][3]** junto con los cambios históricos para confirmar las actualizaciones de implementación y verificar la consistencia de la configuración.
- **[Configurar Datadog Agents][4]** para centralizar la configuración y obtener visibilidad de sus entornos más rápido.
- **[Administrar OpenTelemetry Collectors][14]** para ver las canalizaciones y la topología del Collector, y para configurar el Collector del Agent.
- **[Configurar Agent Integrations][9]** para implementar, actualizar y eliminar archivos de configuración de integración en toda su flota.
- **[Configurar registros personalizados][10]** para administrar la configuración de recopilación de registros personalizados en sus Agents a escala.
- **[Administrar etiquetas de Datadog Agent][12]** para corregir y estandarizar el etiquetado en toda su flota.
- **[Crear políticas de configuración][15]** _(Preview)_ para mantener la configuración del Agent consistente en toda su flota y corregir la desviación automáticamente.
- **[Mantenga su flota actualizada][5]** identificando y actualizando las versiones obsoletas de Agent y OTel Collector.
- **[Actualizar los SDK][11]** _(Preview)_ para mantener actualizados los SDK que impulsan APM, Continuous Profiler y Dynamic Instrumentation.
- **[Enviar un flare de soporte de forma remota][6]** para depurar problemas en un Agent o en el Collector del Agent.
- **[Ver su flota por clúster de Kubernetes][7]** para inspeccionar y configurar Agents agrupados por clúster en lugar de como servidores individuales.
- **[Administrar su flota desde agentes de IA][16]** _(Preview)_ con el conjunto de herramientas `fleet-automation` para Datadog MCP Server.

## Configurar Fleet Automation {#set-up-fleet-automation}

Un Agent que aparece en Fleet View no necesariamente tiene habilitada la administración remota. Para actualizar o configurar de forma remota los Agents en máquinas virtuales de Linux o Windows, [habilite Remote Configuration][8] y, en los Agents anteriores a la versión 7.73, establezca `remote_updates` en `true`. Consulte los requisitos de versión y plataforma para [actualizaciones][5] y [cambios de configuración][4].

<a id="fleet-automation-api"></a>

## Administrar Fleet Automation mediante programación {#manage-fleet-automation-programmatically}

Fleet Automation proporciona una API pública que le permite visualizar y administrar mediante programación los Datadog Agents a escala. Para obtener detalles completos de los puntos de conexión y ejemplos de uso, consulte la [documentación de la API de Fleet Automation][1]. 

<div class="alert alert-info">
La API de Fleet Automation no admite todas las capacidades de configuración de Datadog Agent.
</div>

También puede crear y administrar horarios de actualización del Agent con el proveedor de Terraform de Datadog. Defina los hosts de destino, las versiones del Agent y las ventanas de mantenimiento en los archivos de configuración de Terraform. Para conocer los requisitos previos y ver un ejemplo, consulte [Programar actualizaciones de Agent con Terraform][13].

## Controle el acceso a Fleet Automation {#control-access-to-fleet-automation}

Use permisos de función para controlar qué acciones de Fleet Automation pueden realizar los usuarios, como actualizar o configurar Agents. Use permisos con ámbito (en Preview) para limitar esas acciones a Agents específicos. Para obtener más detalles, consulte [Controlar el acceso a Fleet Automation][2].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/api/latest/fleet-automation/
[2]: /es/agent/fleet_automation/access_control/
[3]: /es/agent/fleet_automation/fleet_view/
[4]: /es/agent/fleet_automation/configure_agents/
[5]: /es/agent/fleet_automation/upgrade_agents/
[6]: /es/agent/troubleshooting/send_a_flare/#send-a-flare-from-the-datadog-site
[7]: /es/agent/fleet_automation/fleet_view/#kubernetes-view
[8]: /es/agent/guide/setup_remote_config/#enable-remote-agent-management
[9]: /es/agent/fleet_automation/configure_integrations/
[10]: /es/agent/fleet_automation/configure_logs/
[11]: /es/agent/fleet_automation/upgrade_sdks/
[12]: /es/agent/fleet_automation/modify_tags/
[13]: /es/agent/fleet_automation/upgrade_agents/#schedule-agent-upgrades-with-terraform
[14]: /es/agent/fleet_automation/otel_collectors/
[15]: /es/agent/fleet_automation/configuration_policies/
[16]: /es/mcp_server/tools/#fleet-automation