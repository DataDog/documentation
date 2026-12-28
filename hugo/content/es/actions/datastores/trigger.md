---
aliases:
- /es/actions/datastore/trigger
description: Reduzca el esfuerzo manual activando flujos de trabajo automáticamente
  cuando se creen, actualicen o cambien de estado los registros del Datastore.
disable_toc: false
further_reading:
- link: https://www.datadoghq.com/blog/datadog-datastore/
  tag: Blog
  text: Mejore sus flujos de trabajo automatizados y aplicaciones automatizadas con
    Datastore
- link: https://www.datadoghq.com/blog/datadog-automation-rules/
  tag: Blog
  text: Responda a los cambios en sus datos con las reglas de automatización de Datadog
title: Reglas de automatización
---
Esta página explica cómo usar y auditar las reglas de automatización para Datastores. Con las reglas de automatización, puede agregar flujos de trabajo a sus Datastores que se activen automáticamente cuando se creen, actualicen o eliminen registros.

## Use reglas de automatización {#use-automation-rules}

### Cree una nueva regla de automatización {#create-a-new-automation-rule}

Para crear una nueva regla de automatización: 
1. Navegue a la [página de Datastore][1].
1. Seleccione un Datastore. 
1. Haga clic en {{< ui >}}Automation Rules{{< /ui >}}, luego en {{< ui >}}\+ New Automation Rule{{< /ui >}}. 
1. Configure su nueva regla de automatización: 
    1. Elija si la regla se activará cuando se agreguen nuevas entradas, cuando un valor haya cambiado o cuando se elimine una entrada.
    1. Elija el flujo de trabajo que se activará cuando ocurra el evento. 
    1. Nombre su regla. 
1. Haga clic en {{< ui >}}Save{{< /ui >}}.

### Edite una regla de automatización {#edit-an-automation-rule}

Para editar una regla de automatización: 
1. Navegue a la [página de Datastore][1].
1. Seleccione un Datastore. 
1. Haga clic en {{< ui >}}Automation Rules{{< /ui >}}, luego en {{< ui >}}\+ New Automation Rule{{< /ui >}}. 
1. Haga clic en {{< ui >}}Edit{{< /ui >}} {{< img src="icons/pencil.png" inline="true" style="width:14px;">}} icono.
1. Realice sus cambios. 
1. Haga clic en {{< ui >}}Save Changes{{< /ui >}}.

### Elimine una regla de automatización {#delete-an-automation-rule}

Para eliminar una regla de automatización: 
1. Navegue a la [página de Datastore][1].
1. Seleccione un Datastore. 
1. Haga clic en {{< ui >}}Automation Rules{{< /ui >}}, luego en {{< ui >}}\+ New Automation Rule{{< /ui >}}. 
1. Haga clic en {{< ui >}}Delete{{< /ui >}} {{< img src="icons/delete.png" inline="true" style="width:14px;">}} icono. 
1. Cuando se le solicite, confirme la eliminación.

## Audite las reglas de automatización {#audit-automation-rules}

### Acerca de los registros de auditoría {#about-audit-logs}

Los cambios que realiza en un Datastore se evalúan según si coinciden con alguna de sus reglas de automatización configuradas. Cada vez que se evalúa una regla, se crea un registro de ese evento. Puede ver estos registros para ayudar con la resolución de problemas. 

En la captura de pantalla a continuación, se crearon registros de auditoría para las reglas de automatización ejecutadas cuando se agregaron nuevas entradas, se modificaron entradas y se eliminaron entradas. Cada ejecución genera tres registros: uno para la coincidencia de la regla, uno para el inicio de la ejecución del flujo de trabajo y uno para el resultado de la ejecución del flujo de trabajo.

{{< img src="/actions/datastore/datastore-automation-audit-2.png" alt="Un ejemplo de los registros de auditoría de un Datastore" style="width:100%;" >}}

### Vea los registros de auditoría {#view-audit-logs}

Para auditar una regla de automatización: 
1. Navegue a la [página de Datastore][1].
1. Seleccione un Datastore. 
1. Haga clic en {{< ui >}}Automation Rules{{< /ui >}}.
1. Haga clic en {{< ui >}}Audit Logs{{< /ui >}}.
1. Haga clic en el menú desplegable a la izquierda para filtrar por regla de automatización. 
1. Haga clic en el menú desplegable a la derecha para filtrar los resultados por un rango de fechas específico. 
1. Para ordenar la lista, haga clic en {{< ui >}}DATE{{< /ui >}} o {{< ui >}}RULES{{< /ui >}}. 
1. Para ver más información, haga clic en un registro. Los registros de las claves de elemento muestran la entrada que activó la regla de automatización. Los registros de las ejecuciones de flujo de trabajo muestran un enlace a la configuración de su flujo de trabajo.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://app.datadoghq.com/actions/datastores