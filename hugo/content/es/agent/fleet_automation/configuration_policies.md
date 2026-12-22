---
description: Defina una configuración de Agent deseada una vez y mantenga su flota
  alineada con ella mediante las políticas de configuración de Fleet Automation.
further_reading:
- link: /agent/fleet_automation/
  tag: Documentación
  text: Fleet Automation
- link: /agent/fleet_automation/configure_agents/
  tag: Documentación
  text: Configurar Agents
- link: /agent/fleet_automation/modify_tags/
  tag: Documentación
  text: Modificar etiquetas
title: Políticas de configuración
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
Las políticas de configuración están en Preview. Para solicitar acceso, comuníquese con su Gerente de éxito del cliente o con <a href="/help/">Datadog Support</a>.
{{< /callout >}}

Defina una configuración de Agent deseada una vez y aplíquela a todos los Agents o a un subconjunto que filtre por información del servidor o etiquetas. Fleet Automation vuelve a aplicar la política según un horario e informa sobre los Agents que se desvían de ella.

## ¿Qué es una política de configuración? {#what-is-a-configuration-policy}

Cuando realiza cambios desde la pestaña {{< ui >}}Configuration{{< /ui >}} de Fleet Automation, Fleet Automation aplica esos cambios una sola vez, en una implementación única, y no corrige los cambios posteriores en el servidor. Utilice una _política de configuración_ para definir la configuración que desea y luego manténgala vigente. Fleet Automation vuelve a aplicar la política cada hora a los Agents que coincidan, incluidos los Agents que se incorporen al contexto más adelante.

Una política se suma a la configuración local existente en cada Agent. Si un ajuste de política entra en conflicto con un ajuste local, el ajuste de la política tiene prioridad.

## Requisitos previos {#prerequisites}

- [Remote Configuration][6] habilitada para su organización y para la clave de API que utilizan sus Agents. Ambas están habilitadas de forma predeterminada.
- Agent versión 7.86.0 o posterior. Para actualizar sus Agents, consulte [Actualizar Agents][8].
- VMs de Linux (instaladas con el script de instalación o el rol de Ansible de Datadog) o VMs de Windows.
- El permiso `Agent Configuration Management`.

Las políticas de configuración no admiten Agents en Kubernetes.

## Crear una política de configuración {#create-a-configuration-policy}

1. En Fleet Automation, vaya a la pestaña [{{< ui >}}Configuration{{< /ui >}}][1], luego haga clic en {{< ui >}}Create Policy{{< /ui >}} en la sección {{< ui >}}Configuration Policies{{< /ui >}}.
1. Ingrese un nombre de política y una descripción opcional.
1. Defina el contexto de la configuración para los Agents de destino. Filtre por información de servidor o etiquetas para dirigirse a un grupo específico. Si no agrega un contexto, la política se aplicará a todos los Agents elegibles.
1. Elija uno o más tipos de configuración. Cada tipo que seleccione agrega su propio paso al flujo de trabajo. Para obtener orientación sobre cada tipo, consulte:

    - {{< ui >}}Datadog Products{{< /ui >}}: [Configurar Agents][2]
    - {{< ui >}}Agent Integrations{{< /ui >}}: [Configurar Agent Integrations][3]
    - {{< ui >}}Custom Logs{{< /ui >}}: [Configurar registros personalizados][4]
    - {{< ui >}}Modify Tags{{< /ui >}}: [Modificar etiquetas][5]

1. Después de establecer todas las configuraciones, revise su política. Elija un {{< ui >}}Policy status{{< /ui >}}:

    - {{< ui >}}Enabled{{< /ui >}}: Implementar de inmediato en los Agents que coincidan y, luego, verificar cada hora si hay Agents nuevos o cuya configuración se haya desviado de la política. Haga clic en {{< ui >}}Save and Enable{{< /ui >}}.
    - {{< ui >}}Disabled{{< /ui >}}: Guardar la política sin implementarla. Haga clic en {{< ui >}}Save as Disabled{{< /ui >}}. Para habilitar la política más tarde, use {{< ui >}}Enable Policy{{< /ui >}} en la lista de políticas.

## Ver políticas {#view-policies}

Vea todas sus políticas de configuración en la pestaña [{{< ui >}}Configuration{{< /ui >}}][1] en Fleet Automation.

{{< img src="agent/fleet_automation/configuration_policies_list.png" alt="La lista de políticas de configuración en Fleet Automation, que muestra cinco políticas. Cada política tiene un estado, un nombre, la hora de la última ejecución, un resumen de lo que configura y un contexto que muestra la cantidad de Agents y las etiquetas que se usan para seleccionarlos. Cuatro políticas están habilitadas y una está deshabilitada." style="width:100%;" >}}

Haga clic en el menú de tres puntos a la derecha del nombre de cualquier política para habilitar o deshabilitar la política, o para editarla, duplicarla o eliminarla.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/fleet/agent-management
[2]: /es/agent/fleet_automation/configure_agents/
[3]: /es/agent/fleet_automation/configure_integrations/
[4]: /es/agent/fleet_automation/configure_logs/
[5]: /es/agent/fleet_automation/modify_tags/
[6]: /es/agent/guide/setup_remote_config
[8]: /es/agent/fleet_automation/upgrade_agents/