---
description: Asigne usuarios de Datadog a hallazgos de seguridad para gestionar la
  responsabilidad de la clasificación en Cloud Security, Code Security, App and API
  Protection y Workload Protection.
further_reading:
- link: /security/ticketing_integrations/
  tag: Documentación
  text: Gestione hallazgos de seguridad con herramientas de tickets de terceros
- link: /incident_response/case_management/
  tag: Documentación
  text: Case Management
products:
- icon: cloud-security-management
  name: Cloud Security
  url: /security/cloud_security_management/
- icon: security-code-security
  name: Code Security
  url: /security/code_security/
- icon: app-sec
  name: App and API Protection
  url: /security/application_security/
- icon: cloud-security-management
  name: Workload Protection
  url: /security/workload_protection/
site_support_id: case_management
title: Gestión de asignados
---
{{< product-availability >}}

La gestión de asignados le permite asignar un usuario de Datadog directamente a un hallazgo de seguridad para establecer la responsabilidad durante la clasificación. Puede asignar un usuario sin crear primero un [Case][1] o un ticket de terceros.

Si un hallazgo está vinculado a un Case o un ticket, el usuario asignado al hallazgo y el usuario asignado al Case o ticket vinculado se mantienen sincronizados. Los Cases y los tickets siguen siendo opcionales.

## Productos compatibles {#supported-products}

Puede asignar usuarios a hallazgos en los siguientes productos:

- [Cloud Security][2]
- [Code Security][3]
- [App and API Protection][4]
- [Workload Protection][5]

## Asignar un usuario a un hallazgo {#assign-a-user-to-a-finding}

Puede asignar un usuario desde el explorador de hallazgos, el panel lateral del hallazgo o la página de detalles del hallazgo:

1. Abra un hallazgo o pase el cursor sobre un hallazgo en el explorador.
2. En el control {{< ui >}}Assignee{{< /ui >}}, seleccione un usuario de Datadog.

{{< img src="security/assignee_management/assign_finding.png" alt="El control Assignee en un hallazgo con un usuario de Datadog seleccionado" responsive="true" style="width:100%;">}}

Para quitar la asignación de un hallazgo, abra el control {{< ui >}}Assignee{{< /ui >}} y borre el usuario seleccionado.

{{< img src="security/assignee_management/unassign_finding.png" alt="Cómo borrar el usuario seleccionado del control Assignee para quitar la asignación de un hallazgo" responsive="true" style="width:100%;">}}

## Asignar varios hallazgos a la vez {#assign-multiple-findings-at-once}

Para asignar un usuario a varios hallazgos en una sola acción:

1. En el explorador de hallazgos, seleccione hasta 100 hallazgos.
2. Haga clic en {{< ui >}}Assign{{< /ui >}} y seleccione un usuario de Datadog.
3. Si algunos hallazgos seleccionados ya tienen un usuario asignado, elija cómo manejarlos:
   - {{< ui >}}Exclude Vulnerabilities with Existing Assignees{{< /ui >}}: omitir los hallazgos que ya tienen un usuario asignado.
   - {{< ui >}}Override Existing Assignees{{< /ui >}}: reasignar todos los hallazgos seleccionados al nuevo usuario.

   {{< img src="security/assignee_management/bulk_assign_options.png" alt="Cuadro de diálogo de asignación masiva con opciones para excluir vulnerabilidades que ya tienen un usuario asignado o reemplazar las asignaciones existentes" responsive="true" style="width:100%;">}}
4. Si algún hallazgo seleccionado está vinculado a tickets compartidos, Datadog le advierte que la reasignación actualiza el usuario asignado al ticket y afecta a todos los hallazgos vinculados a esos tickets.

   {{< img src="security/assignee_management/bulk_assign_shared_ticket_warning.png" alt="Advertencia de que la reasignación de hallazgos en tickets compartidos actualiza el usuario asignado al ticket y todos los hallazgos vinculados" responsive="true" style="width:100%;">}}
5. Confirme para aplicar la asignación.

## Usuarios asignados, Cases y tickets {#assignees-cases-and-tickets}

La asignación funciona independientemente de los Cases, y el usuario asignado al hallazgo y el usuario asignado a cualquier Case o ticket vinculado se mantienen sincronizados.

### Sincronización bidireccional {#bidirectional-sync}

Cuando la [sincronización bidireccional][6] está configurada, asignar un usuario a un hallazgo vinculado a un Case o ticket, o quitarle la asignación, también actualiza el usuario asignado al Case o ticket vinculado. Los cambios de usuario asignado realizados en la herramienta externa se propagan al hallazgo.

La sincronización de usuarios asignados es compatible con Jira y Linear. Los usuarios asignados a los tickets de ServiceNow no se sincronizan.

### Transferencia del usuario asignado al crear un Case {#case-creation-carryover}

Cuando crea un Case para un hallazgo que ya tiene un usuario asignado, ese usuario se transfiere al nuevo Case.

### Precedencia del usuario asignado {#assignee-precedence}

El usuario asignado al hallazgo se determina de la siguiente manera:

| Acción | Usuario asignado al hallazgo |
|--------|--------------------------|
| Crear un Case para el hallazgo | El usuario asignado al hallazgo se transfiere al Case. |
| Vincular un Case que tenga un usuario asignado | El usuario asignado al Case tiene prioridad. |
| Vincular un Case que no tenga un usuario asignado | Se conserva el usuario asignado al hallazgo. |
| Desvincular o eliminar el Case | Se conserva el usuario asignado al hallazgo. |

### Permisos para Cases y tickets vinculados {#permissions-for-linked-cases-and-tickets}

La actualización del usuario asignado a un Case o ticket vinculado está sujeta a los permisos del [proyecto de Case Management][7]. Si usted o el usuario que desea asignar no tienen autorización para el proyecto del Case, Datadog asigna el hallazgo de todos modos, no cambia el usuario asignado al Case y le notifica que el Case no se actualizó.

### Tickets compartidos {#shared-tickets}

Cuando varios hallazgos están vinculados a un ticket, asignar un usuario a uno de ellos o quitarle la asignación actualiza el ticket y todos los demás hallazgos vinculados a ese ticket.

## Faceta de usuario asignado {#assignee-facet}

La siguiente faceta está disponible para filtrar hallazgos por usuario asignado:

- {{< ui >}}Assignee{{< /ui >}}: el nombre del usuario asignado.

Puede consultar esta faceta y crear paneles con ella.

## Permisos {#permissions}

Para asignar hallazgos o quitarles la asignación, debe tener el permiso `security_monitoring_findings_write` o `appsec_vm_write`. Consulte [Access Control basado en roles][8] para obtener más información sobre los roles predeterminados de Datadog y los permisos de control de acceso basado en roles granulares.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/incident_response/case_management/
[2]: https://app.datadoghq.com/security/compliance
[3]: https://app.datadoghq.com/security/code-security
[4]: https://app.datadoghq.com/security/appsec/inventory/finding
[5]: https://app.datadoghq.com/security/workload-protection/findings
[6]: /es/security/ticketing_integrations/#bidirectional-ticket-syncing
[7]: /es/incident_response/case_management/projects/
[8]: /es/account_management/rbac/permissions/#cloud-security-platform