---
description: Controle quién puede usar el Datadog MCP Server, si los agentes pueden
  escribir y qué acciones puede realizar cada cliente de IA.
further_reading:
- link: /mcp_server/
  tag: Documentación
  text: Datadog MCP Server
- link: /mcp_server/setup/
  tag: Documentación
  text: Configure el Datadog MCP Server
- link: /account_management/rbac/permissions/
  tag: Documentación
  text: Permisos de roles de Datadog
- link: /account_management/org_settings/mobile_third_party_access/
  tag: Documentación
  text: Acceso móvil y de terceros
title: Access Control para MCP
---
El [Datadog MCP Server][1] permite que los agentes de IA y los clientes de IA, como Claude Code, Cursor y ChatGPT, lean y actúen sobre los datos de Datadog en nombre de un usuario que haya iniciado sesión. Puede controlar qué usuarios pueden acceder al servidor MCP, si pueden escribir a través de él y qué acciones puede realizar cada cliente de IA, incluso cuando el usuario puede realizar esas acciones en otras partes de Datadog.

Datadog evalúa el acceso a MCP en capas. Una solicitud a través del servidor MCP solo tiene éxito si todas las capas la permiten:

| Capa | Control | Contexto | Predeterminado |
|-------|---------|-------|---------|
| 1 | [{{< ui >}}MCP Access{{< /ui >}} configuración de la organización](#enable-or-disable-the-datadog-mcp-server) | Toda la organización | Activado |
| 2 | [{{< ui >}}MCP Write Access{{< /ui >}} configuración de la organización](#enable-or-disable-mcp-write-access) | Toda la organización | Desactivado |
| 3 | [Lista de direcciones IP permitidas](#restrict-network-access) | Toda la organización | Desactivado |
| 4 | [{{< ui >}}MCP Read{{< /ui >}} y {{< ui >}}MCP Write{{< /ui >}} permisos de rol](#control-mcp-access-for-specific-users) | Por rol | - Rol Datadog Read Only: lectura de MCP<br>- Roles Datadog Standard y Datadog Admin: lectura y escritura de MCP |
| 5 | [Contextos de la aplicación OAuth](#restrict-actions-for-a-specific-ai-client), o [contextos del token de acceso](#limit-connections-that-dont-use-oauth) para conexiones que no usan OAuth | Por cliente de IA (OAuth) o por token | - OAuth: todos los contextos solicitados están permitidos<br>- Tokens de acceso: contextos seleccionados cuando se crea el token |
| 6 | [Controles de acceso estándar de Datadog](#standard-access-controls-apply-to-mcp) | Por usuario, recurso y conjunto de datos | Igual que en la interfaz de usuario y la API de Datadog |

El servidor MCP nunca otorga a un usuario más acceso del que ya tiene en Datadog. Cada capa solo puede restringir aún más el acceso.

## Habilitar o deshabilitar el Datadog MCP Server {#enable-or-disable-the-datadog-mcp-server}

La {{< ui >}}MCP Access{{< /ui >}} configuración de la organización controla si cualquier persona de su organización puede usar el Datadog MCP Server. Está habilitado de forma predeterminada.

Cuando {{< ui >}}MCP Access{{< /ui >}} está deshabilitado, ningún usuario puede acceder a ninguna funcionalidad de MCP, independientemente de sus permisos de rol.

Para cambiar esta configuración, debe ser administrador de la organización.

1. Navegue a [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}MCP{{< /ui >}}][2].
2. Active o desactive {{< ui >}}MCP Access{{< /ui >}}.

## Habilitar o deshabilitar el acceso de escritura a MCP {#enable-or-disable-mcp-write-access}

La configuración de la organización {{< ui >}}MCP Write Access{{< /ui >}} controla si los agentes pueden crear, modificar o eliminar recursos a través del servidor MCP. Está deshabilitada de forma predeterminada.

Cuando {{< ui >}}MCP Write Access{{< /ui >}} está deshabilitado, el servidor MCP oculta las herramientas de escritura a todos los usuarios, independientemente de los permisos de su rol. Las herramientas de lectura permanecen disponibles para los usuarios con el permiso {{< ui >}}MCP Read{{< /ui >}}.

Para cambiar esta configuración, debe ser administrador de la organización.

1. Navegue a [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}MCP{{< /ui >}}][2].
2. Active o desactive {{< ui >}}MCP Write Access{{< /ui >}}.

<div class="alert alert-info">Habilitar {{< ui >}}MCP Write Access{{< /ui >}} no permite que todos los usuarios escriban. Cada usuario también necesita el permiso {{< ui >}}MCP Write{{< /ui >}} y el permiso de escritura estándar para el recurso, como {{< ui >}}Monitors Write{{< /ui >}}.</div>

## Restringir el acceso a la red {#restrict-network-access}

Para controlar qué redes pueden conectarse al Datadog MCP Server, habilite la [lista de direcciones IP permitidas][14]. Cuando la lista de direcciones IP permitidas está habilitada, los usuarios no pueden conectarse al servidor MCP desde direcciones IP que no figuren en la lista, incluso si tienen los permisos necesarios.

## Controlar el acceso a MCP para usuarios específicos {#control-mcp-access-for-specific-users}

Utilice los permisos de rol para otorgar a usuarios específicos un acceso a MCP diferente al del resto de su organización. Para desactivar el acceso a MCP o el acceso de escritura a MCP para todos los usuarios, utilice las [configuraciones de la organización](#enable-or-disable-the-datadog-mcp-server) en su lugar.

Dos permisos de rol controlan el acceso a MCP:

| Permiso | Nombre interno | Otorga |
|------------|---------------|--------|
| {{< ui >}}MCP Read{{< /ui >}} | `mcp_read` | Usar herramientas MCP que leen datos. |
| {{< ui >}}MCP Write{{< /ui >}} | `mcp_write` | Usar herramientas MCP que crean o modifican recursos. Requiere que {{< ui >}}MCP Write Access{{< /ui >}} esté habilitado para la organización. |

De forma predeterminada, el rol Datadog Read Only tiene {{< ui >}}MCP Read{{< /ui >}}, y los roles Datadog Standard y Datadog Admin tienen tanto {{< ui >}}MCP Read{{< /ui >}} como {{< ui >}}MCP Write{{< /ui >}}.

Para otorgar a usuarios específicos acceso MCP que difiera de los roles administrados, asígneles un [rol personalizado][3]. Por ejemplo, para permitir que un grupo de usuarios escriba en Datadog pero solo lea a través del servidor MCP, cree un rol personalizado que incluya {{< ui >}}MCP Read{{< /ui >}} pero no {{< ui >}}MCP Write{{< /ui >}}, y asígnelo a esos usuarios.

1. Navegue a [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Roles{{< /ui >}}][4].
2. Seleccione un rol personalizado o haga clic en {{< ui >}}New Role{{< /ui >}} para crear uno.
3. Haga clic en {{< ui >}}Edit Role{{< /ui >}}.
4. En {{< ui >}}MCP{{< /ui >}}, seleccione o desmarque {{< ui >}}MCP Read{{< /ui >}} y {{< ui >}}MCP Write{{< /ui >}}.
5. Haga clic en {{< ui >}}Save{{< /ui >}}.

## Restringir las acciones para un cliente de IA específico {#restrict-actions-for-a-specific-ai-client}

Cada cliente de IA que se conecta al servidor MCP a través de OAuth, como Claude Code, se registra como una aplicación OAuth en su organización. Cada aplicación solicita un conjunto de contextos, que corresponden a los permisos de Datadog.

Utilice [Application Scope Management][5] para eliminar contextos de la aplicación OAuth de un cliente de IA. Un contexto eliminado bloquea esa acción a través del cliente de IA, incluso si el usuario tiene permiso para realizarla en otra parte de Datadog. Por ejemplo, un usuario con {{< ui >}}Dashboards Write{{< /ui >}} aún puede editar paneles en la interfaz de usuario de Datadog, pero no puede editarlos a través de Claude Code si usted elimina el contexto `dashboards_write` de la aplicación OAuth de Claude Code.

Los cambios de contexto se aplican a todos los usuarios de su organización que utilicen ese cliente de IA.

### Requisitos previos {#prerequisites}

Necesita el rol Datadog Admin o un rol con los permisos {{< ui >}}Org Authorized Apps Read{{< /ui >}} (`org_authorized_apps_read`) y {{< ui >}}Org Authorized Apps Write{{< /ui >}} (`org_authorized_apps_write`).

### Administrar contextos {#manage-scopes}

1. Navegue a [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Mobile and Third-Party Access{{< /ui >}}][6].
2. Haga clic en la aplicación OAuth para el cliente de IA que desea restringir.
3. Haga clic en la pestaña {{< ui >}}Scopes{{< /ui >}}.
4. Desmarque la casilla {{< ui >}}Allowed{{< /ui >}} para cada contexto que desee bloquear.
5. Desmarque {{< ui >}}Automatically allow new scopes{{< /ui >}} para que los contextos que el cliente de IA solicite en el futuro se bloqueen hasta que un administrador los permita.
6. Haga clic en {{< ui >}}Save{{< /ui >}}.

**Nota**: Eliminar un contexto revoca las autorizaciones existentes que incluyen ese contexto. Los usuarios afectados deben volver a autorizar al cliente de IA para recuperar el acceso con los contextos permitidos restantes. Agregar un contexto no lo añade a las autorizaciones existentes; los usuarios deben volver a autorizar para recibirlo.

### Ejemplo: permitir que los agentes escriban solo en Notebooks {#example-allow-agents-to-write-only-to-notebooks}

Para permitir que los agentes lean datos en todo Datadog pero solo escriban en Notebooks:

1. Habilite {{< ui >}}MCP Write Access{{< /ui >}} para su organización.
2. Confirme que los usuarios tengan los permisos {{< ui >}}MCP Read{{< /ui >}} y {{< ui >}}MCP Write{{< /ui >}}.
3. En la aplicación OAuth del cliente de IA, mantenga permitidos todos los contextos de lectura y `notebooks_write`, y desmarque la casilla {{< ui >}}Allowed{{< /ui >}} para cualquier otro contexto de escritura.
4. Desmarque {{< ui >}}Automatically allow new scopes{{< /ui >}}, luego haga clic en {{< ui >}}Save{{< /ui >}}.

Los usuarios aún pueden realizar otras acciones de escritura en la interfaz de usuario de Datadog, sujetos a los permisos de su rol.

### Limite las conexiones que no usan OAuth {#limit-connections-that-dont-use-oauth}

Los contextos de la aplicación restringen las conexiones MCP que se autentican a través de OAuth. Un usuario que configura un cliente de IA con un token de acceso personal o de servicio, o con una clave de API y una clave de aplicación, omite los contextos de la aplicación OAuth. En cambio, esa conexión tiene el acceso que le otorga el token o la clave.

Cuando un cliente de IA no puede usar OAuth, como en un servidor o en un entorno de CI, conéctelo con un token de acceso:

- Use un [Token de Acceso Personal (PAT)][7] para un usuario individual. Cada PAT requiere contextos y una fecha de caducidad, por lo que el token solo tiene los permisos que el agente necesita y deja de funcionar cuando caduca.
- Use un [Token de Acceso de Servicio (SAT)][17] para una [cuenta de servicio][8] que solo tenga los permisos necesarios. Seleccione solo los contextos que el agente necesita. Los SAT se pueden crear sin caducidad, así que establezca una fecha de caducidad a menos que el flujo de trabajo requiera un token de larga duración.

<div class="alert alert-warning">Datadog no recomienda claves de API y de aplicación para conexiones MCP. Las claves de aplicación no están limitadas por contextos de forma predeterminada y nunca caducan. Si un cliente de IA utiliza una clave de API y una clave de aplicación, reemplácelas con un PAT o un SAT.</div>

Para limitar quién puede crear estas credenciales, restrinja los {{< ui >}}User App Keys{{< /ui >}} y {{< ui >}}Org App Keys Write{{< /ui >}} [permisos][16]. Estos permisos controlan los PAT, así como las claves de aplicación. La creación de SAT también requiere {{< ui >}}Service Account Write{{< /ui >}}.

## Mantenga las credenciales fuera de las conversaciones con agentes de IA {#keep-credentials-out-of-ai-agent-conversations}

Nunca comparta un token, una clave de API o una clave de aplicación con un agente de IA. Esto incluye pegar una credencial en un prompt o pedirle a un agente que la escriba en un archivo de configuración. Todo lo que envíe a un agente se convierte en parte de su contexto. El agente puede repetirlo en la salida, escribirlo en archivos o registros, o enviarlo a su proveedor de modelos.

En su lugar:

- **Use OAuth** donde su cliente de IA lo admita. El cliente obtiene y almacena las credenciales por usted, por lo que nunca maneja un secreto.
- **Ingrese los tokens en la configuración de su cliente MCP usted mismo**, no a través del agente. Si su cliente puede leer valores de encabezado desde variables de entorno, almacene el token en una variable de entorno o en un administrador de secretos y haga referencia a él desde la configuración.
- **En CI y otros entornos automatizados**, almacene el token en el almacén de secretos de la plataforma e inyéctelo en tiempo de ejecución.

Si una credencial se expone a un agente, revóquela y cree una nueva. Consulte [Qué hacer si una clave de API o de aplicación fue expuesta][18].

## Los controles de acceso estándar se aplican a MCP {#standard-access-controls-apply-to-mcp}

Además de los controles específicos de MCP en esta página, el servidor MCP sigue los mismos controles de acceso que el usuario tiene en cualquier otra parte de Datadog. El servidor MCP llama a las API de Datadog con las credenciales del autor de la llamada: las del usuario que inició sesión o las de la cuenta de servicio cuando la conexión utiliza un SAT. Como resultado:

- **Permisos de roles**: Un usuario necesita el permiso estándar para el recurso subyacente además de {{< ui >}}MCP Read{{< /ui >}} o {{< ui >}}MCP Write{{< /ui >}}. Por ejemplo, crear un monitor a través del servidor MCP requiere {{< ui >}}Monitors Write{{< /ui >}}. Consulte [Role Based Access Control][9].
- **Conjuntos de datos restringidos**: [Data Access Control][10] y [log restriction queries][11] limitan qué registros, spans y otra telemetría devuelve el servidor MCP a un usuario.
- **Activos restringidos**: [Granular access controls][12] en paneles, monitores, Notebooks y otros recursos se aplican a las solicitudes de MCP. Un usuario no puede ver ni editar un recurso a través del servidor MCP si no puede verlo ni editarlo en la interfaz de usuario de Datadog.

## Audite la actividad de MCP {#audit-mcp-activity}

Cada llamada a una herramienta del servidor MCP se registra en [Audit Trail][13] con el nombre de la herramienta, los argumentos, la identidad del usuario y el cliente. Consulte [Rastree las llamadas a herramientas en Audit Trail][15].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/mcp_server/
[2]: https://app.datadoghq.com/organization-settings/mcp
[3]: /es/account_management/rbac/?tab=datadogapplication#custom-roles
[4]: https://app.datadoghq.com/organization-settings/roles
[5]: /es/account_management/org_settings/mobile_third_party_access/#application-scope-management
[6]: https://app.datadoghq.com/organization-settings/oauth-applications
[7]: /es/account_management/personal-access-tokens/
[8]: /es/account_management/org_settings/service_accounts/
[9]: /es/account_management/rbac/
[10]: /es/account_management/rbac/data_access/
[11]: /es/logs/guide/logs-rbac-permissions/?tab=ui#create-a-restriction-query
[12]: /es/account_management/rbac/granular_access/
[13]: /es/account_management/audit_trail/
[14]: /es/account_management/org_settings/ip_allowlist/
[15]: /es/mcp_server/#track-tool-calls-in-audit-trail
[16]: /es/account_management/rbac/permissions/#api-and-application-keys
[17]: /es/account_management/service-access-tokens/
[18]: /es/account_management/api-app-keys/#what-to-do-if-an-api-or-application-key-was-exposed