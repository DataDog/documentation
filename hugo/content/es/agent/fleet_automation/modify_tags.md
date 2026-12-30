---
description: Agregue, elimine y reemplace etiquetas de Agent de forma remota y a escala
  con Fleet Automation.
further_reading:
- link: /getting_started/tagging
  tag: Documentación
  text: Primeros pasos con las etiquetas
title: Modificar etiquetas
---
[Fleet Automation][1] puede agregar, eliminar y reemplazar [etiquetas][2] en sus Agents de forma remota. Seleccione los Agents de destino por servidor o etiqueta, especifique los cambios de sus etiquetas y obtenga una vista previa de su implementación antes de que Fleet Automation aplique el cambio en toda su flota.

## Requisitos previos {#prerequisites}

- Agent versión 7.82 o posterior. Para actualizar sus Agents, consulte [Actualizar Agents][4].
- VMs de Linux (instaladas con el script de instalación o el rol de Ansible de Datadog) o VMs de Windows.
- [Remote Configuration][3] habilitada para su organización y para la clave de API que utilizan sus Agents. Ambas están habilitadas de forma predeterminada.

## Modificar etiquetas en varios Agents {#modify-tags-across-multiple-agents}

Modifique etiquetas en muchos Agents a la vez para corregir y estandarizar el etiquetado en toda su flota, sin editar manualmente la configuración del Agent en cada servidor.

Cuando una implementación tiene varias reglas de etiquetas, Fleet Automation las aplica en orden, de arriba a abajo. Una regla posterior puede actuar sobre el resultado de una anterior. Por ejemplo, una regla {{< ui >}}Replace Tags{{< /ui >}} puede cambiar una etiqueta que agregó {{< ui >}}Add Tags{{< /ui >}} o una etiqueta que cambió una regla {{< ui >}}Replace Tags{{< /ui >}} anterior.

1. En Fleet Automation, abra la pestaña [{{< ui >}}Configuration{{< /ui >}}][1] y elija {{< ui >}}Modify Tags{{< /ui >}}.
1. Defina el contexto de la configuración para los Agents de destino. Filtre por información de servidor o etiquetas para dirigirse a un grupo específico.
1. Elija las etiquetas para agregar, eliminar o reemplazar:

    - {{< ui >}}Add Tags{{< /ui >}}: Ingrese las etiquetas que desea agregar, como `managed_by:fleet`. Use espacios para separar varias etiquetas.
    - {{< ui >}}Remove Tags{{< /ui >}}: Ingrese las etiquetas que desea eliminar. A medida que escribe, aparecen etiquetas sugeridas en el menú desplegable. Use espacios para separar varias etiquetas.
    - {{< ui >}}Replace Tags{{< /ui >}}: Especifique una etiqueta existente en el campo {{< ui >}}Old tag{{< /ui >}} y luego ingrese una {{< ui >}}New tag{{< /ui >}} para reemplazarla.

      De forma predeterminada, se buscan coincidencias con la etiqueta anterior como texto literal. Haga clic en el botón {{< ui >}}.*{{< /ui >}} para usar expresiones regulares en la búsqueda de coincidencias con etiquetas.

      En una expresión regular, use `(...)` o `(?<name>...)` para definir grupos de captura y `${index}` o `${name}` para hacer referencia a ellos en el campo {{< ui >}}New tag{{< /ui >}}. Por ejemplo, para cambiar el nombre de las etiquetas `team:` a `owner:` manteniendo sus valores, ingrese `team:(.*)` como la etiqueta antigua y `owner:${1}` como la nueva etiqueta.

    {{< img src="agent/fleet_automation/fa_modify_tags.png" alt="El paso Modify Tags de Fleet Automation, con una etiqueta para agregar y una regla de expresión regular que reemplaza env:p.* por env:prod." style="width:100%;" >}}

    <div class="alert alert-tip">To check how your changes affect a specific Agent, preview its configuration diff in the <strong>Configuration Summary</strong> panel.</div>

1. Revise el plan de implementación. Fleet Automation genera las diferencias de configuración para cada Agent afectado para que pueda verificar los cambios exactos.
1. Haga clic en {{< ui >}}Deploy Configuration{{< /ui >}} para iniciar la implementación. Siga el progreso desde la [página de implementaciones][5].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/fleet/agent-management
[2]: /es/getting_started/tagging/
[3]: /es/agent/guide/setup_remote_config
[4]: /es/agent/fleet_automation/upgrade_agents/
[5]: https://app.datadoghq.com/fleet/deployments