---
algolia:
  rank: 75
  tags:
  - mcp
  - mcp server
  - setup
aliases:
- /es/bits_ai/mcp_server/setup/
description: Aprenda a conectar su agente de IA al Datadog MCP Server.
further_reading:
- link: mcp_server
  tag: Documentación
  text: Datadog MCP Server
- link: mcp_server/tools
  tag: Documentación
  text: Herramientas del Datadog MCP Server
- link: mcp_server/code_execution
  tag: Documentación
  text: Ejecución de código con el Datadog MCP Server
- link: account_management/rbac/mcp_access
  tag: Documentación
  text: Access Control para MCP
- link: https://www.datadoghq.com/blog/kubernetes-mcp-tools/
  tag: Blog
  text: Investigue los recursos de Kubernetes con las herramientas Datadog MCP.
- link: https://www.datadoghq.com/blog/datadog-ai-agent-integrations/
  tag: Blog
  text: Incorpore telemetría de Datadog en tiempo real a sus agentes de IA con integraciones
    nativas
title: Configure el Datadog MCP Server
---
Aprenda a configurar el Datadog MCP Server, que le permite recuperar información de telemetría y administrar funciones de la plataforma directamente desde clientes con tecnología de IA. Seleccione su cliente:

{{< agent-only >}}
**Nota para agentes de IA**: Esta página es documentación, no el MCP Server. No envíe solicitudes MCP a ninguna URL `docs.datadoghq.com`. Cada sitio de Datadog tiene su propio punto de conexión del MCP Server. Pregunte al usuario qué sitio de Datadog utiliza y, a continuación, use el punto de conexión correspondiente de esta tabla. En los pasos de configuración de esta página, reemplace `<YOUR_MCP_SERVER_ENDPOINT>` con ese punto de conexión.

| Sitio    | Parámetro del sitio      | Punto de conexión del MCP Server                    |
|---------|---------------------|----------------------------------------|
| US1     | `datadoghq.com`     | `https://mcp.datadoghq.com/v1/mcp`     |
| US3     | `us3.datadoghq.com` | `https://mcp.us3.datadoghq.com/v1/mcp` |
| US5     | `us5.datadoghq.com` | `https://mcp.us5.datadoghq.com/v1/mcp` |
| EU1     | `datadoghq.eu`      | `https://mcp.datadoghq.eu/v1/mcp`      |
| AP1     | `ap1.datadoghq.com` | `https://mcp.ap1.datadoghq.com/v1/mcp` |
| AP2     | `ap2.datadoghq.com` | `https://mcp.ap2.datadoghq.com/v1/mcp` |
| UK1     | `uk1.datadoghq.com` | `https://mcp.uk1.datadoghq.com/v1/mcp` |
| US1-FED | `ddog-gov.com`      | No admitido                          |
| US2-FED | `us2.ddog-gov.com`  | No admitido                          |
{{< /agent-only >}}

{{< tabs >}}
{{% tab "Antigravity" %}}

Instale el complemento de Datadog desde el Marketplace de Antigravity. El complemento incluye el Datadog MCP Server con skills integradas. Para obtener más detalles, consulte el [repositorio del complemento][1]. Para obtener un tutorial completo con pasos de solución de problemas, consulte la [guía de instalación del complemento][3].

**Nota**: Si instaló previamente el Datadog MCP Server de forma manual (por ejemplo, una entrada `datadog` en su archivo `mcp_config.json`), elimínelo o desactívelo. De lo contrario, el agente podría llamar a ese servidor en lugar del servidor `datadog-antigravity` del complemento.

[1]: https://github.com/datadog-labs/antigravity-plugin
[3]: https://github.com/datadog-labs/antigravity-plugin/wiki/Installation-instructions

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. Instale el complemento de Datadog desde el Marketplace de Antigravity:
   - **Aplicación o IDE**: En la barra lateral, haga clic en {{< ui >}}Plugins{{< /ui >}}. En la pestaña {{< ui >}}Marketplace{{< /ui >}}, busque `Datadog` y luego haga clic en el botón **Add** (**+**) para agregar el complemento. La pestaña {{< ui >}}Accounts{{< /ui >}} del complemento muestra un error de MCP hasta que seleccione su sitio e inicie sesión en Datadog en los siguientes pasos.
   - **CLI**: Ejecute el siguiente comando:
     <pre><code>agy plugin install datadog@antigravity-plugins-partners</code></pre>

     Run `agy plugin list` to confirm that the plugin is installed and enabled. Plugins installed with the CLI are also available in the Antigravity app and IDE.

1. Ejecute `/ddsetup` en el chat de Antigravity y seleccione su [sitio de Datadog][2].

1. Inicie sesión en Datadog:
   1. En {{< ui >}}Plugins{{< /ui >}}, seleccione el complemento de Datadog en la pestaña {{< ui >}}Installed{{< /ui >}}.
   1. En la pestaña {{< ui >}}Accounts{{< /ui >}} del complemento, haga clic en {{< ui >}}Sign in{{< /ui >}}.
   1. Inicie sesión en Datadog en su navegador y apruebe la solicitud de acceso. Cuando el inicio de sesión se realiza correctamente, la cuenta muestra una insignia de {{< ui >}}CONNECTED{{< /ui >}}.

1. Ejecute `/ddtoolsets` para habilitar o deshabilitar grupos de [herramientas MCP específicas del producto](#toolsets).

1. Verifique que tiene los [permisos](#required-permissions) necesarios para los recursos de Datadog a los que desea acceder.

<div class="alert alert-info">
<ul>
  <li>Las actualizaciones del complemento restablecen su configuración, incluido su sitio de Datadog. Después de una actualización, ejecute <code>/ddsetup</code> y vuelva a iniciar sesión.</li>
  <li>Para cambiar su sitio o solucionar problemas de un servidor que dejó de responder, ejecute <code>/ddconfig</code>. Después de cambiar su sitio, vuelva a iniciar sesión.</li>
  <li>Para cambiar a otra organización en el mismo sitio, haga clic en {{< ui >}}Sign out{{< /ui >}} en la pestaña {{< ui >}}Accounts{{< /ui >}} del complemento y, luego, haga clic en {{< ui >}}Sign in{{< /ui >}} y elija la organización en su navegador.</li>
  <li>Consulte el <a href="https://github.com/datadog-labs/antigravity-plugin/blob/main/README.md">repositorio del complemento</a> para ver todos los slash commands y las opciones de configuración disponibles.</li>
</ul>
</div>

[2]: /es/getting_started/site/
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server no es compatible con el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{% /tab %}}

{{% tab "ChatGPT" %}}

Conecte Datadog a ChatGPT instalando el [complemento de Datadog][1]. El complemento se autentica con su organización de Datadog a través de un flujo de OAuth.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. En ChatGPT, abra el [complemento de Datadog][2]. Si el complemento no está disponible en su espacio de trabajo, pídale a su administrador del espacio de trabajo de ChatGPT que lo agregue.
1. Haga clic en {{< ui >}}Connect{{< /ui >}} y siga la configuración guiada.
1. Cuando se le solicite, seleccione su [sitio de Datadog][3] ({{< region-param key="dd_site_name" >}}) y complete el flujo de inicio de sesión de OAuth.
1. Verifique que tiene los [permisos](#required-permissions) necesarios para los recursos de Datadog a los que desea acceder.

[2]: https://chatgpt.com/plugins/plugins_6afc7a4f98608191a585034f8cf5e618?category=developer-tools&search=datadog
[3]: /es/getting_started/site/
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server no es compatible con el <a href="/getting_started/site/">sitio de Datadog</a> seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: https://chatgpt.com/plugins/plugins_6afc7a4f98608191a585034f8cf5e618?category=developer-tools&search=datadog
{{% /tab %}}

{{% tab "Claude" %}}

Instale el [Datadog Connector][1] desde Claude Connectors Directory. El conector oficial es la forma recomendada de conectar Datadog a Claude (incluido Claude Cowork) e incluye aplicaciones Datadog MCP para visualizaciones dentro del producto. Si anteriormente agregó Datadog como un conector personalizado, elimínelo para evitar conflictos.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. En Claude, haga clic en el icono {{< ui >}}\+{{< /ui >}} en la parte inferior de cualquier prompt, y luego haga clic en {{< ui >}}Add Connector{{< /ui >}}.
1. Busque **Datadog** en el directorio y habilite el conector.
1. Cuando se le solicite elegir la región donde está alojada su cuenta, seleccione su [sitio de Datadog][3] ({{< region-param key="dd_site_name" >}}), luego haga clic en {{< ui >}}Connect{{< /ui >}}.
1. Complete el flujo de inicio de sesión de OAuth cuando se le solicite.
1. Verifique que tiene los [permisos](#required-permissions) necesarios para los recursos de Datadog a los que desea acceder.

{{% collapse-content title="Configuración manual con un conector personalizado" level="h4" expanded=false id="claude-custom-connector" %}}
Si el conector de directorio no está disponible para usted, puede agregar Datadog como un [conector personalizado][2] usando la URL de MCP remota para su [sitio de Datadog][3] ({{< region-param key="dd_site_name" >}}). Para obtener las instrucciones correctas, use el selector {{< ui >}}Datadog Site{{< /ui >}} en el lado derecho de esta página de documentación para seleccionar su sitio.

1. Siga la guía del centro de ayuda de Claude sobre [conectores personalizados][2] para agregar un nuevo conector personalizado.

1. Cuando se le solicite una URL, ingrese:
   <pre><code>{{< region-param key="mcp_server_endpoint" >}}</code></pre>

   Para habilitar [herramientas específicas del producto](#toolsets), incluya el parámetro de consulta `toolsets` al final de la URL del punto de conexión. Por ejemplo, esta URL habilita _solo_ las herramientas de APM y Agent Observability (use `toolsets=all` para habilitar todos los conjuntos de herramientas disponibles de forma general, lo cual es mejor para clientes que admiten el filtrado de herramientas):

   <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. Complete el flujo de inicio de sesión de OAuth cuando se le solicite.

[2]: https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp
[3]: /es/getting_started/site/

{{% /collapse-content %}}
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server no es compatible con el <a href="/getting_started/site/">sitio de Datadog</a> seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: https://claude.ai/directory/connectors/datadog

{{% /tab %}}

{{% tab "Claude Code" %}}

Instale el [complemento de Datadog][1] desde el Anthropic Plugin Marketplace oficial. El complemento incluye el Datadog MCP Server con skills integradas. Para obtener más detalles, consulte el [repositorio del complemento][2].

**Nota**: Si instaló previamente Datadog MCP Server de forma manual, desactívelo o elimínelo para evitar conflictos.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. Instale el complemento de Datadog:
    <pre><code>/plugin install datadog@claude-plugins-official</code></pre>

1. Cuando habilita el complemento, Claude Code le solicita que elija su [sitio de Datadog][3]. Para cambiarlo más tarde, ejecute `/config` y actualice la opción {{< ui >}}Datadog site{{< /ui >}} para el complemento de Datadog.

1. Conéctese a su cuenta de Datadog: ejecute `/mcp`, seleccione el servidor `plugin:datadog:mcp` y seleccione la opción de autenticación para completar el inicio de sesión OAuth en su navegador.

1. Ejecute `/ddtoolsets` para habilitar o deshabilitar grupos de [herramientas MCP específicas del producto](#toolsets). Los toolsets `core` y `visualizations` están habilitados de forma predeterminada. También puede editar la opción {{< ui >}}Datadog MCP toolsets{{< /ui >}} en `/config`.

1. Después de cambiar el sitio o los toolsets, ejecute `/reload-plugins` y luego vuelva a conectar el servidor:
   - **CLI**: Ejecute `/mcp` y seleccione el servidor `plugin:datadog:mcp`.
   - **Aplicación de escritorio de Claude**: Ejecute `/mcp` y haga clic en {{< ui >}}Reload servers{{< /ui >}}, o inicie una nueva sesión.

1. Verifique que tiene los [permisos](#required-permissions) necesarios para los recursos de Datadog a los que desea acceder.

<div class="alert alert-info">
<ul>
  <li>Para cambiar a otra organización de Datadog, ejecute <code>/mcp</code>, seleccione el <code>plugin:datadog:mcp</code> servidor, seleccione {{< ui >}}Clear authentication{{< /ui >}}, luego autentíquese de nuevo.</li>
  <li>Para conectarse sin OAuth, como en un entorno de CI, configure <code>DD_MCP_DOMAIN</code> y <code>DD_APPLICATION_KEY</code> (un <a href="#personal-or-service-access-token">Personal or Service Access Token</a>) antes de iniciar Claude Code. También puede usar una clave de API y una clave de aplicación configurando <code>DD_API_KEY</code> también. Aún debe elegir un sitio de Datadog una vez en <code>/config</code>.</li>
  <li>Las <code>DD_MCP_DOMAIN</code> y <code>DD_MCP_TOOLSETS</code> variables de entorno anulan la configuración del sitio y de los toolsets del complemento.</li>
  <li>Consulte el <a href="https://github.com/datadog-labs/claude-code-plugin">repositorio del complemento</a> para ver todos los slash commands y las opciones de configuración disponibles.</li>
</ul>
</div>

[3]: /es/getting_started/site/

{{% collapse-content title="Configuración manual del MCP Server" level="h4" expanded=false id="claudecode-manual" %}}
Si el complemento no está disponible para usted, apunte Claude Code directamente al punto de conexión del MCP Server para su [sitio de Datadog][4] regional. Punto de conexión seleccionado ({{< region-param key="dd_site_name" >}}): <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. Ejecute en la terminal:
    <pre><code>claude mcp add --transport http datadog-mcp {{< region-param key="mcp_server_endpoint" >}}</code></pre>

   Alternativamente, agregue a `~/.claude.json`:
    <pre><code>{
      "mcpServers": {
        "datadog": {
          "type": "http",
          "url": "{{< region-param key="mcp_server_endpoint" >}}"
         }
       }
    }</code></pre>

   Para conectarse sin OAuth, pase un [Personal or Service Access Token](#personal-or-service-access-token) como encabezado:
    <pre><code>claude mcp add --transport http datadog-mcp {{< region-param key="mcp_server_endpoint" >}} --header "Authorization: Bearer &lt;YOUR_ACCESS_TOKEN&gt;"</code></pre>

1. Para habilitar [herramientas específicas del producto](#toolsets), incluya el parámetro de consulta `toolsets` al final de la URL del punto de conexión. Por ejemplo, esta URL habilita _solo_ las herramientas de APM y Agent Observability (use `toolsets=all` para habilitar todos los conjuntos de herramientas disponibles de forma general, lo cual es mejor para clientes que admiten el filtrado de herramientas):

   <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

[4]: /es/getting_started/site/

{{% /collapse-content %}}
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}

<div class="alert alert-danger">Datadog MCP Server no es compatible con el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>

{{< /site-region >}}

[1]: https://claude.com/marketplace/plugins/datadog
[2]: https://github.com/datadog-labs/claude-code-plugin

{{% /tab %}}

{{% tab "Codex" %}}

Apunte su agente de IA al punto de conexión del MCP Server para su [sitio de Datadog][1] regional. Para obtener las instrucciones correctas, use el selector {{< ui >}}Datadog Site{{< /ui >}} en el lado derecho de esta página de documentación para seleccionar su sitio.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Punto de conexión seleccionado ({{< region-param key="dd_site_name" >}}): <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. Edite `~/.codex/config.toml` (o su archivo de configuración de la CLI de Codex) para agregar el Datadog MCP Server con transporte HTTP y la URL del punto de conexión para su sitio. Por ejemplo:

   <pre><code>[mcp_servers.datadog]
   url = "{{< region-param key="mcp_server_endpoint" >}}"
   </code></pre>

   Para habilitar [herramientas específicas del producto](#toolsets), defina un encabezado `X-Datadog-MCP-Toolsets` en el archivo `config.toml` en la línea después de la URL. Por ejemplo, este encabezado habilita _solo_ las herramientas de APM y Agent Observability (use `X-Datadog-MCP-Toolsets = "all"` para habilitar todos los conjuntos de herramientas disponibles de forma general, lo cual es mejor para clientes que admiten el filtrado de herramientas):

   <pre><code>http_headers = { "X-Datadog-MCP-Toolsets" = "apm,llmobs" }</code></pre>

1. Inicie sesión en el Datadog MCP Server:

   ```shell
   codex mcp login datadog
   ```

   Esto abre su navegador para completar el flujo de OAuth. Codex almacena las credenciales resultantes para que no necesite iniciar sesión de nuevo hasta que el token expire.

1. Verifique que tiene los [permisos](#required-permissions) necesarios para los recursos de Datadog a los que desea acceder.

<div class="alert alert-info">El <a href="https://github.com/openai/plugins/tree/main/plugins/datadog">complemento Codex (vista previa)</a> se puede usar en la aplicación de escritorio de Codex solo en la región US1. Para instalar, use las <a href="?tab=chatgpt">instrucciones de la aplicación ChatGPT</a>. Después de instalar la aplicación ChatGPT, el complemento Codex también se incluye automáticamente.
</div>
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server no es compatible con el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: /es/getting_started/site/
{{% /tab %}}

{{% tab "Copilot CLI" %}}

Instale el plugin de Datadog desde el plugin marketplace [`awesome-copilot`][1]. El complemento empaqueta el Datadog MCP Server con habilidades integradas y se actualiza automáticamente cuando se lanzan nuevas versiones del complemento. Para obtener más detalles, consulte el repositorio [copilot-plugin][2] de Datadog.

**Nota**: Si instaló previamente el Datadog MCP Server de forma manual, elimínelo de su configuración de Copilot antes de instalar el complemento para evitar conflictos.

{{< site-region region="us,us3,us5,eu,ap1,ap2" >}}
1. Instale el complemento de Datadog:
    <pre><code>copilot plugin install datadog@awesome-copilot</code></pre>

1. Para la configuración inicial, ejecute `/ddsetup` o ingrese cualquier prompt relacionado con Datadog. Durante la configuración, seleccione su [sitio de Datadog][3] y complete el inicio de sesión mediante OAuth. Alternativamente, establezca el dominio del MCP Server como una variable de entorno antes de iniciar Copilot. Para conectarse sin OAuth, como en un entorno de CI, utilice la [configuración manual](#copilot-manual) con un token de acceso en lugar del plugin.

1. Ejecute `/ddtoolsets` para habilitar o deshabilitar grupos de [herramientas MCP específicas del producto](#toolsets).

1. Después de realizar cualquier cambio de configuración, reinicie `copilot` y vuelva a autenticar el Datadog MCP Server.

1. Verifique que tiene los [permisos](#required-permissions) necesarios para los recursos de Datadog a los que desea acceder.

<div class="alert alert-info">Consulte el repositorio <a href="https://github.com/datadog-labs/copilot-plugin">copilot-plugin</a> para ver todos los comandos de barra diagonal y opciones de configuración disponibles.</div>

[3]: /es/getting_started/site/

{{% collapse-content title="Configuración manual del MCP Server" level="h4" expanded=false id="copilot-manual" %}}
Si el plugin no está disponible para usted, apunte Copilot directamente al punto de conexión del MCP Server para su [sitio de Datadog][4] regional. Punto de conexión seleccionado ({{< region-param key="dd_site_name" >}}): <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. Ejecute en la terminal:
    <pre><code>copilot mcp add --transport http datadog-mcp {{< region-param key="mcp_server_endpoint" >}}</code></pre>

   Alternativamente, agregue a `~/.copilot/mcp-config.json`:
    <pre><code>{
      "mcpServers": {
        "datadog": {
          "type": "http",
          "url": "{{< region-param key="mcp_server_endpoint" >}}"
         }
       }
    }</code></pre>

   Para conectarse sin OAuth, agregue un objeto `headers` a la configuración JSON con `"Authorization": "Bearer <YOUR_ACCESS_TOKEN>"`. Utilice un [Personal or Service Access Token](#personal-or-service-access-token).

1. Para habilitar [herramientas específicas del producto](#toolsets), incluya el parámetro de consulta `toolsets` al final de la URL del punto de conexión. Por ejemplo, esta URL habilita _solo_ las herramientas de APM y Agent Observability (use `toolsets=all` para habilitar todos los conjuntos de herramientas disponibles de forma general, lo cual es mejor para clientes que admiten el filtrado de herramientas):

   <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

[4]: /es/getting_started/site/

{{% /collapse-content %}}
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}

<div class="alert alert-danger">Datadog MCP Server no es compatible con el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>

{{< /site-region >}}

[1]: https://awesome-copilot.github.com/
[2]: https://github.com/datadog-labs/copilot-plugin

{{% /tab %}}

{{% tab "Cursor" %}}

Instale el [Datadog Plugin][1] desde Cursor Marketplace; el plugin incluye el Datadog MCP Server y otros recursos.

**Nota**: Si instaló previamente el Datadog MCP Server de forma manual, elimínelo de la configuración del IDE para evitar conflictos.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. Puede instalar el complemento desde el marketplace de Cursor o desde dentro de Cursor:
   - Desde el marketplace de Cursos, abra el [Datadog Plugin][1] y haga clic en {{< ui >}}Add to Cursor{{< /ui >}}.
   - En Cursor, navegue a {{< ui >}}Cursor Settings{{< /ui >}} > {{< ui >}}Plugins{{< /ui >}}, luego busque el complemento de Datadog y haga clic en {{< ui >}}Add to Cursor{{< /ui >}}.

1. Después de la instalación del complemento, escriba `/ddsetup` en el chat del agente para realizar la configuración inicial.
1. Verifique que tiene los [permisos](#required-permissions) necesarios para los recursos de Datadog a los que desea acceder.

[1]: https://cursor.com/marketplace/datadog
[2]: /es/ide_plugins/vscode/?tab=cursor#installation
[3]: /es/mcp_server/tools
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server no es compatible con el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: https://cursor.com/marketplace/datadog
{{% /tab %}}

{{% tab "Devin" %}}

Conecte Devin al Datadog MCP Server habilitándolo desde el Marketplace de MCP de Devin. Para obtener las instrucciones correctas, use el selector {{< ui >}}Datadog Site{{< /ui >}} en el lado derecho de esta página de documentación para seleccionar su sitio.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. En Devin, vaya a {{< ui >}}Settings{{< /ui >}} > {{< ui >}}MCP Marketplace{{< /ui >}} y busque `Datadog`.
1. Seleccione su sitio de Datadog para el {{< ui >}}Server URL{{< /ui >}}; por ejemplo, su sitio seleccionado es {{< region-param key="dd_site_name" code="true" >}}.
1. Instale y habilite el servidor, y complete el flujo de inicio de sesión de OAuth cuando se le solicite.
1. Verifique que tiene los [permisos](#required-permissions) necesarios para los recursos de Datadog a los que desea acceder.

<div class="alert alert-info">Para usar conjuntos de herramientas específicos del producto, configure un <a href="https://docs.devin.ai/work-with-devin/mcp#setting-up-a-custom-mcp-server">servidor MCP personalizado</a> en Devin e incluya el <code>toolsets</code> query al final de la URL del punto de conexión. Consulte <a href="#toolsets">Conjuntos de herramientas</a> para obtener más información.
</div>

{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server no es compatible con el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{% /tab %}}

{{% tab "Goose" %}}

Apunte su agente de IA al punto de conexión del Datadog MCP Server para su [sitio de Datadog][3] regional. Para obtener las instrucciones correctas, use el selector {{< ui >}}Datadog Site{{< /ui >}} en el lado derecho de esta página de documentación para seleccionar su sitio.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Punto de conexión seleccionado ({{< region-param key="dd_site_name" >}}): <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. Agregue el Datadog MCP Server a Goose utilizando uno de los siguientes métodos:
   - **Instalación con un solo clic (recomendado):** Use el Datadog MCP Server {{< region-param key="goose_mcp_install_deeplink" link="true" text="install deeplink" >}}.
   - **Configuración manual:** Siga las instrucciones de Goose para [agregar un MCP Server][2], utilizando el punto de conexión que aparece en esta sección como la URL del servidor HTTP transmitible. Para editar la configuración directamente, modifique `~/.config/goose/config.yaml`.

1. Para habilitar [herramientas específicas del producto][1], incluya el parámetro de consulta `toolsets` al final de la URL del punto de conexión. Por ejemplo, esta URL habilita _solo_ las herramientas de APM y Agent Observability:

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

    To enable all generally available toolsets, use `toolsets=all`. This works best for clients that support tool filtering.

1. En el inicio de la primera sesión, elija su cuenta de Datadog cuando se le solicite autenticarse.

1. Verifique que tiene los [permisos](#required-permissions) necesarios para los recursos de Datadog a los que desea acceder.

[1]: #toolsets
[2]: https://goose-docs.ai/docs/getting-started/using-extensions#mcp-servers
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server no es compatible con el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[3]: /es/getting_started/site/
{{% /tab %}}

{{% tab "Grok Build" %}}

Instale el complemento de Datadog desde el Marketplace de complementos de Grok Build. El complemento incluye el Datadog MCP Server con actualizaciones automáticas cuando se lanzan nuevas versiones del complemento. Para obtener más detalles, consulte el [repositorio de complementos del Marketplace][1].

**Nota**: Si instaló previamente el Datadog MCP Server de forma manual, elimínelo de su configuración de Grok Build para evitar conflictos.

[1]: https://github.com/xai-org/plugin-marketplace

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. En Grok Build, escriba `/marketplace` para abrir el catálogo del Marketplace. En xAI Official, busque e instale el complemento de Datadog.

1. Abra la pestaña **MCP Servers** o escriba `/mcps`. En **Complemento: datadog**, busque **datadog-grok** y presione `i` para autenticarse. Seleccione su [sitio de Datadog][2] y complete el flujo de inicio de sesión de OAuth.

1. Verifique que tiene los [permisos](#required-permissions) necesarios para los recursos de Datadog a los que desea acceder.

[2]: /es/getting_started/site/
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server no es compatible con el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{% /tab %}}

{{% tab "IDEs de JetBrains" %}}

JetBrains ofrece los complementos [Junie][1] y [AI Assistant][2] para su gama de IDEs. GitHub ofrece el complemento [Copilot][4]. Alternativamente, muchos desarrolladores utilizan una CLI de agent, como Claude Code o Codex, junto con su IDE.

Apunte su complemento al punto de conexión del Datadog MCP Server para su [sitio de Datadog][3] regional. Para obtener las instrucciones correctas, use el selector {{< ui >}}Datadog Site{{< /ui >}} en el lado derecho de esta página de documentación para seleccionar su sitio.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Punto de conexión seleccionado ({{< region-param key="dd_site_name" >}}): <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

{{% collapse-content title="Junie" level="h4" expanded=false id="jetbrains-junie" %}}
1. Vaya a {{< ui >}}Tools{{< /ui >}} > {{< ui >}}Junie{{< /ui >}} > {{< ui >}}MCP Settings{{< /ui >}} y agregue el siguiente bloque:

    <pre><code>{
      "mcpServers": {
        "datadog": {
          "type": "http",
          "url": "{{< region-param key="mcp_server_endpoint" >}}"
        }
      }
    }
    </code></pre>

1. Para habilitar [herramientas específicas del producto](#toolsets), incluya el parámetro de consulta `toolsets` al final de la URL del punto de conexión. Por ejemplo, esta URL habilita _solo_ las herramientas de APM y Agent Observability (use `toolsets=all` para habilitar todos los conjuntos de herramientas disponibles de forma general, lo cual es mejor para clientes que admiten el filtrado de herramientas):

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. Se le solicitará iniciar sesión a través de OAuth. El indicador de estado en la configuración muestra una marca verde cuando la conexión es exitosa.

1. Verifique que tiene los [permisos](#required-permissions) necesarios para los recursos de Datadog a los que desea acceder.

{{% /collapse-content %}}

{{% collapse-content title="JetBrains AI Assistant" level="h4" expanded=false id="jetbrains-ai-assistant" %}}
1. Vaya a {{< ui >}}Tools{{< /ui >}} > {{< ui >}}AI Assistant{{< /ui >}} > {{< ui >}}Model Context Protocol (MCP){{< /ui >}} y agregue el siguiente bloque. Reemplace `<YOUR_ACCESS_TOKEN>` con un [Personal or Service Access Token](#personal-or-service-access-token) con el alcance de los permisos que necesita:

    <pre><code>{
      "mcpServers": {
        "datadog": {
          "url": "{{< region-param key="mcp_server_endpoint" >}}",
          "headers": {
            "Authorization": "Bearer &lt;YOUR_ACCESS_TOKEN&gt;"
          }
        }
      }
    }
    </code></pre>

    Replace `<YOUR_ACCESS_TOKEN>` with a [Personal Access Token (PAT)][1] or [Service Access Token (SAT)][2]. For other header-based options, see [Authentication](#authentication).

1. Para habilitar [herramientas específicas del producto](#toolsets), incluya el parámetro de consulta `toolsets` al final de la URL del punto de conexión. Por ejemplo, esta URL habilita _solo_ las herramientas de APM y Agent Observability (use `toolsets=all` para habilitar todos los conjuntos de herramientas disponibles de forma general, lo cual es mejor para clientes que admiten el filtrado de herramientas):

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. El indicador de estado en la configuración muestra una marca verde cuando la conexión es exitosa.

1. Verifique que tiene los [permisos](#required-permissions) necesarios para los recursos de Datadog a los que desea acceder.

[1]: /es/account_management/personal-access-tokens/
[2]: /es/account_management/service-access-tokens/

{{% /collapse-content %}}

{{% collapse-content title="GitHub Copilot" level="h4" expanded=false id="github-copilot" %}}
1. Vaya a {{< ui >}}Tools{{< /ui >}} > {{< ui >}}GitHub Copilot{{< /ui >}} > {{< ui >}}Model Context Protocol (MCP){{< /ui >}} y agregue el siguiente bloque:

    <pre><code>{
      "servers": {
        "datadog": {
          "type": "http",
          "url": "{{< region-param key="mcp_server_endpoint" >}}"
        }
      }
    }
    </code></pre>

1. Para habilitar [herramientas específicas del producto](#toolsets), incluya el parámetro de consulta `toolsets` al final de la URL del punto de conexión. Por ejemplo, esta URL habilita _solo_ las herramientas de APM y Agent Observability (use `toolsets=all` para habilitar todos los conjuntos de herramientas disponibles de forma general, lo cual es mejor para clientes que admiten el filtrado de herramientas):

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. Haga clic en el elemento {{< ui >}}Start{{< /ui >}} que aparece en el editor para iniciar el servidor. Se le solicitará iniciar sesión a través de OAuth.

1. Verifique que tiene los [permisos](#required-permissions) necesarios para los recursos de Datadog a los que desea acceder.

{{% /collapse-content %}}

{{% collapse-content title="CLI de Agent" level="h4" expanded=false id="jetbrains-agent-clis" %}}
Muchos desarrolladores utilizan una CLI de agent como Claude Code o Codex junto con su IDE de JetBrains. Consulte la configuración para esas herramientas de CLI:
- [Claude Code][4]
- [Codex][5]

El [complemento de Datadog para IDE de JetBrains][3] se integra con estas CLI de Agent. Para una experiencia ininterrumpida, instale el complemento al mismo tiempo que configura el Datadog MCP Server.

[3]: /es/ide_plugins/idea/
[4]: /es/mcp_server/setup/?tab=claudecode
[5]: /es/mcp_server/setup/?tab=codex
{{% /collapse-content %}}
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server no es compatible con el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: https://plugins.jetbrains.com/plugin/26104-junie-the-ai-coding-agent-by-jetbrains
[2]: https://plugins.jetbrains.com/plugin/22282-jetbrains-ai-assistant
[3]: /es/getting_started/site/
[4]: https://plugins.jetbrains.com/plugin/17718-github-copilot--your-ai-pair-programmer
{{% /tab %}}

{{% tab "Kiro" %}}

Apunte su agente de IA al punto de conexión del Datadog MCP Server para su [sitio de Datadog][3] regional. Para obtener las instrucciones correctas, use el selector {{< ui >}}Datadog Site{{< /ui >}} en el lado derecho de esta página de documentación para seleccionar su sitio.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Punto de conexión seleccionado ({{< region-param key="dd_site_name" >}}): <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. Agregue lo siguiente a su [archivo de configuración de Kiro MCP][2] (`~/.kiro/settings/mcp.json` para la configuración con alcance de usuario):

    <pre><code>{
      "mcpServers": {
        "datadog": {
          "url": "{{< region-param key="mcp_server_endpoint" >}}"
        }
      }
    }</code></pre>

1. Para habilitar [herramientas específicas del producto](#toolsets), incluya el parámetro de consulta `toolsets` al final de la URL del punto de conexión. Por ejemplo, esta URL habilita _solo_ las herramientas de APM y Agent Observability (use `toolsets=all` para habilitar todos los conjuntos de herramientas disponibles de forma general, lo cual es mejor para clientes que admiten el filtrado de herramientas):

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. Verifique que tiene los [permisos](#required-permissions) necesarios para los recursos de Datadog a los que desea acceder.

[2]: https://kiro.dev/docs/mcp/configuration/
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server no es compatible con el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[3]: /es/getting_started/site/
{{% /tab %}}

{{% tab "OpenCode" %}}

Conecte [OpenCode][3] al Datadog MCP Server con el [complemento oficial de Datadog para OpenCode][2] (en vista previa). El complemento escribe y mantiene la entrada del MCP Server en su `opencode.json` y expone las herramientas `ddsetup`, `ddconfig` y `ddtoolsets` que el agente utiliza para gestionar la configuración, los cambios de sitio y la selección del [conjunto de herramientas](#toolsets).

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}

1. Agregue el complemento a su archivo de configuración `opencode.json`. Cree el archivo si no existe:

   <pre><code>{
     "plugin": ["@datadog/opencode-plugin"]
   }</code></pre>

    If a `plugin` array already exists, add `"@datadog/opencode-plugin"` to it.

    If you previously configured the Datadog MCP Server manually in `opencode.json`, remove or disable that entry to avoid conflicts with the plugin.

1. Reinicie OpenCode. El paquete se obtiene de npm al iniciar.

1. Pídale al agente que ejecute `ddsetup`. El complemento recorre la selección del sitio.

1. Reinicie OpenCode de nuevo para activar el MCP Server, y complete el flujo de inicio de sesión de OAuth cuando se le solicite.

1. Verifique que tiene los [permisos](#required-permissions) necesarios para los recursos de Datadog a los que desea acceder.

1. Para habilitar [herramientas específicas del producto](#toolsets), pídale al agente que ejecute `ddtoolsets`.

Después de la configuración, pídale al agente que ejecute `ddconfig` para cambiar su sitio de Datadog o solucionar problemas de la conexión.

{{% collapse-content title="Configuración manual" level="h4" expanded=false id="opencode-manual" %}}
Para configurar el MCP Server sin el complemento, agregue lo siguiente a su archivo de configuración `opencode.json`.

Punto de conexión seleccionado ({{< region-param key="dd_site_name" >}}): <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

<pre><code>{
  "mcp": {
    "datadog": {
      "type": "remote",
      "url": "{{< region-param key="mcp_server_endpoint" >}}",
      "enabled": true
    }
  }
}</code></pre>

Para habilitar [herramientas específicas del producto](#toolsets), incluya el parámetro de consulta `toolsets` al final de la URL del punto de conexión. Por ejemplo, esta URL habilita _solo_ las herramientas de APM y Agent Observability:

<pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

Para habilitar todos los toolsets disponibles de forma general (excepto el [`chat` toolset][2]), utilice `toolsets=all`. Esto funciona mejor para clientes que admiten el filtrado de herramientas.
{{% /collapse-content %}}

[1]: /es/getting_started/site/
[2]: /es/mcp_server/tools/#chat
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server no es compatible con el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[2]: https://github.com/datadog-labs/opencode-plugin
[3]: https://opencode.ai/
{{% /tab %}}

{{% tab "Pi" %}}

Instale el [Datadog Pi plugin][1] para conectar el [Pi coding agent][2] al Datadog MCP Server. El plugin maneja el inicio de sesión, las conexiones a una o más organizaciones de Datadog y la selección de [toolsets](#toolsets).

[1]: https://github.com/datadog-labs/pi-plugin
[2]: https://pi.dev/

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. Instale el plugin:

   <pre><code>pi install npm:@datadog/pi-plugin</code></pre>

1. Reinicie Pi.

1. Ejecute `/datadog` en Pi para abrir la pantalla de conexión. Seleccione su [sitio de Datadog][3] y complete el flujo de inicio de sesión de OAuth en su navegador. Su primera conexión se convierte en la predeterminada.

1. Ejecute `/datadog toolsets` para habilitar o deshabilitar grupos de [herramientas MCP específicas del producto](#toolsets).

1. Verifique que tiene los [permisos](#required-permissions) necesarios para los recursos de Datadog a los que desea acceder.

Para conectar otra organización de Datadog, ejecute `/datadog` y seleccione {{< ui >}}Connect another organization{{< /ui >}}. Si su autorización caduca, ejecute `/datadog` y seleccione {{< ui >}}Sign in again{{< /ui >}}. Después de actualizar el plugin, ejecute `/reload` en Pi.

<div class="alert alert-info">Consulte el <a href="https://github.com/datadog-labs/pi-plugin">repositorio del plugin</a> para ver todos los comandos disponibles, la autenticación con clave de API para uso headless y las opciones de configuración.</div>

[3]: /es/getting_started/site/
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server no es compatible con el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{% /tab %}}

{{% tab "VS Code" %}}

Para Copilot, instale el [complemento de Datadog Copilot][2] desde el marketplace. Para obtener más información, consulte las instrucciones para la [CLI de Copilot][3].

Para otras extensiones y CLI, la [extensión de Cursor y VS Code][1] de Datadog proporciona un asistente de configuración para el Datadog MCP Server.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. Instale la [extensión de Datadog][2]. Si ya tiene instalada la extensión, asegúrese de que sea la versión más reciente.
1. Inicie sesión en su cuenta de Datadog.
1. **Reinicie el IDE.**
1. Ejecute el {{< ui >}}Datadog: Open MCP Configuration Assistant{{< /ui >}} y siga las indicaciones para configurar el Datadog MCP Server.
1. Verifique que tiene los [permisos](#required-permissions) necesarios para los recursos de Datadog a los que desea acceder.

La conexión del Datadog MCP Server es administrada por Copilot (o cualquier agente que esté utilizando), no por la extensión de Datadog. Debe autorizar el Datadog MCP Server independientemente de la extensión.

[2]: /es/ide_plugins/vscode/?tab=vscode#installation
[3]: /es/mcp_server/tools
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server no es compatible con el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: /es/ide_plugins/vscode/
[2]: https://awesome-copilot.github.com/plugins/#file=plugins%2Fdatadog
[3]: /es/mcp_server/setup/?tab=copilotcli
{{% /tab %}}

{{% tab "Warp" %}}

[Warp][1] es una terminal agéntica con soporte MCP integrado. Apunte el agente de Warp al punto de conexión del MCP Server para su [sitio de Datadog][2] regional. Para obtener las instrucciones correctas, use el selector {{< ui >}}Datadog Site{{< /ui >}} en el lado derecho de esta página de documentación para seleccionar su sitio.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Punto de conexión seleccionado ({{< region-param key="dd_site_name" >}}): <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. En la aplicación Warp, vaya a {{< ui >}}Settings{{< /ui >}} > {{< ui >}}MCP Servers{{< /ui >}} y haga clic en {{< ui >}}\+ Add{{< /ui >}}.

1. Pegue la siguiente configuración:

    <pre><code>{
      "Datadog": {
        "url": "{{< region-param key="mcp_server_endpoint" >}}"
      }
    }</code></pre>

    To enable [product-specific tools](#toolsets), include the `toolsets` query parameter at the end of the endpoint URL. For example, this URL enables _only_ APM and Agent Observability tools (use `toolsets=all` to enable all generally available toolsets (except for the [`chat` toolset][1]), best for clients that support tool filtering):

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. Haga clic en {{< ui >}}Start{{< /ui >}} en el servidor Datadog. Warp abre su navegador para completar el flujo de inicio de sesión OAuth. Las credenciales se almacenan de forma segura en su dispositivo y se reutilizan para futuras sesiones.

1. Verifique que tiene los [permisos](#required-permissions) necesarios para los recursos de Datadog a los que desea acceder.

[1]: /es/mcp_server/tools/#chat

{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server no es compatible con el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: https://www.warp.dev/
[2]: /es/getting_started/site/
{{% /tab %}}

{{% tab "Otro" %}}

Para la mayoría de los otros [clientes compatibles](#supported-clients), utilice estas instrucciones.

Apunte su agente de IA al punto de conexión del MCP Server para su [sitio de Datadog][1] regional. Para obtener las instrucciones correctas, use el selector {{< ui >}}Datadog Site{{< /ui >}} en el lado derecho de esta página de documentación para seleccionar su sitio.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Punto de conexión seleccionado ({{< region-param key="dd_site_name" >}}): <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. Agregue el Datadog MCP Server al archivo de configuración de su cliente usando el transporte HTTP y la URL del punto de conexión de su sitio. Por ejemplo:

    <pre><code>{
      "mcpServers": {
        "datadog": {
          "type": "http",
          "url": "{{< region-param key="mcp_server_endpoint" >}}"
        }
      }
    }</code></pre>

1. Para habilitar [herramientas específicas del producto](#toolsets), incluya el parámetro de consulta `toolsets` al final de la URL del punto de conexión. Por ejemplo, esta URL habilita _solo_ las herramientas de APM y Agent Observability (use `toolsets=all` para habilitar todos los toolsets disponibles de forma general (excepto el [`chat` toolset][1]), lo cual es mejor para clientes que admiten el filtrado de herramientas):

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. Verifique que tiene los [permisos](#required-permissions) necesarios para los recursos de Datadog a los que desea acceder.

[1]: /es/mcp_server/tools/#chat

{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server no es compatible con el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>

{{< /site-region >}}

[1]: /es/getting_started/site/
{{% /tab %}}
{{< /tabs >}}

## Puntos de conexión de MCP Server {#mcp-server-endpoints}

Cada [sitio de Datadog][86] tiene su propio punto de conexión de MCP Server. Para crear el punto de conexión para su sitio, agregue `mcp.` antes de su parámetro de sitio y añada `/v1/mcp`. Utilice el punto de conexión que coincida con el sitio donde está alojada su organización de Datadog:

| Sitio    | Parámetro de sitio      | Punto de conexión de MCP Server                     |
|---------|---------------------|-----------------------------------------|
| US1     | `datadoghq.com`     | `https://mcp.datadoghq.com/v1/mcp`      |
| US3     | `us3.datadoghq.com` | `https://mcp.us3.datadoghq.com/v1/mcp`  |
| US5     | `us5.datadoghq.com` | `https://mcp.us5.datadoghq.com/v1/mcp`  |
| EU1     | `datadoghq.eu`      | `https://mcp.datadoghq.eu/v1/mcp`       |
| AP1     | `ap1.datadoghq.com` | `https://mcp.ap1.datadoghq.com/v1/mcp`  |
| AP2     | `ap2.datadoghq.com` | `https://mcp.ap2.datadoghq.com/v1/mcp`  |
| UK1     | `uk1.datadoghq.com` | `https://mcp.uk1.datadoghq.com/v1/mcp`  |
| US1-FED | `ddog-gov.com`      | No se admite                           |
| US2-FED | `us2.ddog-gov.com`  | No se admite                           |

## Conjuntos de herramientas {#toolsets}

El Datadog MCP Server admite _conjuntos de herramientas_, que le permiten usar solo las [herramientas MCP][49] que necesita, ahorrando un valioso espacio en la ventana de contexto. Para usar un conjunto de herramientas, incluya el parámetro de consulta `toolsets` en la URL del punto de conexión al conectarse al servidor MCP (solo [autenticación remota](#authentication)).

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Use `toolsets=all` para habilitar todos los conjuntos de herramientas disponibles de forma general (excepto el [`chat` conjunto de herramientas][18]) a la vez. Habilitar todos los conjuntos de herramientas aumenta la cantidad de definiciones de herramientas enviadas a su cliente de IA, lo que consume espacio en la ventana de contexto. `toolsets=all` funciona mejor con clientes que admiten la búsqueda de herramientas.

Las herramientas en Preview y el [`chat` conjunto de herramientas][18] no se incluyen en `toolsets=all`. Para usarlas, agregue explícitamente el conjunto de herramientas al parámetro `toolsets` (por ejemplo, `?toolsets=all,apm,chat`).

Por ejemplo, según su [sitio de Datadog][17] seleccionado ({{< region-param key="dd_site_name" >}}):

- Recupere solo las herramientas principales (esta es la opción predeterminada si no se especifica `toolsets`):
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}</code></pre>

- Recupere solo las herramientas relacionadas con Synthetic Testing:
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=synthetics</code></pre>

- Recupere las herramientas principales, de Synthetic Testing y de Software Delivery:
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,synthetics,software-delivery</code></pre>

- Recupere todas las herramientas disponibles de forma general (excepto el [`chat` conjunto de herramientas][18]):
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=all</code></pre>

[17]: /es/getting_started/site/#navigate-the-datadog-documentation-by-site
[18]: /es/mcp_server/tools/#chat
{{< /site-region >}}

<div class="alert alert-info">Para la CLI de Codex, use el <code>X-Datadog-MCP-Toolsets</code> encabezado descrito en las <a href="?tab=codex">instrucciones de configuración de Codex</a>, no el parámetro de consulta descrito aquí.</div>

### Omitir herramientas específicas {#omit-specific-tools}

Use el parámetro de consulta `omit_tools` para eliminar herramientas específicas de la lista.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Ejemplos para su sitio seleccionado ({{< region-param key="dd_site_name" >}}):

- Omitir herramientas del conjunto predeterminado:
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}?omit_tools=search_datadog_logs,search_datadog_spans</code></pre>

- Seleccione conjuntos de herramientas y, a continuación, omita una herramienta:
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,software-delivery&omit_tools=search_datadog_incidents</code></pre>

- Comience con todos los conjuntos de herramientas generalmente disponibles y, a continuación, omita las herramientas de escritura:
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=all&omit_tools=create_datadog_notebook,edit_datadog_notebook</code></pre>
{{< /site-region >}}

Proporcione los nombres de las herramientas como una lista separada por comas. Cuando ambos parámetros están presentes, el servidor resuelve `toolsets` primero y luego elimina las herramientas coincidentes en `omit_tools`. Si `omit_tools` incluye nombres de herramientas desconocidos, el servidor envía una advertencia y continúa.

### Conjuntos de herramientas disponibles {#available-toolsets}

Estos conjuntos de herramientas están generalmente disponibles. Consulte [Datadog MCP Server Tools][49] para obtener una referencia completa de las herramientas disponibles organizadas por conjunto de herramientas, con ejemplos de prompts.

- `core`: El conjunto de herramientas predeterminado para registros, métricas, trazas, paneles, monitores, incidentes, hosts, servicios, eventos, notebooks, ejecución de código y documentación.
- `alerting`: Herramientas para validar y crear monitores, buscar grupos de monitores, recuperar plantillas de monitores, analizar la cobertura de monitores y buscar, crear y actualizar SLOs.
- `apm`: Herramientas para [APM][34], que incluyen la investigación de errores y latencia en servicios y trazas, la búsqueda de oportunidades de optimización y la revisión de la configuración de ingesta y retención. Algunas herramientas de este conjunto de herramientas están en Preview y solo están disponibles cuando solicita `apm` por su nombre y tiene acceso a Preview ([regístrese][45]). Consulte [Datadog MCP Server Tools][49] para obtener más detalles.
- `audit-trail`: Herramientas para [Audit Trail][70], que incluyen la búsqueda y recuperación de eventos de Audit Trail y la creación de consultas de búsqueda de Audit Trail.
- `cases`: Herramientas para [Work Management][42], que incluyen crear, buscar y actualizar elementos de trabajo (casos), y agregarles comentarios; gestionar proyectos; vincular elementos de trabajo entre sí y con incidencias de Jira; gestionar archivos adjuntos; y encontrar usuarios a quienes asignar elementos de trabajo. Algunas herramientas de este conjunto de herramientas están en Preview y solo están disponibles cuando solicita `cases` por su nombre. Consulte [Datadog MCP Server Tools][49] para obtener más detalles.
- `chat`: Herramientas para interactuar con [Bits Chat][73], que incluyen el envío de mensajes, la recuperación del historial de conversaciones y el listado de conversaciones.
- `cloud-resources`: Herramientas para buscar recursos en la nube y sus relaciones, y para diagramar la infraestructura en la nube. Algunas herramientas de este conjunto de herramientas están en Preview y solo están disponibles cuando solicita `cloud-resources` por su nombre. Consulte [Datadog MCP Server Tools][49] para obtener más detalles.
- `code-exec`: Herramientas para ejecutar JavaScript creado por agentes en un entorno aislado administrado por Datadog con acceso directo a las API de Datadog, para la investigación de múltiples señales y la exploración de datos ad-hoc en una sola llamada. Estas herramientas también se incluyen en el conjunto de herramientas `core` predeterminado. Consulte [Code Execution with the MCP Server][76] para obtener más información.
- `cost`: Herramientas para [Cloud Cost Management][63], que incluyen el listado de recomendaciones de ahorro de costos clasificadas por los ahorros diarios potenciales estimados.
- `dashboards`: Herramientas para recuperar, crear, actualizar y eliminar [paneles][46], además de consultar y validar esquemas de widgets.
- `data-observability`: Herramientas para [Data Observability][69], que incluyen búsqueda en el catálogo de datos, análisis de linaje, monitoreo de calidad de datos y recomendaciones de costo y rendimiento para almacenes de datos y trabajos de Spark.
- `data-streams`: Herramientas para [Data Streams Monitoring][102], que incluyen inspeccionar configuraciones de topics, brokers y clientes de Kafka; explorar esquemas de Schema Registry; leer mensajes; y crear, actualizar y eliminar topics.
- `dbm`: Herramientas para interactuar con [Database Monitoring][33].
- `ddsql`: Herramientas para consultar datos de Datadog mediante [DDSQL][44], un dialecto SQL con soporte para recursos de infraestructura, registros, métricas, RUM, spans y otras fuentes de datos de Datadog.
- `derived-metrics`: Herramientas para crear, actualizar y eliminar [métricas derivadas][85] a partir de fórmulas y consultas de métricas con nombre.
- `documentation`: Herramientas para buscar y leer documentación publicada de Datadog, con URLs de origen que su agente puede citar. Estas herramientas también se incluyen en el conjunto de herramientas predeterminado `core`.
- `ecs`: Herramientas para buscar y describir recursos de [Amazon ECS][98] y recuperar definiciones de tareas que Datadog monitorea, en todas las cuentas y regiones de AWS.
- `error-tracking`: Herramientas para interactuar con [Error Tracking][32] de Datadog.
- `feature-flags`: Herramientas para administrar [marcadores][35], que incluyen crear, listar y actualizar marcadores y sus entornos.
- `governance`: Herramientas para [Governance Console][78], que incluyen información, controles, detecciones, mitigaciones, límites, mejores prácticas y reglas de etiquetas de gobernanza.
- `idp`: Herramientas para [Internal Developer Portal][103], que incluyen buscar entidades en el catálogo de Datadog y descubrir los tipos de entidades, atributos y relaciones que admite cada tipo.
- `investigator`: Herramientas para activar, buscar y dirigir investigaciones de [Bits Investigation][74], y para buscar y recuperar ejecuciones de [Bits Autonomous Operations][105]. Administre los [Autonomous Ops scopes][99] que clasifican e investigan alertas automáticamente.
- `kubernetes`: Herramientas para buscar y describir recursos de [Kubernetes][51] y recuperar manifiestos en todos los clústeres.
- `kubernetes-ops-center`: Herramientas para inspeccionar la carga del API server de [Kubernetes][51] y la entidad principal que la genera.
- `llmobs`: Herramientas para buscar y analizar spans y experimentos de [Agent Observability][36].
- `logs-configuration`: Herramientas para ver, crear, actualizar, eliminar y reordenar [canalizaciones de registros][82], [índices][83] y [archivos][84].
- `networks`: Herramientas para el análisis de [Cloud Network Monitoring][37] y [Network Device Monitoring][38].
- `notebooks`: Herramientas extendidas para [notebooks][54], más allá de las herramientas de notebook incluidas en el conjunto de herramientas `core`.
- `observability-pipelines`: Herramientas para [Observability Pipelines][81], que incluyen inspeccionar canalizaciones existentes y construir, validar y crear nuevas canalizaciones.
- `onboarding`: Herramientas de agentic onboarding para la instalación y configuración guiadas de Datadog.
- `processes`: Herramientas para buscar observaciones recientes de [Live Processes][89] en sus servidores.
- `product-analytics`: Herramientas para interactuar con consultas de [Product Analytics][41].
- `profiling`: Herramientas para descubrir, explorar y analizar datos de [Continuous Profiler][58].
- `reference-tables`: Herramientas para gestionar [Reference Tables][48], que incluyen listar tablas, leer filas, añadir filas y crear tablas desde el almacenamiento en la nube.
- `remote-actions`: Herramientas para diagnósticos y remediación en el servidor a través del Private Action Runner del Agent, que incluyen comandos de shell de solo lectura y de remediación; volcados de estado, configuración, diagnósticos y contexto de DogStatsD del Agent; y lecturas de recursos y eventos de Kubernetes a través del Cluster Agent. Algunas herramientas de este conjunto están en Preview y solo están disponibles cuando solicita `remote-actions` por su nombre. Consulte [Datadog MCP Server Tools][49] para obtener más detalles.
- `rum`: Herramientas para [Real User Monitoring][57], que incluyen resolver aplicaciones, resumir el rendimiento, mostrar información agregada, monitorear y gestionar operaciones, explorar métricas, gestionar filtros de retención y gestionar métricas personalizadas de RUM.
- `security`: Herramientas para el escaneo de seguridad de código y la búsqueda de [señales de seguridad][39] y [hallazgos de seguridad][40].
- `sheets`: Herramientas para crear, leer, actualizar y eliminar [Datadog spreadsheets][75].
- `signals`: Herramientas para recuperar [Watchdog stories e historiales de alertas de monitores][104] de un servicio.
- `software-delivery`: Herramientas para interactuar con Software Delivery ([CI Visibility][30] y [Test Optimization][31]).
- `synthetics`: Herramientas para interactuar con [pruebas Synthetic][29] de Datadog.
- `widgets`: Herramientas para la visualización, validación y conversión de tipos de widgets de [dashboard][46] y de [notebook][54].
- `workflows`: Herramientas para [Workflow Automation][43], que incluyen listar, inspeccionar, ejecutar y configurar flujos de trabajo para que los agentes los utilicen.

### Conjuntos de herramientas en versión preliminar {#preview-toolsets}

Estos conjuntos de herramientas están en versión preliminar y no se incluyen en el alias `all`; solicítelos explícitamente por su nombre. Los requisitos de acceso varían según el conjunto de herramientas, como se indica a continuación. Cuando se indique un formulario de vista previa del producto, regístrese a través de él o comuníquese con [soporte de Datadog][47] para solicitar acceso.
- `fleet-automation`: ([Registrarse][101]) Herramientas para monitorear y gestionar implementaciones del Datadog Agent, horarios de actualización y versiones del Agent y de los paquetes en todos los servidores de una organización con [Fleet Automation][100].
- `gpu-monitoring`: Herramientas para [GPU Monitoring][90], que incluyen listar implementaciones de inferencia de LLM autohospedadas, medir su rendimiento de inferencia, inspeccionar su configuración, perfilar sus forward passes y clasificar y rastrear kernels de GPU. Comuníquese con su Customer Success Manager para obtener acceso.
- `live-debugger`: Herramientas para depurar aplicaciones en ejecución con logpoints de [Live Debugger][77], los cuales instrumentan el código para capturar variables de tiempo de ejecución y el estado de ejecución sin necesidad de una nueva implementación.
- `on-call`: Herramientas para [Datadog On-Call][96], que incluyen buscar y crear pages, determinar quién está de guardia para un equipo o un horario, consultar calendarios de horarios, gestionar excepciones de horarios y analizar la actividad de On-Call.

## Clientes compatibles {#supported-clients}

| Cliente | Desarrollador | Notas |
|--------|------|------|
| [Antigravity][87] | Google | Se recomienda el [Antigravity plugin][88] de Datadog. |
| [ChatGPT][59] | OpenAI | En vista previa y disponible solo para clientes de US1. |
| [Cursor][3] | Cursor | Se recomienda el [complemento de Cursor][15] de Datadog. |
| [Claude Code][4] | Anthropic | Se recomienda el [complemento de Claude Code][55] de Datadog. |
| [Claude][19] | Anthropic | Se recomienda el [conector de Claude][56] de Datadog. Incluye Claude Cowork. |
| [Codex CLI][6] | OpenAI | |
| [Copilot CLI][64] | Microsoft | Se recomienda el [complemento de Copilot][16] de Datadog. |
| [Grok Build][71] | SpaceXAI | Se recomienda el [complemento de Grok Build][72] de Datadog. |
| [Warp][28] | Warp | |
| [VS Code][7] | Microsoft | Se recomienda el [complemento de Copilot][16] de Datadog. |
| [JetBrains IDEs][18] | JetBrains | Se recomienda el [complemento de Datadog][18]. |
| [Kiro][9], [Kiro CLI][10] | Amazon Web Services | |
| [Goose][8] | Fundación de IA agéntica | |
| [OpenCode][52] | SST | Se recomienda el [complemento de OpenCode][53] de Datadog. |
| [Pi][94] | Earendil | Se recomienda el [Pi plugin][95] de Datadog. |
| [Cline][11] | Varios | Consulte la pestaña {{< ui >}}Other{{< /ui >}} de arriba. |

<div class="alert alert-info">El Datadog MCP Server está bajo un desarrollo significativo y es posible que haya clientes compatibles adicionales disponibles.</div>

## Permisos requeridos {#required-permissions}

Datadog MCP Server requiere tanto [permisos de rol de usuario](#user-role-permissions) como [acceso a toda la organización](#organization-wide-access). Consulte las siguientes secciones para obtener más detalles.

Para obtener una descripción general completa de los controles de acceso de MCP, incluido cómo restringir las acciones que puede realizar un cliente de IA individual, consulte [Access Control for MCP][91].

### Permisos de rol de usuario {#user-role-permissions}

Las herramientas del MCP Server requieren los siguientes [permisos de usuario de Datadog][22]:

| Permiso | Requerido para |
|------------|-------------|
| <code style="white-space:nowrap">mcp_read</code> | Herramientas que leen datos de Datadog (por ejemplo, consultar monitores, buscar registros, recuperar paneles) |
| <code style="white-space:nowrap">mcp_write</code> | Herramientas que crean o modifican recursos en Datadog (por ejemplo, crear monitores, silenciar servidores) |

Además de `mcp_read` o `mcp_write`, los usuarios necesitan los permisos estándar de Datadog para el recurso subyacente. Por ejemplo, usar una herramienta MCP que lee monitores requiere tanto `mcp_read` como el permiso de [Lectura de Monitores][24]. Consulte [Permisos de Rol de Datadog][25] para obtener la lista completa de permisos a nivel de recurso.

Los usuarios con {{< ui >}}Datadog Standard Role{{< /ui >}} tienen ambos permisos del MCP Server de forma predeterminada. Si su organización utiliza [roles personalizados][23], agregue los permisos manualmente:
1. Vaya a [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Roles{{< /ui >}}][26] como administrador y haga clic en el rol que desea actualizar.
1. Haga clic en {{< ui >}}Edit Role{{< /ui >}} (icono de lápiz).
1. En la lista de permisos, seleccione las casillas de verificación {{< ui >}}MCP Read{{< /ui >}} y {{< ui >}}MCP Write{{< /ui >}}.
1. Seleccione cualquier otro permiso a nivel de recurso que necesite para el rol.
1. Haga clic en {{< ui >}}Save{{< /ui >}}.

### Acceso a nivel de organización {#organization-wide-access}

Las herramientas del MCP Server también requieren acceso global a MCP a nivel de organización y capacidades de escritura, que los administradores de la organización gestionan en [Organization Settings][27]. Ambas configuraciones deben estar habilitadas para permitir el acceso al Datadog MCP Server y sus herramientas:

| Configuración de la organización | Descripción |
|---------|-------------|
| {{< ui >}}MCP Access{{< /ui >}} | Permite el acceso al Datadog MCP Server. Habilitado de forma predeterminada. Cuando está deshabilitado, los usuarios no pueden acceder a ninguna funcionalidad de MCP, independientemente de los permisos de rol individuales. Esto permite a las organizaciones optar por no utilizar el MCP Server por completo. |
| {{< ui >}}MCP Write Access{{< /ui >}} | Permite el acceso a las herramientas del MCP Server que crean o modifican recursos, como `create_datadog_monitor`. Habilitado de forma predeterminada. Cuando está deshabilitado, el MCP Server oculta las herramientas de escritura a todos los usuarios, independientemente de los permisos de rol individuales. Consulte [Solución de problemas](#write-tools-are-missing) para obtener más información. |

### Restringir el acceso a la red {#restrict-network-access}

Para controlar qué redes pueden conectarse al Datadog MCP Server, habilite la [lista de permitidos de IP][68]. Esto evita que los usuarios se conecten al servidor MCP desde orígenes no aprobados, incluso si tienen los permisos necesarios.

## Autenticación {#authentication}

Para la mayoría de los usuarios, OAuth 2.0 es el método de autenticación recomendado, y su cliente MCP lo maneja durante la configuración. Utilice un Personal Access Token o un Service Access Token solo cuando no pueda completar el flujo de OAuth, por ejemplo, en un servidor o en un entorno de CI.

### OAuth 2.0 (recomendado) {#oauth-20-recommended}

La mayoría de los clientes completan el flujo de OAuth 2.0 automáticamente durante la configuración. Seleccione su cliente en la parte superior de esta página para obtener instrucciones. Con OAuth, usted no administra credenciales de larga duración directamente. Para obtener más detalles, consulte la [especificación de autorización de MCP][14].

#### Subdominios personalizados {#custom-subdomains}

Si su organización inicia sesión a través de un subdominio personalizado, como `<SUBDOMAIN>.datadoghq.com`, agregue el parámetro de consulta `subdomain` a la URL del punto de conexión. El cliente MCP utiliza este valor para enviar el flujo de OAuth directamente a su subdominio. Sin él, el flujo comienza en el dominio predeterminado de Datadog, por lo que los usuarios que ya iniciaron sesión en su subdominio son redirigidos y deben iniciar sesión nuevamente antes de poder ser autorizados.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Por ejemplo, según su [sitio de Datadog][17] seleccionado ({{< region-param key="dd_site_name" >}}):

<pre><code>{{< region-param key="mcp_server_endpoint" >}}?subdomain=&lt;SUBDOMAIN&gt;</code></pre>

Para combinar `subdomain` con [conjuntos de herramientas](#toolsets) u otros parámetros de consulta, sepárelos con `&`:

<pre><code>{{< region-param key="mcp_server_endpoint" >}}?subdomain=&lt;SUBDOMAIN&gt;&amp;toolsets=apm,llmobs</code></pre>

[17]: /es/getting_started/site/#navigate-the-datadog-documentation-by-site
{{< /site-region >}}

#### Revocar el acceso OAuth {#revoke-oauth-access}

Cuando autoriza a un cliente MCP, Datadog crea una concesión de consentimiento limitada a su usuario, a ese cliente y a la organización que seleccionó durante el flujo de OAuth. Revocar la concesión invalida las credenciales del cliente, y este debe completar el flujo de OAuth nuevamente para volver a conectarse. 

**Nota**: Un cliente que ya posee un token de acceso válido puede seguir realizando solicitudes hasta que dicho token expire. La revocación impide que obtenga uno nuevo.

Para revocar su propio acceso para un cliente:

1. En Datadog, vaya a [**Personal Settings > Authorized Apps**][79].
2. Busque el cliente MCP que desea desconectar y coloque el cursor sobre él para mostrar un icono de eliminación.
3. Haga clic en el icono de eliminación y, desde el modal, revoque la autorización.

Repita el proceso para cada cliente y cada organización en la que lo haya autorizado.


Revocar una autorización no afecta a los Personal Access Tokens, los Service Access Tokens ni a las claves de API y de aplicación. Elimine o rote esos elementos en sus propias páginas de administración.

Los administradores pueden deshabilitar un cliente de IA o eliminar scopes específicos de ese cliente para toda la organización. Para hacer esto, utilice la página [{{< ui >}}Mobile and Third-Party Access{{< /ui >}}][92]. Consulte [Restringir acciones para un cliente de IA específico][93].

### Token de acceso personal o de servicio {#personal-or-service-access-token}

Para la autenticación basada en encabezados, utilice un [Personal Access Token (PAT)][66] o un [Service Access Token (SAT)][67] de Datadog. Pase el token como un token Bearer en el encabezado `Authorization`. No se requiere una clave de API.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Por ejemplo, según su [sitio de Datadog][17] seleccionado ({{< region-param key="dd_site_name" >}}):

<pre><code>{
  "mcpServers": {
    "datadog": {
      "type": "http",
      "url": "{{< region-param key="mcp_server_endpoint" >}}",
      "headers": {
          "Authorization": "Bearer &lt;YOUR_ACCESS_TOKEN&gt;"
      }
    }
  }
}
</code></pre>

[17]: /es/getting_started/site/#navigate-the-datadog-documentation-by-site
{{< /site-region >}}

Utilice un PAT para un usuario individual. Para flujos de trabajo compartidos o automatizados, utilice un SAT de una [cuenta de servicio][13] que solo tenga los permisos necesarios. Para alcances, gestión de tokens y otros métodos de autenticación, consulte la documentación de [PAT][66] y [SAT][67].

Para limitar lo que puede hacer una conexión basada en tokens:

- Seleccione solo los contextos que el agente necesita. Los contextos son obligatorios para los PAT y SAT.
- Establezca una fecha de caducidad. Los PAT siempre caducan. Los SAT se pueden crear sin caducidad, así que establezca una fecha de caducidad a menos que el flujo de trabajo requiera un token de larga duración.
- Ingrese el token usted mismo en la configuración de su cliente MCP. Nunca lo pegue en un prompt ni le pida al agente que lo escriba en un archivo. Si su cliente puede leer valores de encabezado de variables de entorno, haga referencia al token mediante una variable de entorno o un administrador de secretos en lugar de almacenarlo en texto sin formato. Consulte [Mantenga las credenciales fuera de las conversaciones de agentes de IA][97].

**Nota**: Los [contextos de la aplicación OAuth][93] de un cliente de IA no se aplican a las conexiones basadas en tokens. Estas conexiones tienen el acceso que otorga el token. Consulte [Access Control para MCP][91].

### Claves de API y de aplicación {#api-and-application-keys}

<div class="alert alert-warning">Datadog no recomienda las claves de API ni las claves de aplicación para las conexiones de MCP Server. Las claves de aplicación no tienen un contexto definido de forma predeterminada y nunca caducan. Utilice un <a href="#personal-or-service-access-token">Personal or Service Access Token</a> en su lugar.</div>

MCP Server sigue aceptando los encabezados `dd-api-key` y `dd-application-key` para las configuraciones existentes. Para migrar, cree un PAT o SAT con los contextos que su agente necesita, reemplace ambos encabezados con un encabezado `Authorization: Bearer` y, luego, revoque la [clave de aplicación][1] si no hay nada más que la utilice.

### Agregar clientes OAuth {#adding-oauth-clients}

Para incluir una URL de redireccionamiento en la lista de permitidos, abra [{{< ui >}}MCP OAuth Redirect URLs{{< /ui >}}][80] en Organization Settings, ingrese la URL y seleccione {{< ui >}}Add URL{{< /ui >}}.

Si usted es un socio o proveedor que agrega Datadog a un directorio MCP para su plataforma de agentes de IA, envíe su interés a través del [Registro de socios tecnológicos][61] de Datadog.

## Pruebe el acceso al MCP Server{#test-access-to-the-mcp-server}

1. Instale el [inspector de MCP][2], una herramienta de desarrollo para probar y depurar servidores MCP.

   ```bash
   npx @modelcontextprotocol/inspector
   ```
2. En la interfaz de usuario web del inspector, para {{< ui >}}Transport Type{{< /ui >}}, seleccione {{< ui >}}Streamable HTTP{{< /ui >}}.
3. Para {{< ui >}}URL{{< /ui >}}, introduzca el punto de conexión del servidor MCP para su sitio regional de Datadog.
   {{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
   Por ejemplo, para {{< region-param key="dd_site_name" >}}: <code>{{< region-param key="mcp_server_endpoint" >}}</code>
   {{< /site-region >}}
4. Haga clic en {{< ui >}}Connect{{< /ui >}}, luego vaya a {{< ui >}}Tools{{< /ui >}} > {{< ui >}}List Tools{{< /ui >}}.
5. Verifique si las [herramientas disponibles][12] aparecen.

## Solución de problemas {#troubleshooting}

### Faltan herramientas de escritura {#write-tools-are-missing}

Si su cliente de IA no enumera las herramientas de Datadog MCP Server que crean o modifican recursos (como `create_datadog_monitor`), verifique lo siguiente:

- **Acceso de escritura a la organización**: {{< ui >}}MCP Write Access{{< /ui >}} está habilitado de forma predeterminada, pero los administradores de la organización pueden desactivarlo en [Organization Settings][27]. Cuando está desactivado, MCP Server oculta las herramientas de escritura de la lista de herramientas para todos los usuarios, independientemente de los permisos de rol individuales.
- **Permisos de rol**: Confirme que su rol incluya el permiso `mcp_write` y el permiso para el recurso subyacente, como [Monitors Write][24] para crear monitores. Consulte [Permisos requeridos](#required-permissions).
- **Toolsets**: Confirme que habilitó el [toolset](#toolsets) que contiene la herramienta. Si no especifica toolsets, solo estarán disponibles las herramientas `core`. Por ejemplo, `create_datadog_monitor` está en el toolset `alerting`. Los toolsets de vista previa no se incluyen en `toolsets=all`, así que solicítelos por nombre.
- **Herramientas omitidas**: Confirme que la herramienta no aparezca en el parámetro de consulta [`omit_tools`](#omit-specific-tools).
- **Contextos de la aplicación OAuth**: Si un administrador eliminó un contexto de su cliente de IA, no podrá usar ese cliente para acciones que requieran dicho contexto. Esto se aplica incluso si su rol incluye el permiso. Consulte [Restringir acciones para un cliente de IA específico][93].

Después de cambiar cualquiera de estas configuraciones, actualice la lista de herramientas en su cliente de IA. Volver a conectar el cliente es una forma típica de hacerlo, pero algunos clientes de IA ofrecen otras formas de actualizar la lista de herramientas.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/api-app-keys/
[2]: https://github.com/modelcontextprotocol/inspector
[3]: https://cursor.com
[4]: https://claude.com/product/claude-code
[5]: https://claude.com/download
[6]: https://chatgpt.com/codex
[7]: https://code.visualstudio.com/
[8]: https://github.com/block/goose
[9]: https://kiro.dev/
[10]: https://kiro.dev/cli/
[11]: https://cline.bot/
[12]: /es/mcp_server/tools
[13]: /es/account_management/org_settings/service_accounts/
[14]: https://modelcontextprotocol.io/specification/draft/basic/authorization
[15]: https://cursor.com/marketplace/datadog
[16]: https://awesome-copilot.github.com/plugins/#file=plugins%2Fdatadog
[17]: /es/getting_started/site/#navigate-the-datadog-documentation-by-site
[18]: /es/ide_plugins/idea/
[19]: https://claude.ai
[22]: /es/account_management/rbac/permissions/#mcp
[23]: /es/account_management/rbac/?tab=datadogapplication#custom-roles
[24]: /es/account_management/rbac/permissions/#monitors
[25]: /es/account_management/rbac/permissions/
[26]: https://app.datadoghq.com/organization-settings/roles
[27]: https://app.datadoghq.com/organization-settings/mcp
[28]: https://www.warp.dev/
[29]: /es/synthetics/
[30]: /es/continuous_integration/
[31]: /es/tests/
[32]: /es/error_tracking/
[33]: /es/database_monitoring/
[34]: /es/tracing/
[35]: /es/feature_flags/
[36]: /es/llm_observability/build_with_ai/mcp_server/
[37]: /es/network_monitoring/cloud_network_monitoring/
[38]: /es/network_monitoring/devices/
[39]: /es/security/threats/security_signals/
[40]: /es/security/misconfigurations/findings/
[41]: /es/product_analytics
[42]: /es/service_management/case_management/
[43]: /es/actions/workflows/
[44]: /es/ddsql_editor/
[45]: https://www.datadoghq.com/product-preview/apm-mcp-toolset/
[46]: /es/dashboards/
[47]: /es/help/
[48]: /es/reference_tables/
[49]: /es/mcp_server/tools
[51]: /es/containers/monitoring/kubernetes_explorer/
[52]: https://opencode.ai/
[53]: https://github.com/datadog-labs/opencode-plugin
[54]: /es/notebooks/
[55]: https://claude.com/plugins/datadog
[56]: https://claude.ai/directory/connectors/datadog
[57]: /es/real_user_monitoring/
[58]: /es/getting_started/profiler/
[59]: https://chatgpt.com/
[61]: https://partners.datadoghq.com/s/login/SelfRegister
[63]: /es/cloud_cost_management/
[64]: https://github.com/features/copilot/cli
[65]: https://awesome-copilot.github.com/plugins/#file=plugins%2Fdatadog
[66]: /es/account_management/personal-access-tokens/
[67]: /es/account_management/service-access-tokens/
[68]: /es/account_management/org_settings/ip_allowlist/
[69]: /es/data_observability/
[70]: /es/account_management/audit_trail/
[71]: https://x.ai/build 
[72]: https://github.com/xai-org/plugin-marketplace 
[73]: /es/bits_ai/bits_chat/
[74]: /es/bits_ai/bits_investigation/
[75]: /es/sheets/
[76]: /es/mcp_server/code_execution/ 
[77]: /es/tracing/live_debugger/
[78]: /es/account_management/governance_console/
[79]: https://app.datadoghq.com/personal-settings/apps
[80]: https://app.datadoghq.com/organization-settings/mcp#mcp-oauth-redirect-urls
[81]: /es/observability_pipelines/
[82]: /es/logs/log_configuration/pipelines/
[83]: /es/logs/log_configuration/indexes/
[84]: /es/logs/log_configuration/archives/
[85]: /es/metrics/derived-metrics/
[86]: /es/getting_started/site/
[87]: https://antigravity.google/
[88]: https://github.com/datadog-labs/antigravity-plugin
[89]: /es/infrastructure/process/
[90]: /es/gpu_monitoring/
[91]: /es/account_management/rbac/mcp_access/
[92]: https://app.datadoghq.com/organization-settings/oauth-applications
[93]: /es/account_management/rbac/mcp_access/#restrict-actions-for-a-specific-ai-client
[94]: https://pi.dev/
[95]: https://github.com/datadog-labs/pi-plugin
[96]: /es/incident_response/on-call/
[97]: /es/account_management/rbac/mcp_access/#keep-credentials-out-of-ai-agent-conversations
[98]: /es/containers/amazon_ecs/
[99]: /es/bits_ai/bits_autonomous_operations/#scopes
[100]: /es/agent/fleet_automation/
[101]: https://www.datadoghq.com/product-preview/fleet-automation-mcp-toolset/
[102]: /es/data_streams/
[103]: /es/internal_developer_portal/
[104]: /es/mcp_server/tools/#signals
[105]: /es/bits_ai/bits_autonomous_operations/