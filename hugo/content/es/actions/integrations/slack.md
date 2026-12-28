---
description: Ejecute acciones de Slack desde flujos de trabajo, aplicaciones y el
  Action Catalog, y controle el acceso a canales privados de Slack con políticas de
  ejecución de Slack.
disable_toc: false
further_reading:
- link: /integrations/slack/
  tag: Documentación
  text: Integración de Slack
- link: /integrations/guide/slack-actions/
  tag: Documentación
  text: Acciones de Slack
- link: /actions/execution_policies/
  tag: Documentación
  text: Políticas de ejecución
- link: /actions/workflows/access_and_auth/
  tag: Documentación
  text: Acceso y autenticación para flujos de trabajo
- link: /actions/connections/
  tag: Documentación
  text: Conexiones
title: Usar Slack en Actions
---
{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Las políticas de ejecución de Slack no se admiten en su <a href="/getting_started/site">sitio de Datadog</a> ({{< region-param key="dd_site_name" >}}). Las acciones de Slack no pueden actuar sobre canales privados en este sitio.</div>
{{< /site-region >}}

## Descripción general {#overview}

Las acciones de Slack le permiten enviar mensajes, leer el historial de canales, administrar canales y más. Las acciones de Slack están disponibles en [Workflow Automation][1], [App Builder][2] y el [Action Catalog][3].

- **Canales públicos**: Las acciones de Slack funcionan sin configuración adicional.
- **Canales privados**: Un administrador autoriza el acceso con una **política de ejecución de Slack**. La política especifica las acciones, los espacios de trabajo y los canales que cubre, así como los usuarios a los que se aplica.

Las acciones de Slack se ejecutan en la nube de Datadog, no en un ejecutor de acciones privado. Las políticas de ejecución de Slack utilizan el mismo modelo de permisos y denegaciones que las acciones privadas, pero seleccionan espacios de trabajo y canales de Slack en lugar de Agents. Para saber cómo se estructuran y evalúan las políticas, consulte [Políticas de ejecución][4].

## Autenticación {#authentication}

Las acciones de Slack utilizan las credenciales del [mosaico de integración de Slack][5], por lo que no necesita crear una conexión por separado.

Las políticas de ejecución de Slack no cambian la forma en que se autentican las acciones. Las políticas de ejecución de Slack controlan qué usuarios pueden ejecutar qué acciones en qué canales privados.

## Requisitos previos {#prerequisites}

- La [integración de Slack][5] instalada para su espacio de trabajo de Slack.
- La aplicación de Datadog invitada a cada canal privado al que se dirigen sus acciones. En el canal, ejecute `/invite @Datadog`. Para obtener más información, consulte [Configurar qué canales de Slack pueden recibir notificaciones][9].
- Para crear, actualizar o eliminar políticas de ejecución de Slack: el permiso **Execution Groups Write** (`ExecutionGroupWrite`). El rol predeterminado **Datadog Admin** incluye este permiso. Para otorgarlo a otros usuarios, agréguelo a un [rol personalizado][6].

## Cómo funcionan las políticas de ejecución de Slack {#how-slack-execution-policies-work}

Cuando se ejecuta una acción de Slack:

1. Datadog resuelve el espacio de trabajo y el canal de destino, y busca el nombre actual del canal.
2. Si el canal es público, la acción se ejecuta. Datadog no verifica las políticas.
3. Si el canal es privado, Datadog evalúa las políticas de ejecución de Slack para esa acción, espacio de trabajo y nombre de canal. En un flujo de trabajo, Datadog verifica las políticas para la identidad de [**Run as**][8] del flujo de trabajo. En otros casos, verifica las políticas para el usuario que ejecuta la acción.
4. La acción se ejecuta solo si una política la permite y ninguna política la deniega.

La evaluación sigue dos reglas:

- **Denegación predeterminada**: Si ninguna política permite explícitamente la acción, esta se deniega.
- **La denegación prevalece sobre la autorización**: Si alguna política coincidente deniega la acción, esta se deniega, incluso si otra política la permite.

Una política predeterminada permite un conjunto de acciones de Slack más antiguas en todos los canales privados. Consulte [Política de ejecución predeterminada de Slack](#default-slack-execution-policy).

## Estructura de la política {#policy-structure}

Una política de ejecución de Slack es una regla única de autorización o denegación compuesta por los siguientes componentes:

Efecto
: **Allow** o **Deny**. Las políticas nuevas tienen **Allow** como valor predeterminado.

Acciones
: Las acciones de Slack que cubre la política. Seleccione acciones específicas, **Select all** para cubrir todas las acciones de Slack elegibles (incluidas las acciones agregadas posteriormente), o **Select all read-only**. Solo las acciones de Slack que tienen como objetivo un canal pueden estar cubiertas por una política.

Espacios de trabajo
: Los espacios de trabajo de Slack a los que se aplica la política. Seleccione uno o más espacios de trabajo, o **All workspaces**. Una política sin espacios de trabajo está inactiva.

Canales
: Los canales privados a los que se aplica la política, por nombre de canal o patrón. Deje vacío para aplicar la política a todos los canales privados en los espacios de trabajo seleccionados. Consulte [Canales](#channels).

Acceso
: Quién puede ver y editar la política, y a quién se aplica la política. Consulte [Acceso](#access).

{{% collapse-content title="Canales" level="h3" id="channels" %}}

Las políticas de ejecución de Slack se aplican solo a canales privados. Los selectores de canales coinciden con el **nombre** actual del canal en el momento en que se ejecuta la acción. Si se cambia el nombre de un canal, las políticas coinciden con su nuevo nombre, incluso si un flujo de trabajo hace referencia al canal por ID.

- Ingrese un nombre de canal exacto, como `incident-response`.
- Use `*` para coincidir con cualquier secuencia de caracteres, como `incident-*`. `*` es el único comodín. Todos los demás caracteres se comparan literalmente.
- Deje vacío el campo **Channels** para que coincida con todos los canales privados en los espacios de trabajo seleccionados.

Para seleccionar mensajes directos con un usuario de Slack, ingrese el ID de miembro de Slack del usuario, como `U0123ABCDEF`.

Los selectores siguen estas reglas:

- La coincidencia distingue entre mayúsculas y minúsculas. Los nombres de los canales de Slack están en minúsculas, así que use selectores en minúsculas. Los IDs de miembro de Slack están en mayúsculas.
- Los selectores pueden contener letras, números, `_`, `.`, `-` y `*`. No incluya un `#` inicial.
- Cada selector puede tener hasta 80 caracteres. Una política puede tener hasta 100 selectores.

{{% /collapse-content %}}

{{% collapse-content title="Acceso" level="h3" id="access" %}}

Las políticas de ejecución de Slack tienen configuraciones de **Access** que controlan quién puede visualizarlas y administrarlas, y a quién se aplica una política. El permiso **Execution Groups Write** determina quién puede administrar las políticas en general. El acceso determina qué políticas específicas puede ver o editar cada usuario y cuáles se le aplican.

Las políticas de ejecución de Slack no almacenan credenciales. El acceso controla solo la autorización.

| Nivel de acceso | Puede visualizar | Puede editar | La política se les aplica |
|---|:---:|:---:|:---:|
| **Visualizador** | Sí | No | No |
| **Resolutor** | Sí | No | Sí |
| **Editor** | Sí | Sí | Sí |

Para ejecutar acciones de Slack en canales privados, un usuario necesita al menos acceso de **Resolver** a una política de **Allow** que cubra la acción y el canal. Un **Visualizador** puede ver la política, pero nunca se le otorgan ni se le restringen permisos mediante ella.

Cuando crea una política de ejecución de Slack, usted se convierte en su Editor y todos los demás en su organización obtienen acceso de Viewer. Hasta que cambie su acceso, la política se aplica solo a usted. Para aplicarla a otros, haga clic en **Edit access** y otorgue acceso de **Resolver** o **Editor** a usuarios, equipos o su organización.

{{% /collapse-content %}}

## Crear una política de ejecución de Slack {#create-a-slack-execution-policy}

1. Vaya a [**Actions > Execution Policies**][7] y haga clic en **Create Execution Policy**.
2. Ingrese un **Name** (por ejemplo, `read-incident-channels`) o use el nombre generado automáticamente.
3. Establezca el **Effect** en **Allow** o **Deny**.
4. En **Actions**, seleccione **Slack** como **Integration** y, a continuación, seleccione las acciones que desea incluir. Para obtener más información, consulte [Policy structure](#policy-structure).
5. En **Workspaces**, seleccione uno o más espacios de trabajo de Slack, o **All workspaces**.
6. En **Channels**, ingrese nombres o patrones de canales, como `incident-*`, o deje el campo vacío para cubrir todos los canales privados. Para obtener más información, consulte [Channels](#channels).
7. En **Access**, haga clic en **Edit access** y otorgue acceso de **Resolver** a los usuarios o equipos a los que se aplica la política. Para obtener más información, consulte [Access](#access).
8. Haga clic en **Create**.

Para ver solo las políticas de Slack en la página Execution Policies, seleccione **Slack** en la faceta **Integration**.

## Ejecute acciones de Slack en canales privados {#run-slack-actions-on-private-channels}

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Las políticas de ejecución de Slack no se admiten en su <a href="/getting_started/site">sitio de Datadog</a> ({{< region-param key="dd_site_name" >}}). Las acciones de Slack no pueden actuar sobre canales privados en este sitio.</div>
{{< /site-region >}}

### Desde el Action Catalog {#from-the-action-catalog}

1. En el [Action Catalog][3], busque y haga clic en una acción de Slack elegible, como **Conversations history**.
2. Seleccione el **Workspace** e ingrese un nombre o ID de canal privado en **Channel**. Una política de ejecución de Slack debe permitirle ejecutar esta acción en el canal.
3. Haga clic en **Run**. El resultado aparece en **Run results**.

### En un flujo de trabajo {#in-a-workflow}

Solo el propietario del flujo de trabajo puede activar las políticas de ejecución para un flujo de trabajo.

1. Abra un flujo de trabajo del que sea propietario.
1. Haga clic en el ícono de engranaje (Settings) y luego en **Edit permissions**.
1. En **Execution Policies**, active **Enable actions to run using Execution Policies**.
1. Haga clic en **Guardar**.

También puede activar las políticas de ejecución desde un paso de Slack. Si las políticas de ejecución están desactivadas, un paso de Slack que apunta a un canal privado muestra el mensaje **Enable Execution Policies to target private Slack channels**. Si usted es el propietario del flujo de trabajo, haga clic en **Enable**. De lo contrario, comuníquese con el propietario del flujo de trabajo.

Si las políticas de ejecución están desactivadas, los pasos de Slack en el flujo de trabajo solo pueden actuar en canales públicos. La excepción son las acciones cubiertas por la [política de ejecución de Slack predeterminada](#default-slack-execution-policy).

Las políticas de ejecución no controlan quién puede ver los resultados de las acciones. Cualquier persona que pueda ver las ejecuciones de un flujo de trabajo puede ver el contenido del canal privado que devuelven sus pasos de Slack. Restrinja el acceso a los flujos de trabajo que leen desde canales privados.

<div class="alert alert-warning">Si un flujo de trabajo se ejecuta como su propietario, sus editores pueden ejecutar acciones de Slack en cualquier canal privado que permitan las políticas del propietario. Para limitar esto, establezca la identidad <a href="/actions/workflows/access_and_auth/#workflow-identity">Run as</a> del flujo de trabajo en <strong>Initiator</strong> o <strong>Service Account</strong>.</div>

## Política de ejecución de Slack predeterminada {#default-slack-execution-policy}

Algunas acciones de Slack podían acceder a canales privados antes de que las políticas de ejecución de Slack estuvieran disponibles. Para mantenerlas funcionando, su organización tiene una política predeterminada llamada **Datadog Default Slack Policy**. Permite las siguientes acciones en todos los espacios de trabajo y todos los canales privados:

- Send message
- Make a decision
- Send block kit message
- Prompt user with modal
- Set channel topic
- Archive channel
- Add Datadog App to channel
- Add reactions
- Get reactions

Todos en su organización tienen acceso de **Resolver** a la política predeterminada, por lo que se aplica a todos los usuarios. Estas acciones funcionan en canales privados en flujos de trabajo, aplicaciones y el Action Catalog, incluso cuando las políticas de ejecución están desactivadas para un flujo de trabajo.

Para restringir estas acciones en canales privados, edite la política predeterminada o cree una política de **Deny**. Los usuarios con el permiso de **Execution Groups Write** pueden editar o eliminar la política predeterminada.


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/actions/workflows/
[2]: /es/actions/app_builder/
[3]: /es/actions/actions_catalog/
[4]: /es/actions/execution_policies/
[5]: /es/integrations/slack/
[6]: /es/account_management/rbac/
[7]: https://app.datadoghq.com/actions/execution-policies?integration=slack
[8]: /es/actions/workflows/access_and_auth/#workflow-identity
[9]: /es/integrations/slack/#configure-which-slack-channels-can-receive-notifications