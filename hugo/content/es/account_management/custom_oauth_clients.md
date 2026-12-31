---
algolia:
  tags:
  - custom oauth clients
  - oauth
  - oauth2
  - authorization code
  - pkce
  - mcp
  - delegated auth
description: Cree clientes OAuth privados en su organización de Datadog para que sus
  propias aplicaciones y agentes de IA puedan llamar a la Datadog API y al servidor
  MCP con tokens de corta duración limitados a determinados contextos en nombre de
  cada usuario.
further_reading:
- link: /extend/authorization/oauth2_endpoints/
  tag: Documentación
  text: Referencia de puntos de conexión de autorización OAuth2
- link: /extend/authorization/oauth2_in_datadog/
  tag: Documentación
  text: OAuth2 en Datadog
- link: /account_management/personal-access-tokens/
  tag: Documentación
  text: Tokens de acceso personal
- link: /account_management/service-access-tokens/
  tag: Documentación
  text: Tokens de acceso de servicio
- link: /account_management/org_settings/mobile_third_party_access/
  tag: Documentación
  text: Acceso móvil y de terceros
- link: /account_management/audit_trail/
  tag: Documentación
  text: Audit Trail
title: Custom OAuth Clients
---
{{< callout url="https://www.datadoghq.com/product-preview/custom-oauth-clients/" btn_hidden="false" header="¡Únase a la vista previa!">}}
Custom OAuth Clients está en versión preliminar para organizaciones seleccionadas. Para solicitar acceso, complete el formulario de registro.
{{< /callout >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Custom OAuth Clients no está disponible para el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Descripción general {#overview}

Custom OAuth Clients le permite crear clientes OAuth 2.0 privados en su organización de Datadog. Úselos para conectar sus propias aplicaciones, herramientas internas y agentes de IA a la Datadog API y al [servidor Datadog MCP][1].

Los clientes personalizados son diferentes de las aplicaciones en Datadog Marketplace. Un cliente personalizado pertenece a la organización que lo creó. No se comparte con otras organizaciones y solo los usuarios de esa organización pueden autorizarlo. Los socios que crean aplicaciones para otros clientes de Datadog deben seguir utilizando el [Datadog Marketplace][6].

Cada usuario inicia sesión con su propia cuenta de Datadog y aprueba el acceso que solicita el cliente. El cliente obtiene un token de acceso de corta duración vinculado a ese usuario. En comparación con las claves de API y de aplicación:

- Cada llamada a la API se atribuye al usuario que la autorizó.
- Los tokens tienen un alcance limitado a los permisos que solicita el cliente y que posee el usuario.
- Los tokens de acceso son de corta duración y el cliente los renueva con un token de actualización.
- Los administradores pueden ver y deshabilitar cada cliente personalizado en un solo lugar.

### Flujo admitido {#supported-flow}

Custom OAuth Clients en versión preliminar admite:

- La [concesión de código de autorización][2], con PKCE usando el método `S256`. PKCE es obligatorio.
- Tokens de actualización.
- Solo clientes confidenciales. Cada cliente tiene un secreto de cliente, por lo que debe ejecutarse en un backend que pueda mantener el secreto seguro.
- URI de redireccionamiento HTTPS exactas. Una URI de redireccionamiento HTTPS `localhost` funciona con un puerto exacto, como `https://localhost:8443/callback`.

Lo siguiente no es compatible en la versión preliminar:

- Clientes públicos sin un secreto de cliente.
- URI de redireccionamiento HTTP, incluyendo `http://localhost`.
- Administración de clientes a través de la API pública o Terraform. Use Organization Settings.

## Requisitos previos {#prerequisites}

- Su organización está inscrita en la versión preliminar.
- Su organización tiene un plan Pro o Enterprise.
- Usted tiene el permiso **Custom OAuth Clients Manage** (`org_custom_oauth_clients_manage`). Consulte [Permisos](#permissions).

### Límites {#limits}

| Plan       | Clientes personalizados activos por organización |
|------------|----------------------------------------|
| Pro        | 3                                      |
| Enterprise | 10                                     |

Las organizaciones en otros planes no pueden crear clientes personalizados. Los clientes deshabilitados no cuentan para el límite.

## Crear un cliente {#create-a-client}

1. En Datadog, vaya a **Organization Settings** > **OAuth Clients** y abra la pestaña **Custom Clients**.
2. Haga clic en **New Client**.
3. Ingrese un **Name** y una **Description**. Los usuarios ven el nombre en la página de consentimiento.
4. Agregue hasta 10 **Redirect URIs**. Cada una debe ser una URI HTTPS absoluta sin un fragmento (`#`). Datadog compara las URI de redireccionamiento exactamente, incluido el puerto, la ruta y cualquier cadena de consulta.
5. Seleccione los **Scopes** que el cliente puede solicitar. Elija solo lo que su aplicación necesite. La lista incluye los contextos de API y el contexto del servidor MCP que admiten los clientes personalizados.
6. Haga clic en **Create**.
7. Copie el **Client ID** y el **Client Secret**, y guarde el secreto en un lugar seguro.

<div class="alert alert-warning">El secreto de cliente solo se muestra una vez. Si lo pierde, cree otro cliente, mueva su aplicación a él y luego deshabilite el anterior.</div>

Los URI de redireccionamiento y el secreto de cliente no se pueden cambiar después de crear el cliente. Para cambiarlos, cree otro cliente y deshabilite el anterior.

## Conecte su aplicación {#connect-your-app}

Su aplicación utiliza el ID y el secreto de cliente para ejecutar el flujo estándar de código de autorización con PKCE.

1. Envíe al usuario al punto de conexión de autorización con su ID de cliente, una URI de redireccionamiento exacta, los contextos que necesita, un valor `state` y un `code_challenge` de PKCE con `code_challenge_method=S256`. Codifique cada valor para su uso en una URL. Por ejemplo:

   ```text
   https://{{< region-param key="dd_full_site" >}}/oauth2/v1/authorize?response_type=code&client_id=<CLIENT_ID>&redirect_uri=https%3A%2F%2Fapp.example.com%2Foauth%2Fcallback&scope=dashboards_read%20monitors_read&state=<STATE>&code_challenge=<CODE_CHALLENGE>&code_challenge_method=S256
   ```

   Request only scopes the client has. If you leave out `scope`, or request only `mcp_all`, the consent page asks for all of the client's scopes. A scope the client doesn't have ends the flow with an `invalid_scope` error.

2. The user signs in to Datadog and reviews the consent page. It shows the client name and every scope the client requests.
3. After the user approves, Datadog redirects to your redirect URI with an authorization `code` and your `state` value. Check that `state` matches the value you sent before you continue.
4. Exchange the code for an access token and a refresh token at the token endpoint. Custom clients must use `/api/v2/oauth2/token`. Authenticate with your client ID and secret, and send the PKCE `code_verifier`. Use `--data-urlencode` so that values such as a redirect URI with a query string reach Datadog unchanged:

   ```shell
   curl -X POST "https://api.{{< region-param key="dd_site" >}}/api/v2/oauth2/token" \
     -u "<CLIENT_ID>:<CLIENT_SECRET>" \
     -H "Content-Type: application/x-www-form-urlencoded" \
     --data-urlencode "grant_type=authorization_code" \
     --data-urlencode "code=<AUTHORIZATION_CODE>" \
     --data-urlencode "redirect_uri=<REDIRECT_URI>" \
     --data-urlencode "code_verifier=<CODE_VERIFIER>"
   ```

   The example uses HTTP Basic authentication (`client_secret_basic`). You can instead send `client_id` and `client_secret` in the request body (`client_secret_post`). If a request includes both, Datadog uses the HTTP Basic credentials.

5. Call the Datadog API or the MCP server with the access token in the `Authorization: Bearer <ACCESS_TOKEN>` header.
6. When the access token expires, exchange the refresh token for a new access token:

   ```shell
   curl -X POST "https://api.{{< region-param key="dd_site" >}}/api/v2/oauth2/token" \
     -u "<CLIENT_ID>:<CLIENT_SECRET>" \
     -H "Content-Type: application/x-www-form-urlencoded" \
     --data-urlencode "grant_type=refresh_token" \
     --data-urlencode "refresh_token=<REFRESH_TOKEN>"
   ```

   Access tokens last 1 hour. Refresh tokens last 90 days. After a refresh token expires, the user must authorize the client again.

For the full list of request parameters and responses, see [OAuth2 authorization endpoints][4].

### Handle token errors 

If the token endpoint rejects a request, check the `error` value:

- `invalid_grant` or `invalid_scope`: The user's authorization has ended, for example because an admin removed one of its scopes or the refresh token expired. Send the user through authorization again instead of retrying the request.
- `invalid_client`: The client ID or secret is wrong, or the client is disabled. Retrying doesn't help.

## Manage clients 

The **Custom Clients** tab lists your organization's custom clients. For each client, it shows the status, client ID, number of scopes, creator, creation date, and the last time a user authorized it. Use the **Status** filter to show active or disabled clients.

{{< img src="account_management/custom_oauth_clients/custom-clients-list.png" alt="La pestaña Custom Clients en Organization Settings, que muestra un cliente personalizado activo con su ID de cliente, contextos, creador, fecha de creación y última autorización." style="width:100%;" >}}

Haga clic en un cliente para abrir sus detalles. Desde allí puede:

- **Change scopes**: Agregue o elimine los contextos que el cliente puede solicitar. Un cliente debe mantener al menos un contexto. Eliminar un contexto revoca las autorizaciones de usuario que lo incluyen, por lo que esos usuarios deben autorizar al cliente nuevamente. Los usuarios también deben autorizar al cliente nuevamente para otorgar un contexto que usted agregue.
- **Deshabilitar el cliente**: Consulte la sección [Deshabilitar un cliente](#disable-a-client).

### Deshabilitar un cliente {#disable-a-client}

Deshabilitar un cliente es permanente. Después de deshabilitarlo:

- Los usuarios no pueden autorizarlo.
- No puede obtener nuevos tokens ni renovar los existentes. Los tokens de acceso que Datadog ya emitió dejan de funcionar cuando caducan, o antes.
- No se puede habilitar de nuevo.

El cliente deshabilitado permanece en la lista, por lo que conserva su historial. Para restaurar el acceso, cree otro cliente.

## Permisos {#permissions}

| Nombre para mostrar | Nombre del permiso | Descripción |
|--------------|-----------------|-------------|
| Custom OAuth Clients Manage | `org_custom_oauth_clients_manage` | Crear clientes personalizados, cambiar sus contextos y deshabilitarlos |
| Custom OAuth Clients Read | `org_custom_oauth_clients_read` | Ver clientes personalizados |

El Datadog Admin Role tiene ambos permisos de forma predeterminada. El Datadog Standard Role y el Datadog Read Only Role no tienen ninguno de los dos permisos. Puede agregarlos a un [rol personalizado][3].

## Audite sus clientes {#audit-your-clients}

Datadog registra un evento en [Audit Trail][5] cuando un administrador crea un cliente personalizado, cambia sus alcances o lo deshabilita. También registra un evento cuando un usuario autoriza a un cliente. Las llamadas a la API realizadas con el token de acceso de un cliente personalizado se atribuyen al usuario que autorizó al cliente.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/mcp_server/
[2]: https://datatracker.ietf.org/doc/html/rfc6749#section-4.1
[3]: /es/account_management/rbac/
[4]: /es/extend/authorization/oauth2_endpoints/
[5]: /es/account_management/audit_trail/
[6]: /es/extend/integrations/marketplace_offering/