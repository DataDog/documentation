---
description: Cree elementos de trabajo de Jira desde las páginas de On-Call y mantenga
  sincronizados su estado, prioridad y comentarios.
further_reading:
- link: /integrations/jira/
  tag: Documentación
  text: Instale la integración de Jira
- link: /incident_response/on-call/routing_rules/
  tag: Documentación
  text: Reglas de enrutamiento
- link: /incident_response/on-call/integrations/
  tag: Documentación
  text: On-Call Integrations
title: Integre Jira con Datadog On-Call
---
{{< callout url="https://www.datadoghq.com/product-preview/on-call-integrations/" btn_hidden="false" header="Únase a la vista previa">}}
La integración de Jira para Datadog On-Call está en versión preliminar.
{{< /callout >}}

## Descripción general {#overview}

La integración de Jira para Datadog On-Call crea elementos de trabajo de Jira a partir de las páginas de On-Call. Cuando una regla de enrutamiento crea una página, Datadog crea un elemento de trabajo de Jira y lo mantiene sincronizado con la página. El estado, la prioridad y los comentarios se sincronizan según las asignaciones que configure.

## Requisitos previos {#prerequisites}

- Asegúrese de tener el permiso [On-Call Admin (`on_call_admin`)][1], que necesita para crear conexiones de Jira en la configuración de On-Call.
- Instale la integración a través del [mosaico de integración de Jira][6] y agregue su cuenta de Jira. Para obtener más información, consulte la documentación de [integración de Jira][2].
- Para habilitar la sincronización bidireccional, configure un webhook de Jira. Consulte [Configurar un webhook de Jira][7].

## Configuración {#setup}

### Crear una conexión de Jira {#create-a-jira-connection}

Una conexión define qué proyecto de Jira recibe los elementos de trabajo y cómo se mantienen sincronizadas las páginas y los elementos de trabajo. Puede crear más de una conexión, por ejemplo, una para cada proyecto o tipo de trabajo.

1. En Datadog, vaya a [**On-Call > Settings > Integrations**][3].
2. Seleccione **Jira** y haga clic en **Add Connection**.
3. Seleccione su cuenta de Jira, el proyecto y el tipo de trabajo, como **Task**.

### Configure los métodos de sincronización y las asignaciones {#configure-sync-methods-and-mappings}

En la conexión, elija cómo se sincroniza cada campo entre la página y el elemento de trabajo de Jira, y asigne sus valores:

- **Estado**: asigne cada estado de la página (**Triggered**, **Acknowledged** y **Resolved**) a un estado de Jira, como **Open**, **In Progress** y **Done**.
- **Prioridad**: asigne cada nivel de urgencia de la página (**High** y **Low**) a una prioridad de Jira, como **Highest** y **Low**.
- **Comentarios**: sincronice los comentarios entre la página y el elemento de trabajo de Jira.

Cuando termine, guarde la conexión.

### Agregue un destino de Jira a una regla de enrutamiento {#add-a-jira-target-to-a-routing-rule}

Después de crear una conexión, agregue un destino de Jira a las [reglas de enrutamiento][4] de un equipo:

1. Vaya a [**On-Call > Teams**][5] y seleccione un equipo.
2. Busque la sección **Page Routing** y haga clic en **Edit**.
3. Agregue o edite una regla de enrutamiento.
4. En **Configure targets**, haga clic en **Add**, seleccione **Jira work item** y, a continuación, seleccione la conexión que desea utilizar.
5. Guarde la regla de enrutamiento.

Cuando la regla coincide con una alerta, Datadog crea la página y un elemento de trabajo de Jira al mismo tiempo. El elemento de trabajo se mantiene sincronizado con la página según la configuración de la conexión.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/rbac/permissions/#on-call
[2]: /es/integrations/jira/
[3]: https://app.datadoghq.com/on-call/settings/integrations
[4]: /es/incident_response/on-call/routing_rules/
[5]: https://app.datadoghq.com/on-call/teams
[6]: https://app.datadoghq.com/integrations/jira
[7]: /es/integrations/jira/#configure-a-jira-webhook