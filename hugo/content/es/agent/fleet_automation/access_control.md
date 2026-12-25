---
description: Utilice los permisos de rol y los permisos con contexto para controlar
  quién puede actualizar y configurar los Agents de Datadog en Fleet Automation y
  en cuáles Agents.
disable_toc: false
further_reading:
- link: /agent/fleet_automation/
  tag: Documentación
  text: Fleet Automation
- link: /account_management/rbac/
  tag: Documentación
  text: Control de acceso basado en roles
- link: /account_management/rbac/granular_access/
  tag: Documentación
  text: Control de acceso granular
- link: /account_management/teams/
  tag: Documentación
  text: Datadog Teams
title: Controle el acceso a Fleet Automation
---
Fleet Automation utiliza dos capas de control de acceso:

- **Los permisos de rol** controlan qué acciones puede realizar un usuario en Fleet Automation, como actualizar o configurar Agents. Los permisos de rol están disponibles en todas las organizaciones.
- **Los permisos con contexto** limitan esas acciones a Agents específicos. Los permisos con contexto forman parte de los controles de acceso granular, que están en Preview.

Para actualizar o configurar un Agent, un usuario necesita el permiso de rol para esa acción. Si su organización utiliza permisos con contexto, un permiso con contexto también debe otorgar al usuario esa acción en ese Agent.

**Nota**: Ninguna de las capas restringe qué Agents pueden ver los usuarios. Cualquier usuario que pueda abrir Fleet Automation puede ver todos los Agents y sus configuraciones.

## Permisos de rol para Fleet Automation {#role-permissions-for-fleet-automation}

Asigne los siguientes permisos a través de [roles][1] para controlar qué acciones de Fleet Automation puede realizar un usuario:

| Permiso | Permite a los usuarios |
|---|---|
| Hosts Read | Ver Fleet Automation. |
| API Keys Read | Ver los detalles de las claves de API en los Agents y filtrar Agents por clave de API. |
| Agent Upgrade | Actualizar Agents y crear programaciones de actualización. Para iniciar o cancelar actualizaciones a través de la API, los usuarios también necesitan el permiso Agent Configuration Management. |
| Agent Configuration Management | Crear configuraciones de Agents. Implementar una configuración también requiere el permiso Agent Upgrade. |
| Agent Flare Collection | Enviar flares de forma remota desde Fleet Automation. |
| User Access Manage | Crear, editar y eliminar permisos con contexto. |

Para obtener descripciones de todos los permisos de Datadog, consulte [Datadog Role Permissions][2].

## Permisos con ámbito para Fleet Automation {#scoped-permissions-for-fleet-automation}

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Los controles de acceso granular para Fleet Automation están en Preview. Para solicitar acceso, comuníquese con su gerente de éxito del cliente o con <a href="/help/">Datadog Support</a>.
{{< /callout >}}

Con los controles de acceso granular, usted utiliza permisos con contexto para limitar qué Agents puede actualizar o configurar un equipo, rol o usuario. Por ejemplo, puede permitir que cada equipo de aplicación administre solo los Agents etiquetados con el nombre de su equipo, mientras que un equipo de plataforma central administra todos los Agents.

Los permisos con contexto se verifican cada vez que se inicia una actualización o una implementación de configuración, ya sea desde la interfaz de usuario de Fleet Automation, la API o el Datadog MCP Server. Para las solicitudes de API, Datadog verifica el acceso del usuario o la cuenta de servicio que posee la clave de aplicación. Para las solicitudes del MCP Server, se verifica el acceso del usuario que inició sesión. Las programaciones de actualización administradas con Terraform siguen las mismas reglas que las programaciones creadas en la interfaz de usuario.

Los permisos con contexto también cubren [el Collector del Agent][10]. Los cambios de configuración en el Collector del Agent se verifican como cualquier otra implementación de configuración del Agent. Cuando el Collector se instala como parte del Agent, actualizar el Agent también actualiza el Collector.

### Cómo funcionan los permisos con contexto {#how-scoped-permissions-work}

Cada permiso con contexto tiene las siguientes partes:

**Descripción**
: Un nombre para el permiso con contexto.

**Contexto**
: Un filtro de etiquetas que selecciona un grupo de Agents, como `team:checkout` o `env:prod`. Los contextos coinciden con las etiquetas de servidor tal como aparecen en el [mapa de servidores][11] y en [Infrastructure List][12]. Un contexto sin filtros coincide con todos los Agents. En la página {{< ui >}}Access Controls{{< /ui >}}, aparece como {{< ui >}}Any Agent{{< /ui >}} en la columna {{< ui >}}Scope{{< /ui >}}. Un cambio de etiqueta de servidor se aplica a la siguiente implementación después de que la nueva etiqueta aparezca en el servidor.

**Características**
: Las acciones que cubre el permiso con contexto: : {{< ui >}}Configurations{{< /ui >}}, {{< ui >}}Upgrades{{< /ui >}} o ambos.

**Has Access**
: Los Datadog Teams, roles, usuarios y cuentas de servicio que reciben acceso Edit a los Agents en el contexto. Otorgar acceso a un equipo incluye a sus [subequipos][9].

{{< img src="/agent/fleet_automation/access_controls_list.png" alt="La página Access Controls muestra seis permisos con contexto y las columnas Description, Scope, Features y Has Access. Un permiso con contexto tiene el contexto Any Agent y otro muestra Unrestricted en la columna Has Access." style="width:100%;" >}}

### Cómo se combinan los permisos con contexto {#how-scoped-permissions-combine}

- **El acceso se deniega de forma predeterminada**: un usuario puede actualizar o configurar un Agent solo si un permiso con contexto le otorga esa función en ese Agent.
- **Los permisos con contexto solo añaden acceso**: cuando los permisos con contexto se superponen, un usuario obtiene el acceso combinado de todos ellos. No puede excluir a un usuario o equipo de un permiso con contexto.
- **Los permisos con contexto Unrestricted otorgan acceso a todos**: un permiso con contexto sin nadie en {{< ui >}}Has access{{< /ui >}} aparece como {{< ui >}}Unrestricted{{< /ui >}}. Cualquier usuario con el [permiso de rol coincidente](#role-permissions-for-fleet-automation) puede actuar sobre sus Agents. Si el contexto de un permiso con contexto Unrestricted es {{< ui >}}Any Agent{{< /ui >}}, ningún otro permiso con contexto restringe las funciones que cubre. Un permiso con contexto con {{< ui >}}Organization access{{< /ui >}} establecido en {{< ui >}}Editor{{< /ui >}} funciona de la misma manera, pero aparece con su organización listada en {{< ui >}}Has access{{< /ui >}}.

Para ver ejemplos de cómo se combinan los permisos con contexto, consulte [Ejemplos de configuración](#example-setups).

### Antes de comenzar {#before-you-begin}

- Para crear, editar o eliminar permisos con contexto, necesita el permiso User Access Manage. Los usuarios que no lo tengan verán la página {{< ui >}}Access Controls{{< /ui >}} en modo de solo lectura.
- Asegúrese de que los Agents que desea agrupar compartan una etiqueta de servidor, como `team` o `env`.

### Reemplace el permiso con contexto Default {#replace-the-default-scoped-permission}

Cuando Datadog habilita los permisos con contexto para su organización, crea un permiso con contexto inicial llamado {{< ui >}}Default{{< /ui >}}. El permiso con contexto Default cubre todos los Agents y otorga acceso a todos los usuarios que ya tienen el permiso Agent Upgrade o Agent Configuration Management. Como resultado, nadie gana ni pierde acceso cuando se habilita Preview.

Para pasar del permiso con contexto Default a uno propio:

1. [Cree permisos con contexto](#create-a-scoped-permission) para cada grupo de Agents y los equipos que los gestionan.
1. Confirme que cada equipo que necesite actualizar o configurar Agents tenga acceso a través de uno de sus nuevos permisos con contexto.
1. Elimine el permiso con contexto Default. Hasta que lo elimine, sus otros permisos con contexto no restringen el acceso.

<div class="alert alert-warning">Si elimina todos sus permisos con contexto, Datadog restaura el permiso con contexto Default. El permiso con contexto Default da acceso a Upgrades y Configurations en todos los Agents a cada usuario que tenga el permiso de rol correspondiente.</div>

### Crear un permiso con contexto {#create-a-scoped-permission}

1. En [Fleet Automation][3], haga clic en {{< ui >}}Permissions{{< /ui >}} para abrir la [página {{< ui >}}Access Controls{{< /ui >}}][4].
1. Haga clic en {{< ui >}}Add Permission{{< /ui >}}.
1. Ingrese una descripción.
1. En {{< ui >}}Grant access to{{< /ui >}}, elija {{< ui >}}Configurations{{< /ui >}}, {{< ui >}}Upgrades{{< /ui >}} o ambos.
1. En {{< ui >}}Select the Agents this permission applies to{{< /ui >}}, use el menú desplegable {{< ui >}}env{{< /ui >}} o haga clic en {{< ui >}}Filter{{< /ui >}} para agregar un filtro para otra etiqueta, como `team`. La tabla enumera los Agents coincidentes.

   {{< img src="/agent/fleet_automation/create_scoped_permission.png" alt="El cuadro de diálogo Create Scoped Permission con la descripción Checkout, las opciones Configurations y Upgrades seleccionadas y un filtro team:checkout que coincide con 214 Agents." style="width:100%;" >}}

1. Haga clic en {{< ui >}}Save & Define Access{{< /ui >}}. El permiso con contexto definido se crea como Unrestricted.
1. En el cuadro de diálogo {{< ui >}}Who has access?{{< /ui >}}, haga clic en {{< ui >}}Restrict Access{{< /ui >}}.
1. Seleccione equipos, roles, usuarios o cuentas de servicio y, luego, haga clic en {{< ui >}}Add{{< /ui >}}. Se le agrega como Editor de forma predeterminada. Para eliminarse, seleccione {{< ui >}}Remove Access{{< /ui >}} en el menú desplegable junto a su nombre.
1. Haga clic en {{< ui >}}Save{{< /ui >}}.

<div class="alert alert-warning">Un permiso con contexto definido es Unrestricted si hace clic en <strong>Do It Later</strong> en lugar de restringir el acceso. Establecer <strong>Organization access</strong> en <strong>Editor</strong> tiene el mismo efecto. En ambos casos, cualquier usuario con el permiso de rol correspondiente puede actuar sobre sus Agents. Para restringir el acceso, deje <strong>Organization access</strong> configurado como <strong>Viewer</strong>.</div>

### Edite o elimine un permiso con contexto definido {#edit-or-delete-a-scoped-permission}

En la [página {{< ui >}}Access Controls{{< /ui >}}][4], coloque el cursor sobre un permiso con contexto definido y, luego, haga clic en una de las siguientes opciones:

- {{< ui >}}Edit Definition{{< /ui >}} (icono de lápiz): Cambie la descripción, las funciones o el contexto.
- {{< ui >}}Modify who has access{{< /ui >}} (icono de personas): Agregue o elimine equipos, roles, usuarios o cuentas de servicio.
- {{< ui >}}Delete{{< /ui >}} (icono de papelera): Elimine el permiso con contexto definido.

### Ejemplos de configuración {#example-setups}

Los siguientes ejemplos muestran cómo combinar permisos con contexto definido para objetivos comunes. Reemplace las etiquetas, los equipos y los roles por los suyos.

#### Ejemplo: Equipo de plataforma central y equipos de aplicación {#example-central-platform-team-and-application-teams}

En este ejemplo, un equipo de plataforma administra todos los Agents, y cada equipo de aplicación administra solo sus propios Agents.

| Descripción | Contexto | Funciones | Tiene acceso |
|---|---|---|---|
| Plataforma | Cualquier Agent | Configurations, Upgrades | Equipo de plataforma |
| Checkout | `team:checkout` | Configurations, Upgrades | Equipo de Checkout |
| Payments | `team:payments` | Configurations, Upgrades | Equipo de Payments |

Después de que [elimine el permiso con contexto definido Default](#replace-the-default-scoped-permission), los miembros del equipo de plataforma pueden actualizar y configurar cada Agent. Los miembros de los equipos de Checkout y Payments solo pueden actualizar y configurar los Agents etiquetados con el nombre de su equipo. Otros usuarios no pueden actualizar ni configurar ningún Agent.

#### Ejemplo: Separar las actualizaciones de producción de la configuración de ensayo {#example-separate-production-upgrades-from-staging-configuration}

En este ejemplo, solo los ingenieros de confiabilidad del sitio (SRE) pueden actualizar los Agents de producción, y los desarrolladores pueden cambiar las configuraciones en el entorno de ensayo.

| Descripción | Contexto | Funciones | Tiene acceso |
|---|---|---|---|
| Actualizaciones de producción | `env:prod` | Upgrades | Rol de SRE |
| Configuración de ensayo | `env:staging` | Configurations | Rol de desarrollador |

Debido a que implementar una configuración requiere el permiso Agent Upgrade, los desarrolladores necesitan tanto Agent Upgrade como Agent Configuration Management en su rol. Aun así, después de que [elimine el permiso con contexto definido Default](#replace-the-default-scoped-permission), no podrán actualizar ningún Agent, porque ningún permiso con contexto definido les otorga Upgrades.

### Solución de problemas {#troubleshooting}

#### Un usuario no puede actualizar ni configurar un Agent {#a-user-cant-upgrade-or-configure-an-agent}

- Verifique que el rol del usuario tenga los permisos necesarios:
  - Actualizaciones en la interfaz de usuario: Agent Upgrade
  - Actualizaciones a través de la API: Agent Upgrade y Agent Configuration Management
  - Implementaciones de configuración: Agent Upgrade y Agent Configuration Management
- Verifique que un permiso con contexto definido otorgue al usuario acceso a esa función y que el contexto incluya al Agent.
- Cuando el usuario inicie una actualización o un cambio de configuración, abra la pestaña {{< ui >}}Excluded from deployment{{< /ui >}} para ver por qué se excluyó cada Agent. Los Agents a los que el usuario no tiene acceso aparecen en {{< ui >}}Outside your access{{< /ui >}}. Los Agents también pueden excluirse por otros motivos, como que [Remote Agent Management][5] no esté habilitado.
- Si un Agent coincide con su filtro de implementación pero aparece en {{< ui >}}Outside your access{{< /ui >}}, compare sus etiquetas de servidor en el [mapa de servidores][11] con las etiquetas de su filtro. Los contextos coinciden con las etiquetas de servidor, pero los filtros de implementación coinciden con las etiquetas que informa el Agent, y ambos pueden diferir.

#### Un usuario aún puede actualizar o configurar un Agent que usted restringió {#a-user-can-still-upgrade-or-configure-an-agent-you-restricted}

Los permisos con contexto definido solo añaden acceso, por lo que otro permiso con contexto definido podría otorgarlo. Compruebe si alguno de los siguientes permisos con contexto definido incluye al Agent:

- Permisos con contexto definido Unrestricted, incluidos aquellos con el contexto {{< ui >}}Any Agent{{< /ui >}}
- Permisos con contexto definido que incluyen a su organización como Editor en {{< ui >}}Has access{{< /ui >}}
- Permisos con contexto definido otorgados a un equipo o rol al que pertenece el usuario
- El permiso con contexto definido Default

#### Un horario de actualización omitió algunos Agents {#an-upgrade-schedule-skipped-some-agents}

Los [horarios de actualización][6] se ejecutan con los permisos de acceso del usuario que los creó. Cada vez que se ejecuta un horario, omite sin previo aviso los Agents que el usuario que lo creó no tiene permiso para actualizar. El horario de actualización predeterminado no se ve afectado.

Para solucionar esto, otorgue al creador del horario acceso a los Agents omitidos o haga que un usuario con acceso vuelva a crear el horario. Editar el horario no cambia los permisos de acceso con los que se ejecuta.

### Limitaciones {#limitations}

- Los permisos con contexto definido no restringen la visualización. Para mantener los valores confidenciales fuera de las configuraciones de Agent, utilice la [gestión de secretos][7].
- Los permisos con contexto definido no se aplican a flares, políticas de conmutación por error, implementaciones de Kubernetes ni a la instalación de Agent.
- Solo puede gestionar los permisos con contexto definido en la interfaz de usuario de Datadog. La API y Terraform no admiten la creación ni la edición de permisos con contexto definido.
- Los permisos con contexto definido son independientes de [Data Access Control][8]. Data Access Control no oculta los Agents en Fleet Automation, y los permisos con contexto definido no restringen los datos en otras partes de Datadog.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/rbac/
[2]: /es/account_management/rbac/permissions/
[3]: https://app.datadoghq.com/fleet
[4]: https://app.datadoghq.com/fleet/access-scopes
[5]: /es/agent/guide/setup_remote_config/#enable-remote-agent-management
[6]: /es/agent/fleet_automation/upgrade_agents/#schedule-agent-upgrades
[7]: /es/agent/configuration/secrets-management/
[8]: /es/account_management/rbac/data_access/
[9]: /es/account_management/teams/manage/#team-hierarchies
[10]: /es/opentelemetry/setup/ddot_collector/install/
[11]: /es/infrastructure/hostmap/
[12]: /es/infrastructure/list/