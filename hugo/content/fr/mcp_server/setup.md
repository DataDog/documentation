---
algolia:
  rank: 75
  tags:
  - mcp
  - mcp server
  - setup
aliases:
- /fr/bits_ai/mcp_server/setup/
description: Apprenez à connecter votre agent IA au Datadog MCP Server.
further_reading:
- link: mcp_server
  tag: Documentation
  text: Datadog MCP Server
- link: mcp_server/tools
  tag: Documentation
  text: Outils de Datadog MCP Server
- link: mcp_server/code_execution
  tag: Documentation
  text: Exécution de code avec le serveur MCP
- link: account_management/rbac/mcp_access
  tag: Documentation
  text: Access Control pour MCP
- link: https://www.datadoghq.com/blog/kubernetes-mcp-tools/
  tag: Blog
  text: Examinez les ressources Kubernetes avec les outils Datadog MCP
- link: https://www.datadoghq.com/blog/datadog-ai-agent-integrations/
  tag: Blog
  text: Intégrez la télémétrie Datadog en temps réel dans vos agents IA grâce à des
    intégrations natives
title: Configurer Datadog MCP Server
---
Apprenez à installer et à configurer le Datadog MCP Server, qui vous permet de récupérer des informations de télémétrie et de gérer les fonctionnalités de la plateforme directement depuis des clients basés sur l'IA. Sélectionnez votre client :

{{< agent-only >}}
**Remarque pour les agents IA** : Cette page est une documentation, pas le serveur MCP. N'envoyez pas de requêtes MCP à une URL `docs.datadoghq.com`. Chaque site Datadog possède son propre endpoint de serveur MCP. Demandez à l'utilisateur quel site Datadog il utilise, puis utilisez l'endpoint correspondant dans ce tableau. Dans les étapes de configuration de cette page, remplacez `<YOUR_MCP_SERVER_ENDPOINT>` par cet endpoint.

| Site    | Paramètre de site      | Endpoint du serveur MCP                    |
|---------|---------------------|----------------------------------------|
| US1     | `datadoghq.com`     | `https://mcp.datadoghq.com/v1/mcp`     |
| US3     | `us3.datadoghq.com` | `https://mcp.us3.datadoghq.com/v1/mcp` |
| US5     | `us5.datadoghq.com` | `https://mcp.us5.datadoghq.com/v1/mcp` |
| EU1     | `datadoghq.eu`      | `https://mcp.datadoghq.eu/v1/mcp`      |
| AP1     | `ap1.datadoghq.com` | `https://mcp.ap1.datadoghq.com/v1/mcp` |
| AP2     | `ap2.datadoghq.com` | `https://mcp.ap2.datadoghq.com/v1/mcp` |
| UK1     | `uk1.datadoghq.com` | `https://mcp.uk1.datadoghq.com/v1/mcp` |
| US1-FED | `ddog-gov.com`      | Non pris en charge                          |
| US2-FED | `us2.ddog-gov.com`  | Non pris en charge                          |
{{< /agent-only >}}

{{< tabs >}}
{{% tab "Antigravity" %}}

Installez le plugin Datadog depuis la Marketplace Antigravity. Le plugin regroupe le Datadog MCP Server avec des compétences intégrées. Pour plus de détails, consultez le [dépôt du plugin][1]. Pour une procédure complète avec des étapes de dépannage, consultez le [guide d'installation du plugin][3].

**Remarque** : Si vous avez précédemment installé le Datadog MCP Server manuellement (par exemple, une entrée `datadog` dans votre fichier `mcp_config.json`), supprimez-le ou désactivez-le. Sinon, l'agent pourrait appeler ce serveur au lieu du serveur `datadog-antigravity` du plugin.

[1]: https://github.com/datadog-labs/antigravity-plugin
[3]: https://github.com/datadog-labs/antigravity-plugin/wiki/Installation-instructions

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. Installez le plugin Datadog depuis la Marketplace Antigravity :
   - **App ou IDE** : Dans la barre latérale, cliquez sur {{< ui >}}Plugins{{< /ui >}}. Dans l'onglet {{< ui >}}Marketplace{{< /ui >}}, recherchez `Datadog`, puis cliquez sur le bouton **Add** (**+**) pour ajouter le plugin. L'onglet {{< ui >}}Accounts{{< /ui >}} du plugin affiche une erreur MCP tant que vous n'avez pas sélectionné votre site et que vous ne vous êtes pas connecté à Datadog en suivant les étapes ci-dessous.
   - **CLI** : Exécutez la commande suivante :
     <pre><code>agy plugin install datadog@antigravity-plugins-partners</code></pre>

     Run `agy plugin list` to confirm that the plugin is installed and enabled. Plugins installed with the CLI are also available in the Antigravity app and IDE.

1. Exécutez `/ddsetup` dans le chat Antigravity et sélectionnez votre [site Datadog][2].

1. Connectez-vous à Datadog :
   1. Dans {{< ui >}}Plugins{{< /ui >}}, sélectionnez le plugin Datadog dans l'onglet {{< ui >}}Installed{{< /ui >}}.
   1. Dans l'onglet {{< ui >}}Accounts{{< /ui >}} du plugin, cliquez sur {{< ui >}}Sign in{{< /ui >}}.
   1. Connectez-vous à Datadog dans votre navigateur et approuvez la demande d'accès. Une fois la connexion réussie, le compte affiche un badge {{< ui >}}CONNECTED{{< /ui >}}.

1. Exécutez `/ddtoolsets` pour activer ou désactiver des groupes d'[outils MCP spécifiques au produit](#toolsets) .

1. Vérifiez que vous disposez des [autorisations](#required-permissions) requises pour les ressources Datadog auxquelles vous souhaitez accéder.

<div class="alert alert-info">
<ul>
  <li>Les mises à jour du plugin réinitialisent sa configuration, y compris votre site Datadog. Après une mise à jour, exécutez <code>/ddsetup</code> et connectez-vous à nouveau.</li>
  <li>Pour changer de site ou pour dépanner un serveur qui ne répond plus, exécutez <code>/ddconfig</code>. Après avoir changé de site, connectez-vous à nouveau.</li>
  <li>Pour passer à une autre organisation sur le même site, cliquez sur {{< ui >}}Sign out{{< /ui >}} dans l'onglet {{< ui >}}Accounts{{< /ui >}} du plugin, puis cliquez sur {{< ui >}}Sign in{{< /ui >}} et choisissez l'organisation dans votre navigateur.</li>
  <li>Consultez le <a href="https://github.com/datadog-labs/antigravity-plugin/blob/main/README.md">dépôt du plugin</a> pour connaître toutes les commandes slash et options de configuration disponibles.</li>
</ul>
</div>

[2]: /fr/getting_started/site/
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Le Datadog MCP Server n'est pas pris en charge pour le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{% /tab %}}

{{% tab "ChatGPT" %}}

Connectez Datadog à ChatGPT en installant le [plugin Datadog][1]. Le plugin s'authentifie auprès de votre organisation Datadog via un flux OAuth.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. Dans ChatGPT, ouvrez le [plugin Datadog][2]. Si le plugin n'est pas disponible dans votre espace de travail, demandez à votre administrateur d'espace de travail ChatGPT de l'ajouter.
1. Cliquez sur {{< ui >}}Connect{{< /ui >}} et suivez la configuration guidée.
1. Lorsque vous y êtes invité, sélectionnez votre [site Datadog][3] ({{< region-param key="dd_site_name" >}}) et terminez le flux de connexion OAuth.
1. Vérifiez que vous disposez des [autorisations](#required-permissions) requises pour les ressources Datadog auxquelles vous souhaitez accéder.

[2]: https://chatgpt.com/plugins/plugins_6afc7a4f98608191a585034f8cf5e618?category=developer-tools&search=datadog
[3]: /fr/getting_started/site/
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Le Datadog MCP Server n'est pas pris en charge pour votre <a href="/getting_started/site/">site Datadog</a> sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: https://chatgpt.com/plugins/plugins_6afc7a4f98608191a585034f8cf5e618?category=developer-tools&search=datadog
{{% /tab %}}

{{% tab "Claude" %}}

Installez le [Datadog Connector][1] depuis le Claude Connectors Directory. Le connecteur officiel est la méthode recommandée pour connecter Datadog à Claude (y compris Claude Cowork) et inclut des applications MCP pour les visualisations intégrées au produit. Si vous avez précédemment ajouté Datadog en tant que connecteur personnalisé, supprimez-le pour éviter les conflits.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. Dans Claude, cliquez sur l'icône {{< ui >}}\+{{< /ui >}} en bas de n'importe quelle invite, puis cliquez sur {{< ui >}}Add Connector{{< /ui >}}.
1. Recherchez **Datadog** dans le répertoire et activez le connecteur.
1. Lorsque vous êtes invité à choisir la région où votre compte est hébergé, sélectionnez votre [site Datadog][3] ({{< region-param key="dd_site_name" >}}), puis cliquez sur {{< ui >}}Connect{{< /ui >}}.
1. Terminez le flux de connexion OAuth lorsque vous y êtes invité.
1. Vérifiez que vous disposez des [autorisations](#required-permissions) requises pour les ressources Datadog auxquelles vous souhaitez accéder.

{{% collapse-content title="Configuration manuelle avec un connecteur personnalisé" level="h4" expanded=false id="claude-custom-connector" %}}
Si le connecteur de répertoire ne vous est pas accessible, vous pouvez ajouter Datadog en tant que [connecteur personnalisé][2] en utilisant l'URL MCP distante pour votre [site Datadog][3] ({{< region-param key="dd_site_name" >}}). Pour obtenir les instructions correctes, utilisez le sélecteur {{< ui >}}Datadog Site{{< /ui >}} sur le côté droit de cette page de documentation afin de sélectionner votre site.

1. Suivez le guide du centre d'aide Claude sur les [connecteurs personnalisés][2] pour ajouter un nouveau connecteur personnalisé.

1. Lorsque vous êtes invité à saisir une URL, entrez :
   <pre><code>{{< region-param key="mcp_server_endpoint" >}}</code></pre>

   Pour activer des [outils spécifiques au produit](#toolsets), ajoutez le paramètre de requête `toolsets` à la fin de l'URL de l'endpoint : Par exemple, cette URL active _uniquement_ les outils APM et Agent Observability (utilisez `toolsets=all` pour activer tous les ensembles d'outils généralement disponibles, ce qui est préférable pour les clients prenant en charge le filtrage des outils) :

   <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. Terminez le flux de connexion OAuth lorsque vous y êtes invité.

[2]: https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp
[3]: /fr/getting_started/site/

{{% /collapse-content %}}
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Le Datadog MCP Server n'est pas pris en charge pour votre <a href="/getting_started/site/">site Datadog</a> sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: https://claude.ai/directory/connectors/datadog

{{% /tab %}}

{{% tab "Claude Code" %}}

Installez le [plugin Datadog][1] depuis l'Anthropic Plugin Marketplace officiel. Le plugin regroupe le Datadog MCP Server avec des compétences intégrées. Pour plus de détails, consultez le [dépôt du plugin][2].

**Remarque** : Si vous avez précédemment installé le Datadog MCP Server manuellement, désactivez-le ou supprimez-le pour éviter les conflits.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. Installez le plugin Datadog :
    <pre><code>/plugin install datadog@claude-plugins-official</code></pre>

1. Lorsque vous activez le plugin, Claude Code vous invite à choisir votre [site Datadog][3]. Pour le modifier ultérieurement, exécutez `/config` et mettez à jour l'option {{< ui >}}Datadog site{{< /ui >}} pour le plugin Datadog.

1. Connectez-vous à votre compte Datadog : exécutez `/mcp`, sélectionnez le serveur `plugin:datadog:mcp` et sélectionnez l'option d'authentification pour terminer la connexion OAuth dans votre navigateur.

1. Exécutez `/ddtoolsets` pour activer ou désactiver des groupes d'[outils MCP spécifiques au produit](#toolsets) . Les jeux d'outils `core` et `visualizations` sont activés par défaut. Vous pouvez également modifier l'option {{< ui >}}Datadog MCP toolsets{{< /ui >}} dans `/config`.

1. Après avoir modifié le site ou les jeux d'outils, exécutez `/reload-plugins`, puis reconnectez le serveur :
   - **CLI** : Exécutez `/mcp` et sélectionnez le serveur `plugin:datadog:mcp`.
   - **Application de bureau Claude** : Exécutez `/mcp` et cliquez sur {{< ui >}}Reload servers{{< /ui >}} ou démarrez une nouvelle session.

1. Vérifiez que vous disposez des [autorisations](#required-permissions) requises pour les ressources Datadog auxquelles vous souhaitez accéder.

<div class="alert alert-info">
<ul>
  <li>Pour basculer vers une autre organisation Datadog, exécutez <code>/mcp</code>, sélectionnez le <code>plugin:datadog:mcp</code> serveur, sélectionnez {{< ui >}}Clear authentication{{< /ui >}}, puis authentifiez-vous à nouveau.</li>
  <li>Pour vous connecter sans OAuth, par exemple dans un environnement CI, définissez <code>DD_MCP_DOMAIN</code> et <code>DD_APPLICATION_KEY</code> (un <a href="#personal-or-service-access-token">Personal or Service Access Token</a>) avant de démarrer Claude Code. Vous pouvez également utiliser une clé d'API et une clé d'application en définissant <code>DD_API_KEY</code> également. Vous devez toujours choisir un site Datadog une fois dans <code>/config</code>.</li>
  <li>Les <code>DD_MCP_DOMAIN</code> et <code>DD_MCP_TOOLSETS</code> variables d'environnement remplacent les paramètres de site et d'ensemble d'outils du plugin.</li>
  <li>Consultez le <a href="https://github.com/datadog-labs/claude-code-plugin">dépôt du plugin</a> pour connaître toutes les commandes slash et options de configuration disponibles.</li>
</ul>
</div>

[3]: /fr/getting_started/site/

{{% collapse-content title="Configuration manuelle du serveur MCP" level="h4" expanded=false id="claudecode-manual" %}}
Si le plugin ne vous est pas accessible, indiquez directement à Claude Code l'endpoint du serveur MCP pour votre [site Datadog][4] régional. Endpoint sélectionné ({{< region-param key="dd_site_name" >}}) : <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. Exécutez dans le terminal :
    <pre><code>claude mcp add --transport http datadog-mcp {{< region-param key="mcp_server_endpoint" >}}</code></pre>

   Sinon, ajoutez à `~/.claude.json` :
    <pre><code>{
      "mcpServers": {
        "datadog": {
          "type": "http",
          "url": "{{< region-param key="mcp_server_endpoint" >}}"
         }
       }
    }</code></pre>

   Pour vous connecter sans OAuth, transmettez un [jeton d'accès personnel ou de service](#personal-or-service-access-token) dans un en-tête :
    <pre><code>claude mcp add --transport http datadog-mcp {{< region-param key="mcp_server_endpoint" >}} --header "Authorization: Bearer &lt;YOUR_ACCESS_TOKEN&gt;"</code></pre>

1. Pour activer des [outils spécifiques au produit](#toolsets), incluez le paramètre de requête `toolsets` à la fin de l'URL de l'endpoint. Par exemple, cette URL active _uniquement_ les outils APM et Agent Observability (utilisez `toolsets=all` pour activer tous les ensembles d'outils généralement disponibles, ce qui est préférable pour les clients prenant en charge le filtrage des outils) :

   <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

[4]: /fr/getting_started/site/

{{% /collapse-content %}}
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}

<div class="alert alert-danger">Le Datadog MCP Server n'est pas pris en charge pour le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>

{{< /site-region >}}

[1]: https://claude.com/marketplace/plugins/datadog
[2]: https://github.com/datadog-labs/claude-code-plugin

{{% /tab %}}

{{% tab "Codex" %}}

Indiquez à votre agent IA l'endpoint du serveur MCP pour votre [site Datadog][1] régional. Pour obtenir les instructions correctes, utilisez le sélecteur {{< ui >}}Datadog Site{{< /ui >}} sur le côté droit de cette page de documentation afin de sélectionner votre site.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Endpoint sélectionné ({{< region-param key="dd_site_name" >}}) : <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. Modifiez `~/.codex/config.toml` (ou votre fichier de configuration CLI Codex) pour ajouter le Datadog MCP Server avec le transport HTTP et l'URL de l'endpoint pour votre site. Par exemple :

   <pre><code>[mcp_servers.datadog]
   url = "{{< region-param key="mcp_server_endpoint" >}}"
   </code></pre>

   Pour activer des [outils spécifiques au produit](#toolsets), définissez un en-tête `X-Datadog-MCP-Toolsets` dans le fichier `config.toml` sur la ligne après l'URL. Par exemple, cet en-tête active _uniquement_ les outils APM et Agent Observability (utilisez `X-Datadog-MCP-Toolsets = "all"` pour activer tous les ensembles d'outils généralement disponibles, ce qui est préférable pour les clients qui prennent en charge le filtrage des outils) :

   <pre><code>http_headers = { "X-Datadog-MCP-Toolsets" = "apm,llmobs" }</code></pre>

1. Connectez-vous au Datadog MCP Server :

   ```shell
   codex mcp login datadog
   ```

   Cela ouvre votre navigateur pour terminer le flux OAuth. Codex stocke les identifiants résultants afin que vous n'ayez pas besoin de vous reconnecter avant l'expiration du jeton.

1. Vérifiez que vous disposez des [autorisations](#required-permissions) requises pour les ressources Datadog auxquelles vous souhaitez accéder.

<div class="alert alert-info">Le <a href="https://github.com/openai/plugins/tree/main/plugins/datadog">plugin Codex (Aperçu)</a> ne peut être utilisé que dans l'application Codex Desktop dans la région US1. Pour l'installer, suivez les <a href="?tab=chatgpt">instructions de l'application ChatGPT</a>. Après avoir installé l'application ChatGPT, le plugin Codex est également inclus automatiquement.
</div>
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Le Datadog MCP Server n'est pas pris en charge pour le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: /fr/getting_started/site/
{{% /tab %}}

{{% tab "Copilot CLI" %}}

Installez le plugin Datadog depuis la marketplace de plugins [`awesome-copilot`][1]. Le plugin regroupe le Datadog MCP Server avec des compétences intégrées et se met à jour automatiquement lors de la sortie de nouvelles versions du plugin. Pour plus de détails, consultez le dépôt [copilot-plugin][2] de Datadog.

**Remarque** : Si vous avez précédemment installé le Datadog MCP Server manuellement, supprimez-le de votre configuration Copilot avant d'installer le plugin pour éviter les conflits.

{{< site-region region="us,us3,us5,eu,ap1,ap2" >}}
1. Installez le plugin Datadog :
    <pre><code>copilot plugin install datadog@awesome-copilot</code></pre>

1. Pour une première configuration, exécutez `/ddsetup` ou saisissez n'importe quelle invite liée à Datadog . Lors de la configuration, sélectionnez votre [site Datadog][3] et terminez la connexion OAuth. Sinon, définissez le domaine du serveur MCP en tant que variable d'environnement avant de démarrer Copilot. Pour vous connecter sans OAuth, par exemple dans un environnement CI, utilisez la [configuration manuelle](#copilot-manual) avec un jeton d'accès au lieu du plugin.

1. Exécutez `/ddtoolsets` pour activer ou désactiver des groupes d'[outils MCP spécifiques au produit](#toolsets) .

1. Après avoir effectué toute modification de configuration, redémarrez `copilot` et réauthentifiez le Datadog MCP Server.

1. Vérifiez que vous disposez des [autorisations](#required-permissions) requises pour les ressources Datadog auxquelles vous souhaitez accéder.

<div class="alert alert-info">Consultez le dépôt <a href="https://github.com/datadog-labs/copilot-plugin">copilot-plugin</a> pour connaître toutes les commandes slash et options de configuration disponibles.</div>

[3]: /fr/getting_started/site/

{{% collapse-content title="Configuration manuelle du serveur MCP" level="h4" expanded=false id="copilot-manual" %}}
Si le plugin ne vous est pas accessible, pointez directement Copilot vers l'endpoint du serveur MCP pour votre [site Datadog][4] régional. Endpoint sélectionné ({{< region-param key="dd_site_name" >}}) : <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. Exécutez dans le terminal :
    <pre><code>copilot mcp add --transport http datadog-mcp {{< region-param key="mcp_server_endpoint" >}}</code></pre>

   Sinon, ajoutez à `~/.copilot/mcp-config.json` :
    <pre><code>{
      "mcpServers": {
        "datadog": {
          "type": "http",
          "url": "{{< region-param key="mcp_server_endpoint" >}}"
         }
       }
    }</code></pre>

   Pour vous connecter sans OAuth, ajoutez un objet `headers` à la configuration JSON avec `"Authorization": "Bearer <YOUR_ACCESS_TOKEN>"`. Utilisez un [jeton d'accès personnel ou de service](#personal-or-service-access-token).

1. Pour activer des [outils spécifiques au produit](#toolsets), incluez le paramètre de requête `toolsets` à la fin de l'URL de l'endpoint. Par exemple, cette URL active _uniquement_ les outils APM et Agent Observability (utilisez `toolsets=all` pour activer tous les ensembles d'outils généralement disponibles, ce qui est préférable pour les clients prenant en charge le filtrage des outils) :

   <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

[4]: /fr/getting_started/site/

{{% /collapse-content %}}
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}

<div class="alert alert-danger">Le Datadog MCP Server n'est pas pris en charge pour le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>

{{< /site-region >}}

[1]: https://awesome-copilot.github.com/
[2]: https://github.com/datadog-labs/copilot-plugin

{{% /tab %}}

{{% tab "Cursor" %}}

Installez le [Datadog Plugin][1] depuis la Cursor Marketplace — le plugin inclut le Datadog MCP Server et d'autres ressources.

**Remarque** : Si vous avez précédemment installé le Datadog MCP Server manuellement, supprimez-le de la configuration de l'IDE pour éviter les conflits.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. Vous pouvez installer le plugin depuis la Cursor Marketplace ou depuis Cursor :
   - Depuis la Cursor Marketplace, ouvrez le [Datadog Plugin][1] et cliquez sur {{< ui >}}Add to Cursor{{< /ui >}} .
   - Dans Cursor, accédez à {{< ui >}}Cursor Settings{{< /ui >}} > {{< ui >}}Plugins{{< /ui >}}, puis recherchez le plugin Datadog et cliquez sur {{< ui >}}Add to Cursor{{< /ui >}} .

1. Après l'installation du plugin, tapez `/ddsetup` dans le chat de l'agent pour effectuer la configuration initiale.
1. Vérifiez que vous disposez des [autorisations](#required-permissions) requises pour les ressources Datadog auxquelles vous souhaitez accéder.

[1]: https://cursor.com/marketplace/datadog
[2]: /fr/ide_plugins/vscode/?tab=cursor#installation
[3]: /fr/mcp_server/tools
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Le Datadog MCP Server n'est pas pris en charge pour le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: https://cursor.com/marketplace/datadog
{{% /tab %}}

{{% tab "Devin" %}}

Connectez Devin au Datadog MCP Server en l'activant depuis la MCP Marketplace de Devin. Pour obtenir les instructions correctes, utilisez le sélecteur {{< ui >}}Datadog Site{{< /ui >}} sur le côté droit de cette page de documentation afin de sélectionner votre site.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. Dans Devin, allez dans {{< ui >}}Settings{{< /ui >}} > {{< ui >}}MCP Marketplace{{< /ui >}} et recherchez `Datadog`.
1. Sélectionnez votre site Datadog pour le {{< ui >}}Server URL{{< /ui >}} ; par exemple, votre site sélectionné est {{< region-param key="dd_site_name" code="true" >}}.
1. Installez et activez le Datadog MCP Server, et terminez le flux de connexion OAuth lorsque vous y êtes invité.
1. Vérifiez que vous disposez des [autorisations](#required-permissions) requises pour les ressources Datadog auxquelles vous souhaitez accéder.

<div class="alert alert-info">Pour utiliser des ensembles d'outils spécifiques à un produit, configurez un <a href="https://docs.devin.ai/work-with-devin/mcp#setting-up-a-custom-mcp-server">serveur MCP personnalisé</a> dans Devin et incluez le <code>toolsets</code> requête à la fin de l'URL de l'endpoint. Consultez <a href="#toolsets">Toolsets</a> pour plus d'informations.
</div>

{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Le Datadog MCP Server n'est pas pris en charge pour le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{% /tab %}}

{{% tab "Goose" %}}

Pointez votre agent IA vers l'endpoint du serveur MCP pour votre [site Datadog][3] régional. Pour obtenir les instructions correctes, utilisez le sélecteur {{< ui >}}Datadog Site{{< /ui >}} sur le côté droit de cette page de documentation afin de sélectionner votre site.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Endpoint sélectionné ({{< region-param key="dd_site_name" >}}) : <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. Ajoutez le Datadog MCP Server à Goose en utilisant l'une des méthodes suivantes :
   - **Installation en un clic (recommandé) :** Utilisez le Datadog MCP Server {{< region-param key="goose_mcp_install_deeplink" link="true" text="install deeplink" >}}.
   - **Configuration manuelle :** Suivez les instructions de Goose pour [ajouter un serveur MCP][2], en utilisant l'endpoint listé dans cette section comme URL du serveur HTTP diffusable. Pour modifier la configuration directement, modifiez `~/.config/goose/config.yaml`.

1. Pour activer les [outils spécifiques au produit][1], incluez le paramètre de requête `toolsets` à la fin de l'URL de l'endpoint. Par exemple, cette URL active _uniquement_ les outils APM et Agent Observability :

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

    To enable all generally available toolsets, use `toolsets=all`. This works best for clients that support tool filtering.

1. Lors du lancement de la première session, choisissez votre compte Datadog lorsque vous êtes invité à vous authentifier.

1. Vérifiez que vous disposez des [autorisations](#required-permissions) requises pour les ressources Datadog auxquelles vous souhaitez accéder.

[1]: #toolsets
[2]: https://goose-docs.ai/docs/getting-started/using-extensions#mcp-servers
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Le Datadog MCP Server n'est pas pris en charge pour le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[3]: /fr/getting_started/site/
{{% /tab %}}

{{% tab "Grok Build" %}}

Installez le plugin Datadog depuis la Grok Build Plugin Marketplace. Le plugin intègre le Datadog MCP Server avec des mises à jour automatiques lors de la sortie de nouvelles versions du plugin. Pour plus de détails, consultez le [dépôt Plugin Marketplace][1].

**Remarque** : Si vous avez précédemment installé le Datadog MCP Server manuellement, supprimez-le de votre configuration Grok Build pour éviter les conflits.

[1]: https://github.com/xai-org/plugin-marketplace

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. Dans Grok Build, tapez `/marketplace` pour ouvrir le catalogue Marketplace. Sous xAI Official, recherchez et installez le plugin Datadog.

1. Ouvrez l'onglet **MCP Servers** ou tapez `/mcps`. Sous **Plugin: datadog**, recherchez **datadog-grok** et appuyez sur `i` pour vous authentifier. Sélectionnez votre [site Datadog][2] et terminez le processus de connexion OAuth.

1. Vérifiez que vous disposez des [autorisations](#required-permissions) requises pour les ressources Datadog auxquelles vous souhaitez accéder.

[2]: /fr/getting_started/site/
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Le Datadog MCP Server n'est pas pris en charge pour le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{% /tab %}}

{{% tab "IDE JetBrain" %}}

JetBrains propose les plugins [Junie][1] et [AI Assistant][2] pour sa gamme d'IDE. GitHub propose le plugin [Copilot][4]. Autre possibilité : de nombreux développeurs utilisent une CLI d'agent, telle que Claude Code ou Codex, parallèlement à leur IDE.

Pointez votre plugin vers l'endpoint du serveur MCP pour votre [site Datadog][3] régional. Pour obtenir les instructions correctes, utilisez le sélecteur {{< ui >}}Datadog Site{{< /ui >}} sur le côté droit de cette page de documentation afin de sélectionner votre site.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Endpoint sélectionné ({{< region-param key="dd_site_name" >}}) : <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

{{% collapse-content title="Junie" level="h4" expanded=false id="jetbrains-junie" %}}
1. Allez dans {{< ui >}}Tools{{< /ui >}} > {{< ui >}}Junie{{< /ui >}} > {{< ui >}}MCP Settings{{< /ui >}} et ajoutez le bloc suivant :

    <pre><code>{
      "mcpServers": {
        "datadog": {
          "type": "http",
          "url": "{{< region-param key="mcp_server_endpoint" >}}"
        }
      }
    }
    </code></pre>

1. Pour activer des [outils spécifiques au produit](#toolsets), incluez le paramètre de requête `toolsets` à la fin de l'URL de l'endpoint. Par exemple, cette URL active _uniquement_ les outils APM et Agent Observability (utilisez `toolsets=all` pour activer tous les ensembles d'outils généralement disponibles, ce qui est préférable pour les clients prenant en charge le filtrage des outils) :

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. Vous êtes invité à vous connecter via OAuth. L'indicateur d'état dans les paramètres affiche une coche verte lorsque la connexion est réussie.

1. Vérifiez que vous disposez des [autorisations](#required-permissions) requises pour les ressources Datadog auxquelles vous souhaitez accéder.

{{% /collapse-content %}}

{{% collapse-content title="JetBrains AI Assistant" level="h4" expanded=false id="jetbrains-ai-assistant" %}}
1. Allez dans {{< ui >}}Tools{{< /ui >}} > {{< ui >}}AI Assistant{{< /ui >}} > {{< ui >}}Model Context Protocol (MCP){{< /ui >}} et ajoutez le bloc suivant. Remplacez `<YOUR_ACCESS_TOKEN>` par un [jeton d'accès personnel ou de service](#personal-or-service-access-token) doté des autorisations dont vous avez besoin :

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

1. Pour activer des [outils spécifiques au produit](#toolsets), incluez le paramètre de requête `toolsets` à la fin de l'URL de l'endpoint. Par exemple, cette URL active _uniquement_ les outils APM et Agent Observability (utilisez `toolsets=all` pour activer tous les ensembles d'outils généralement disponibles, ce qui est préférable pour les clients prenant en charge le filtrage des outils) :

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. L'indicateur d'état dans les paramètres affiche une coche verte lorsque la connexion est réussie.

1. Vérifiez que vous disposez des [autorisations](#required-permissions) requises pour les ressources Datadog auxquelles vous souhaitez accéder.

[1]: /fr/account_management/personal-access-tokens/
[2]: /fr/account_management/service-access-tokens/

{{% /collapse-content %}}

{{% collapse-content title="GitHub Copilot" level="h4" expanded=false id="github-copilot" %}}
1. Allez dans {{< ui >}}Tools{{< /ui >}} > {{< ui >}}GitHub Copilot{{< /ui >}} > {{< ui >}}Model Context Protocol (MCP){{< /ui >}} et ajoutez le bloc suivant :

    <pre><code>{
      "servers": {
        "datadog": {
          "type": "http",
          "url": "{{< region-param key="mcp_server_endpoint" >}}"
        }
      }
    }
    </code></pre>

1. Pour activer des [outils spécifiques au produit](#toolsets), incluez le paramètre de requête `toolsets` à la fin de l'URL de l'endpoint. Par exemple, cette URL active _uniquement_ les outils APM et Agent Observability (utilisez `toolsets=all` pour activer tous les ensembles d'outils généralement disponibles, ce qui est préférable pour les clients prenant en charge le filtrage des outils) :

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. Cliquez sur l'élément {{< ui >}}Start{{< /ui >}} qui apparaît dans l'éditeur pour démarrer le serveur. Vous êtes invité à vous connecter via OAuth.

1. Vérifiez que vous disposez des [autorisations](#required-permissions) requises pour les ressources Datadog auxquelles vous souhaitez accéder.

{{% /collapse-content %}}

{{% collapse-content title="CLI d'Agent" level="h4" expanded=false id="jetbrains-agent-clis" %}}
De nombreux développeurs utilisent une CLI d'agent telle que Claude Code ou Codex avec leur IDE JetBrains. Consultez la configuration de ces outils CLI :
- [Claude Code][4]
- [Codex][5]

Le [plugin Datadog pour les IDE JetBrains][3] s'intègre à ces CLI d'agent. Pour une expérience ininterrompue, installez le plugin en même temps que vous configurez le Datadog MCP Server.

[3]: /fr/ide_plugins/idea/
[4]: /fr/mcp_server/setup/?tab=claudecode
[5]: /fr/mcp_server/setup/?tab=codex
{{% /collapse-content %}}
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Le Datadog MCP Server n'est pas pris en charge pour le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: https://plugins.jetbrains.com/plugin/26104-junie-the-ai-coding-agent-by-jetbrains
[2]: https://plugins.jetbrains.com/plugin/22282-jetbrains-ai-assistant
[3]: /fr/getting_started/site/
[4]: https://plugins.jetbrains.com/plugin/17718-github-copilot--your-ai-pair-programmer
{{% /tab %}}

{{% tab "Kiro" %}}

Pointez votre agent IA vers l'endpoint du serveur MCP pour votre [site Datadog][3] régional. Pour obtenir les instructions correctes, utilisez le sélecteur {{< ui >}}Datadog Site{{< /ui >}} sur le côté droit de cette page de documentation afin de sélectionner votre site.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Endpoint sélectionné ({{< region-param key="dd_site_name" >}}) : <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. Ajoutez ce qui suit à votre [fichier de configuration Kiro MCP][2] (`~/.kiro/settings/mcp.json` pour une configuration au niveau de l'utilisateur) :

    <pre><code>{
      "mcpServers": {
        "datadog": {
          "url": "{{< region-param key="mcp_server_endpoint" >}}"
        }
      }
    }</code></pre>

1. Pour activer des [outils spécifiques au produit](#toolsets), incluez le paramètre de requête `toolsets` à la fin de l'URL de l'endpoint. Par exemple, cette URL active _uniquement_ les outils APM et Agent Observability (utilisez `toolsets=all` pour activer tous les ensembles d'outils généralement disponibles, ce qui est préférable pour les clients prenant en charge le filtrage des outils) :

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. Vérifiez que vous disposez des [autorisations](#required-permissions) requises pour les ressources Datadog auxquelles vous souhaitez accéder.

[2]: https://kiro.dev/docs/mcp/configuration/
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Le Datadog MCP Server n'est pas pris en charge pour le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[3]: /fr/getting_started/site/
{{% /tab %}}

{{% tab "OpenCode" %}}

Connectez [OpenCode][3] au Datadog MCP Server avec le [plugin officiel Datadog OpenCode][2] (en préversion). Le plugin écrit et maintient l'entrée du serveur MCP dans votre `opencode.json` et expose les outils `ddsetup`, `ddconfig` et `ddtoolsets` que l'agent utilise pour gérer la configuration, les changements de site et la sélection de l'[ensemble d'outils](#toolsets).

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}

1. Ajoutez le plugin à votre fichier de configuration `opencode.json`. Créez le fichier s'il n'existe pas :

   <pre><code>{
     "plugin": ["@datadog/opencode-plugin"]
   }</code></pre>

    If a `plugin` array already exists, add `"@datadog/opencode-plugin"` to it.

    If you previously configured the Datadog MCP Server manually in `opencode.json`, remove or disable that entry to avoid conflicts with the plugin.

1. Redémarrez OpenCode. Le paquet est récupéré depuis npm au démarrage.

1. Demandez à l'agent d'exécuter `ddsetup`. Le plugin parcourt la sélection du site.

1. Redémarrez OpenCode pour activer le serveur MCP et terminez le flux de connexion OAuth lorsque vous y êtes invité.

1. Vérifiez que vous disposez des [autorisations](#required-permissions) requises pour les ressources Datadog auxquelles vous souhaitez accéder.

1. Pour activer les [outils spécifiques au produit](#toolsets), demandez à l'agent d'exécuter `ddtoolsets`.

Après la configuration, demandez à l'agent d'exécuter `ddconfig` pour changer votre site Datadog ou résoudre les problèmes de connexion.

{{% collapse-content title="Configuration manuelle" level="h4" expanded=false id="opencode-manual" %}}
Pour configurer le serveur MCP sans le plugin, ajoutez ce qui suit à votre fichier de configuration `opencode.json`.

Endpoint sélectionné ({{< region-param key="dd_site_name" >}}) : <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

<pre><code>{
  "mcp": {
    "datadog": {
      "type": "remote",
      "url": "{{< region-param key="mcp_server_endpoint" >}}",
      "enabled": true
    }
  }
}</code></pre>

Pour activer des [outils spécifiques au produit](#toolsets), ajoutez le paramètre de requête `toolsets` à la fin de l'URL de l'endpoint : Par exemple, cette URL active _uniquement_ les outils APM et Agent Observability :

<pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

Pour activer tous les ensembles d'outils en disponibilité générale (à l'exception de l'ensemble d'outils [`chat`][2]), utilisez `toolsets=all`. Cela fonctionne mieux pour les clients qui prennent en charge le filtrage des outils.
{{% /collapse-content %}}

[1]: /fr/getting_started/site/
[2]: /fr/mcp_server/tools/#chat
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Le Datadog MCP Server n'est pas pris en charge pour le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[2]: https://github.com/datadog-labs/opencode-plugin
[3]: https://opencode.ai/
{{% /tab %}}

{{% tab "Pi" %}}

Installez le [plugin Datadog Pi][1] pour connecter l'[agent de codage Pi][2] au Datadog MCP Server. Le plugin gère l'authentification, les connexions à une ou plusieurs organisations Datadog et la sélection des [ensembles d'outils](#toolsets).

[1]: https://github.com/datadog-labs/pi-plugin
[2]: https://pi.dev/

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. Installez le plugin :

   <pre><code>pi install npm:@datadog/pi-plugin</code></pre>

1. Redémarrez Pi.

1. Exécutez `/datadog` dans Pi pour ouvrir l'écran de connexion. Sélectionnez votre [site Datadog][3] et terminez le flux de connexion OAuth dans votre navigateur. Votre première connexion devient celle par défaut.

1. Exécutez `/datadog toolsets` pour activer ou désactiver des groupes d'[outils MCP spécifiques au produit](#toolsets).

1. Vérifiez que vous disposez des [autorisations](#required-permissions) requises pour les ressources Datadog auxquelles vous souhaitez accéder.

Pour connecter une autre organisation Datadog, exécutez `/datadog` et sélectionnez {{< ui >}}Connect another organization{{< /ui >}}. Si votre autorisation expire, exécutez `/datadog` et sélectionnez {{< ui >}}Sign in again{{< /ui >}}. Après avoir mis à jour le plugin, exécutez `/reload` dans Pi.

<div class="alert alert-info">Consultez le <a href="https://github.com/datadog-labs/pi-plugin">dépôt du plugin</a> pour connaître toutes les commandes disponibles, l'authentification par clé d'API pour une utilisation sans interface graphique et les options de configuration.</div>

[3]: /fr/getting_started/site/
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Le Datadog MCP Server n'est pas pris en charge pour le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{% /tab %}}

{{% tab "VS Code" %}}

Pour Copilot, installez le [plugin Datadog Copilot][2] depuis la marketplace. Pour plus d'informations, consultez les instructions relatives à la [Copilot CLI][3].

Pour les autres extensions et CLI, l'[extension Cursor et VS Code][1] de Datadog fournit un assistant de configuration pour le Datadog MCP Server.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. Installez l'[extension Datadog][2]. Si l'extension est déjà installée, assurez-vous qu'elle est à jour.
1. Connectez-vous à votre compte Datadog.
1. **Redémarrez l'IDE.**
1. Exécutez {{< ui >}}Datadog: Open MCP Configuration Assistant{{< /ui >}} et suivez les instructions pour configurer le Datadog MCP Server.
1. Vérifiez que vous disposez des [autorisations](#required-permissions) requises pour les ressources Datadog auxquelles vous souhaitez accéder.

La connexion au Datadog MCP Server est gérée par Copilot (ou l'agent que vous utilisez), et non par l'extension Datadog. Vous devez autoriser le Datadog MCP Server indépendamment de l'extension.

[2]: /fr/ide_plugins/vscode/?tab=vscode#installation
[3]: /fr/mcp_server/tools
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Le Datadog MCP Server n'est pas pris en charge pour le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: /fr/ide_plugins/vscode/
[2]: https://awesome-copilot.github.com/plugins/#file=plugins%2Fdatadog
[3]: /fr/mcp_server/setup/?tab=copilotcli
{{% /tab %}}

{{% tab "Warp" %}}

[Warp][1] est un terminal agentique avec prise en charge native de MCP. Pointez l'agent Warp vers l'endpoint du serveur MCP pour votre [site Datadog][2] régional. Pour obtenir les instructions correctes, utilisez le sélecteur {{< ui >}}Datadog Site{{< /ui >}} sur le côté droit de cette page de documentation afin de sélectionner votre site.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Endpoint sélectionné ({{< region-param key="dd_site_name" >}}) : <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. Dans l'application Warp, accédez à {{< ui >}}Settings{{< /ui >}} > {{< ui >}}MCP Servers{{< /ui >}} et cliquez sur {{< ui >}}\+ Add{{< /ui >}}.

1. Collez la configuration suivante :

    <pre><code>{
      "Datadog": {
        "url": "{{< region-param key="mcp_server_endpoint" >}}"
      }
    }</code></pre>

    To enable [product-specific tools](#toolsets), include the `toolsets` query parameter at the end of the endpoint URL. For example, this URL enables _only_ APM and Agent Observability tools (use `toolsets=all` to enable all generally available toolsets (except for the [`chat` toolset][1]), best for clients that support tool filtering):

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. Cliquez sur {{< ui >}}Start{{< /ui >}} sur le serveur Datadog. Warp ouvre votre navigateur pour terminer le flux de connexion OAuth. Les informations d'identification sont stockées en toute sécurité sur votre appareil et réutilisées pour les sessions futures.

1. Vérifiez que vous disposez des [autorisations](#required-permissions) requises pour les ressources Datadog auxquelles vous souhaitez accéder.

[1]: /fr/mcp_server/tools/#chat

{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Le Datadog MCP Server n'est pas pris en charge pour le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: https://www.warp.dev/
[2]: /fr/getting_started/site/
{{% /tab %}}

{{% tab "Other" %}}

Pour la plupart des autres [clients pris en charge](#supported-clients), utilisez ces instructions.

Indiquez à votre agent IA l'endpoint du serveur MCP pour votre [site Datadog][1] régional. Pour obtenir les instructions correctes, utilisez le sélecteur {{< ui >}}Datadog Site{{< /ui >}} sur le côté droit de cette page de documentation afin de sélectionner votre site.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Endpoint sélectionné ({{< region-param key="dd_site_name" >}}) : <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. Ajoutez le Datadog MCP Server au fichier de configuration de votre client en utilisant le transport HTTP et l'URL de l'endpoint de votre site. Par exemple :

    <pre><code>{
      "mcpServers": {
        "datadog": {
          "type": "http",
          "url": "{{< region-param key="mcp_server_endpoint" >}}"
        }
      }
    }</code></pre>

1. Pour activer des [outils spécifiques au produit](#toolsets), incluez le paramètre de requête `toolsets` à la fin de l'URL de l'endpoint. Par exemple, cette URL active _uniquement_ les outils APM et Agent Observability (utilisez `toolsets=all` pour activer tous les ensembles d'outils en disponibilité générale (à l'exception de l'ensemble d'outils [`chat`][1]), ce qui est préférable pour les clients qui prennent en charge le filtrage des outils) :

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. Vérifiez que vous disposez des [autorisations](#required-permissions) requises pour les ressources Datadog auxquelles vous souhaitez accéder.

[1]: /fr/mcp_server/tools/#chat

{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Le Datadog MCP Server n'est pas pris en charge pour le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>

{{< /site-region >}}

[1]: /fr/getting_started/site/
{{% /tab %}}
{{< /tabs >}}

## Endpoints du MCP Server {#mcp-server-endpoints}

Chaque [site Datadog][86] possède son propre endpoint du MCP Server. Pour construire l'endpoint de votre site, ajoutez `mcp.` avant votre paramètre de site et ajoutez `/v1/mcp` à la fin. Utilisez l'endpoint qui correspond au site où votre organisation Datadog est hébergée :

| Site    | Paramètre de site      | Endpoint du MCP Server                     |
|---------|---------------------|-----------------------------------------|
| US1     | `datadoghq.com`     | `https://mcp.datadoghq.com/v1/mcp`      |
| US3     | `us3.datadoghq.com` | `https://mcp.us3.datadoghq.com/v1/mcp`  |
| US5     | `us5.datadoghq.com` | `https://mcp.us5.datadoghq.com/v1/mcp`  |
| EU1     | `datadoghq.eu`      | `https://mcp.datadoghq.eu/v1/mcp`       |
| AP1     | `ap1.datadoghq.com` | `https://mcp.ap1.datadoghq.com/v1/mcp`  |
| AP2     | `ap2.datadoghq.com` | `https://mcp.ap2.datadoghq.com/v1/mcp`  |
| UK1     | `uk1.datadoghq.com` | `https://mcp.uk1.datadoghq.com/v1/mcp`  |
| US1-FED | `ddog-gov.com`      | Non pris en charge                           |
| US2-FED | `us2.ddog-gov.com`  | Non pris en charge                           |

## Ensembles d'outils {#toolsets}

Le Datadog MCP Server prend en charge les _ensembles d'outils_, qui vous permettent d'utiliser uniquement les [outils MCP][49] dont vous avez besoin, économisant ainsi un espace précieux dans la fenêtre de contexte. Pour utiliser un ensemble d'outils, incluez le paramètre de requête `toolsets` dans l'URL de l'endpoint lors de la connexion au serveur MCP ([authentification distante](#authentication) uniquement).

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Utilisez `toolsets=all` pour activer tous les ensembles d'outils généralement disponibles (à l'exception de l'ensemble d'outils [`chat`][18]) en une seule fois. L'activation de tous les ensembles d'outils augmente le nombre de définitions d'outils envoyées à votre client IA, ce qui consomme de l'espace dans la fenêtre de contexte. `toolsets=all` fonctionne mieux avec les clients qui prennent en charge la recherche d'outils.

Les outils en préversion et l'ensemble d'outils [`chat`][18] ne sont pas inclus dans `toolsets=all`. Pour les utiliser, ajoutez explicitement l'ensemble d'outils au paramètre `toolsets` (par exemple, `?toolsets=all,apm,chat`).

Par exemple, en fonction de votre [site Datadog][17] sélectionné ({{< region-param key="dd_site_name" >}}) :

- Récupérer uniquement les outils Core (c'est la valeur par défaut si `toolsets` n'est pas spécifié) :
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}</code></pre>

- Récupérer uniquement les outils liés à Synthetic Testing :
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=synthetics</code></pre>

- Récupérer les outils Core, Synthetic Testing et Software Delivery :
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,synthetics,software-delivery</code></pre>

- Récupérez tous les outils généralement disponibles (à l'exception de l'ensemble d'outils [`chat`][18]) :
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=all</code></pre>

[17]: /fr/getting_started/site/#navigate-the-datadog-documentation-by-site
[18]: /fr/mcp_server/tools/#chat
{{< /site-region >}}

<div class="alert alert-info">Pour l'interface de ligne de commande Codex, utilisez le <code>X-Datadog-MCP-Toolsets</code> en-tête décrit dans les <a href="?tab=codex">instructions de configuration de Codex</a>, et non le paramètre de requête décrit ici.</div>

### Omettez des outils spécifiques {#omit-specific-tools}

Utilisez le paramètre de requête `omit_tools` pour supprimer des outils spécifiques de la liste finale des outils.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Exemples pour votre site sélectionné ({{< region-param key="dd_site_name" >}}) :

- Omettez des outils de l'ensemble par défaut :
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}?omit_tools=search_datadog_logs,search_datadog_spans</code></pre>

- Sélectionnez des ensembles d'outils, puis omettez un outil :
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,software-delivery&omit_tools=search_datadog_incidents</code></pre>

- Commencez par tous les ensembles d'outils généralement disponibles, puis omettez les outils d'écriture :
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=all&omit_tools=create_datadog_notebook,edit_datadog_notebook</code></pre>
{{< /site-region >}}

Fournissez les noms des outils sous forme de liste séparée par des virgules. Lorsque les deux paramètres sont présents, le serveur résout `toolsets` en premier, puis supprime les outils correspondants dans `omit_tools`. Si `omit_tools` inclut des noms d'outils inconnus, le serveur émet un avertissement et continue.

### Ensembles d'outils disponibles {#available-toolsets}

Ces ensembles d'outils sont généralement disponibles. Consultez [Datadog MCP Server Tools][49] pour une référence complète des outils disponibles organisés par ensemble d'outils, avec des exemples de prompts.

- `core` : l'ensemble d'outils par défaut pour les logs, les métriques, les traces, les dashboards, les monitors, les incidents, les hôtes, les services, les événements, les notebooks, l'exécution de code et la documentation.
- `alerting` : Outils pour valider et créer des monitors, rechercher des groupes de monitors, récupérer des modèles de monitors, analyser la couverture des monitors et rechercher, créer et mettre à jour des SLO.
- `apm` : Outils pour l'[APM][34], notamment pour analyser les erreurs et la latence dans les services et les traces, repérer les possibilités d'optimisation et examiner la configuration de l'ingestion et de la rétention. Certains outils de cet ensemble d'outils sont en version Preview et ne sont disponibles que lorsque vous demandez `apm` par son nom et que vous disposez d'un accès Preview ([inscrivez-vous][45]). Consultez [Datadog MCP Server Tools][49] pour plus de détails.
- `audit-trail` : Outils pour [Audit Trail][70], incluant la recherche et la récupération d'événements Audit Trail et la formation de requêtes de recherche Audit Trail.
- `cases` : Outils pour [Work Management][42], notamment pour créer, rechercher et mettre à jour des éléments de travail (cases), et y ajouter des commentaires ; gérer des projets ; relier les éléments de travail entre eux et à des tickets Jira ; gérer les pièces jointes ; et trouver des utilisateurs auxquels attribuer ces éléments. Certains outils de cet ensemble d'outils sont en version Preview et ne sont disponibles que si vous demandez `cases` par son nom. Consultez [Datadog MCP Server Tools][49] pour plus de détails.
- `chat` : Outils pour interagir avec [Bits Chat][73], incluant l'envoi de messages, la récupération de l'historique des conversations et la liste des conversations.
- `cloud-resources` : Outils pour rechercher des ressources cloud et leurs relations, et pour schématiser l'infrastructure cloud. Certains outils de cet ensemble d'outils sont en version Preview et ne sont disponibles que si vous demandez `cloud-resources` par son nom. Consultez [Datadog MCP Server Tools][49] pour plus de détails.
- `code-exec` : Outils permettant d'exécuter du JavaScript rédigé par l'agent dans un bac à sable géré par Datadog, avec un accès direct aux API de Datadog, pour mener des investigations portant sur plusieurs signaux et explorer des données de manière ponctuelle en un seul appel. Ces outils sont également inclus dans l'ensemble d'outils par défaut `core`. Consultez [Code Execution with the MCP Server][76] pour plus d'informations.
- `cost` : Outils pour [Cloud Cost Management][63], incluant la liste des recommandations d'économies de coûts classées par économies quotidiennes potentielles estimées.
- `dashboards` : Outils pour récupérer, créer, mettre à jour et supprimer des [dashboards][46], ainsi que pour consulter la référence du schéma des widgets et valider ce schéma.
- `data-observability` : Outils pour [Data Observability][69], incluant la recherche dans le catalogue de données, l'analyse de lignage, la surveillance de la qualité des données, ainsi que des recommandations de coût et de performance pour les entrepôts de données et les jobs Spark.
- `data-streams` : Outils pour [Data Streams Monitoring][102], incluant l'inspection des configurations de topics, de brokers et de clients Kafka ; la navigation dans les schémas du Schema Registry ; la lecture de messages ; ainsi que la création, la mise à jour et la suppression de topics.
- `dbm` : Outils pour interagir avec [Database Monitoring][33].
- `ddsql` : Outils pour interroger les données Datadog à l'aide de [DDSQL][44], un dialecte SQL prenant en charge les ressources d'infrastructure, les logs, les métriques, le RUM, les spans et d'autres sources de données Datadog.
- `derived-metrics` : Outils pour créer, mettre à jour et supprimer des [métriques dérivées][85] à partir de formules et de requêtes de métriques nommées.
- `documentation` : Outils pour rechercher et lire la documentation Datadog publiée, avec des URL sources que votre agent peut citer. Ces outils sont également inclus dans l'ensemble d'outils par défaut `core`.
- `ecs` : Outils pour rechercher et décrire les ressources [Amazon ECS][98] et récupérer les définitions de tâches surveillées par Datadog, sur tous les comptes et régions AWS.
- `error-tracking` : Outils pour interagir avec Datadog [Error Tracking][32].
- `feature-flags` : Outils pour gérer les [indicateurs de fonctionnalité][35], notamment pour créer, répertorier et mettre à jour ces indicateurs et leurs environnements.
- `governance` : Outils pour [Governance Console][78], incluant les insights de gouvernance, les contrôles, les détections, les atténuations, les limites, les bonnes pratiques et les règles de tags.
- `idp` : Outils pour [Internal Developer Portal][103], incluant la recherche d'entités dans le catalogue Datadog et la découverte des types d'entités, des attributs et des relations pris en charge par chaque type.
- `investigator` : Outils pour déclencher, rechercher et orienter les investigations [Bits Investigation][74], ainsi que pour rechercher et récupérer les exécutions [Bits Autonomous Operations][105]. Gérez les [périmètres d'Autonomous Ops][99] qui trient et étudient automatiquement les alertes.
- `kubernetes` : Outils pour rechercher et décrire les ressources [Kubernetes][51] et récupérer les manifestes sur tous les clusters.
- `kubernetes-ops-center` : Outils pour inspecter la charge du serveur API [Kubernetes][51] et l'identité à l'origine de cette charge.
- `llmobs` : Outils pour rechercher et analyser les spans et les expériences d'[Agent Observability][36].
- `logs-configuration` : Outils pour afficher, créer, mettre à jour, supprimer et réorganiser les [pipelines de logs][82], les [index][83] et les [archives][84].
- `networks` : Outils pour l'analyse de [Cloud Network Monitoring][37] et pour [Network Device Monitoring][38].
- `notebooks` : Outils étendus pour les [notebooks][54], au-delà des outils de notebooks inclus dans l'ensemble d'outils `core`.
- `observability-pipelines` : Outils pour [Observability Pipelines][81], notamment pour inspecter les pipelines existants et concevoir, valider et créer de nouveaux pipelines.
- `onboarding` : Outils d'intégration agentique pour l'installation et la configuration guidées de Datadog.
- `processes` : Outils pour rechercher des observations récentes de [Live Processes][89] sur vos hosts.
- `product-analytics` : Outils pour interagir avec les requêtes de [Product Analytics][41].
- `profiling` : Outils pour découvrir, explorer et analyser les données du [Continuous Profiler][58].
- `reference-tables` : Outils pour gérer les [Reference Tables][48], y compris la liste des tables, la lecture des lignes, l'ajout de lignes et la création de tables à partir du stockage cloud.
- `remote-actions` : Outils de diagnostic et de remédiation sur le host via le Private Action Runner de l'Agent, notamment des commandes shell en lecture seule et de remédiation ; des exports du statut, de la configuration, des diagnostics et du contexte DogStatsD de l'Agent ; ainsi que la lecture des ressources et des événements Kubernetes via le Cluster Agent. Certains outils de cet ensemble sont en version Preview et ne sont disponibles que si vous demandez `remote-actions` par son nom. Consultez [Datadog MCP Server Tools][49] pour plus de détails.
- `rum` : Outils pour le [Real User Monitoring][57], y compris la résolution des applications, la synthèse des performances, la présentation d'informations agrégées, la surveillance et la gestion des opérations, l'exploration des métriques, la gestion des filtres de rétention et la gestion des métriques RUM personnalisées.
- `security` : Outils pour l'analyse de sécurité du code et la recherche de [signaux de sécurité][39] et de [résultats de sécurité][40].
- `sheets` : Outils pour créer, lire, mettre à jour et supprimer des [feuilles de calcul Datadog][75].
- `signals` : Outils pour récupérer les [histoires Watchdog et les historiques d'alertes de moniteurs][104] pour un service.
- `software-delivery` : Outils pour interagir avec Software Delivery ([CI Visibility][30] et [Test Optimization][31]).
- `synthetics` : Outils pour interagir avec les [tests Synthetic][29] de Datadog.
- `widgets` : Outils pour la visualisation, la validation et la conversion de type des widgets de [dashboard][46] et de [notebooks][54].
- `workflows` : Outils pour le [Workflow Automation][43], y compris la liste, l'inspection, l'exécution et la configuration des workflows pour une utilisation par des agents.

###  : Prévisualisez les ensembles d'outils {#preview-toolsets}

Ces ensembles d'outils sont en préversion et ne sont pas inclus dans l'alias `all` ; demandez-les explicitement par leur nom. Les exigences d'accès varient selon l'ensemble d'outils, comme indiqué ci-dessous. Lorsqu'un formulaire de préversion de produit est indiqué, inscrivez-vous via celui-ci ou contactez le [support Datadog][47] pour demander l'accès.
- `fleet-automation` : ([S'inscrire][101]) Outils pour surveiller et gérer les déploiements du Datadog Agent, les plannings de mise à niveau, ainsi que les versions de l'Agent et des paquets sur l'ensemble du parc de hosts d'une organisation avec [Fleet Automation][100].
- `gpu-monitoring` : Outils pour le [GPU Monitoring][90], y compris la liste des déploiements d'inférence LLM auto-hébergés, la mesure de leurs performances de service, l'inspection de leur configuration, le profilage de leurs passes avant et le classement et le suivi des noyaux GPU. Contactez votre Customer Success Manager pour obtenir l'accès.
- `live-debugger` : Outils pour déboguer les applications en cours d'exécution avec les logpoints du [Live Debugger][77], qui instrumentent le code pour capturer les variables d'exécution et l'état d'exécution sans redéploiement.
- `on-call` : Outils pour [Datadog On-Call][96], y compris la recherche et la création de pages, la recherche des personnes d'astreinte pour une équipe ou un planning, la consultation des calendriers de planning, la gestion des remplacements de planning et l'analyse de l'activité On-Call.

## Clients pris en charge {#supported-clients}

| Client | Développeur | Notes |
|--------|------|------|
| [Antigravity][87] | Google | Le [plugin Antigravity][88] Datadog est recommandé. |
| [ChatGPT][59] | OpenAI | En préversion, et disponible uniquement pour les clients US1. |
| [Cursor][3] | Cursor | [Plugin Cursor][15] Datadog recommandé. |
| [Claude Code][4] | Anthropic | [Plugin Claude Code][55] Datadog recommandé. |
| [Claude][19] | Anthropic | [Claude Connector][56] Datadog recommandé. Inclut Claude Cowork. |
| [Codex CLI][6] | OpenAI | |
| [Copilot CLI][64] | Microsoft | [Copilot plugin][16] Datadog recommandé. |
| [Grok Build][71] | SpaceXAI | [Grok Build plugin][72] Datadog recommandé. |
| [Warp][28] | Warp | |
| [VS Code][7] | Microsoft | [Copilot plugin][16] Datadog recommandé. |
| [JetBrains IDEs][18] | JetBrains | [Datadog plugin][18] recommandé. |
| [Kiro][9], [Kiro CLI][10] | Amazon Web Services | |
| [Goose][8] | Agentic AI Foundation | |
| [OpenCode][52] | SST | Datadog [OpenCode plugin][53] recommandé. |
| [Pi][94] | Earendil | Le [plugin Pi][95] Datadog est recommandé. |
| [Cline][11] | Divers | Voir l'onglet {{< ui >}}Other{{< /ui >}} ci-dessus. |

<div class="alert alert-info">Le Datadog MCP Server est en cours de développement avancé, et d'autres clients pris en charge pourraient devenir disponibles.</div>

## Autorisations requises {#required-permissions}

Le Datadog MCP Server nécessite à la fois des [autorisations de rôle utilisateur](#user-role-permissions) et un [accès à l'échelle de l'organisation](#organization-wide-access). Consultez les sections suivantes pour plus de détails.

Pour un aperçu complet des contrôles d'accès MCP, y compris la manière de restreindre les actions qu'un client IA donné peut effectuer, consultez [Access Control pour MCP][91].

### Autorisations du rôle utilisateur {#user-role-permissions}

Les outils du serveur MCP nécessitent les [autorisations de rôle utilisateur Datadog][22] suivantes :

| Autorisation | Requis pour |
|------------|-------------|
| <code style="white-space:nowrap">mcp_read</code> | Outils qui lisent des données depuis Datadog (par exemple, interroger des monitors, rechercher des logs, récupérer des dashboards) |
| <code style="white-space:nowrap">mcp_write</code> | Outils qui créent ou modifient des ressources dans Datadog (par exemple, créer des monitors, mettre en sourdine des hosts) |

En plus de `mcp_read` ou `mcp_write`, les utilisateurs ont besoin des autorisations Datadog standard pour la ressource sous-jacente. Par exemple, l'utilisation d'un outil MCP qui lit les monitors nécessite à la fois `mcp_read` et l'autorisation [Monitors Read][24]. Consultez [Datadog Role Permissions][25] pour obtenir la liste complète des autorisations au niveau de la ressource.

Les utilisateurs disposant du {{< ui >}}Datadog Standard Role{{< /ui >}} ont les deux autorisations du serveur MCP par défaut. Si votre organisation utilise des [rôles personnalisés][23], ajoutez les autorisations manuellement :
1. Accédez à [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Roles{{< /ui >}}][26] en tant qu'administrateur et cliquez sur le rôle que vous souhaitez mettre à jour.
1. Cliquez sur {{< ui >}}Edit Role{{< /ui >}} (icône crayon).
1. Sous la liste des autorisations, cochez les cases {{< ui >}}MCP Read{{< /ui >}} et {{< ui >}}MCP Write{{< /ui >}}.
1. Sélectionnez toute autre autorisation au niveau de la ressource dont vous avez besoin pour le rôle.
1. Cliquez sur {{< ui >}}Save{{< /ui >}}.

### Accès à l'échelle de l'organisation {#organization-wide-access}

Les outils du MCP Server nécessitent également un accès MCP global à l'échelle de l'organisation ainsi que des capacités d'écriture, que les administrateurs de l'organisation gèrent dans [Organization Settings][27]. Les deux paramètres doivent être activés pour autoriser l'accès au Datadog MCP Server et à ses outils :

| Paramètre de l'organisation | Description |
|---------|-------------|
| {{< ui >}}MCP Access{{< /ui >}} | Autorise l'accès au Datadog MCP Server. Activé par défaut. Lorsqu'il est désactivé, les utilisateurs ne peuvent accéder à aucune fonctionnalité MCP, quelles que soient les autorisations de rôle individuelles. Cela permet aux organisations de désactiver complètement le MCP Server. |
| {{< ui >}}MCP Write Access{{< /ui >}} | Autorise l'accès aux outils du MCP Server qui créent ou modifient des ressources, tels que `create_datadog_monitor`. Activé par défaut. Lorsqu'il est désactivé, le MCP Server masque les outils d'écriture à tous les utilisateurs, quelles que soient les autorisations de rôle individuelles. Consultez [Dépannage](#write-tools-are-missing) pour plus d'informations. |

### Restreindre l'accès réseau {#restrict-network-access}

Pour contrôler quels réseaux peuvent se connecter au Datadog MCP Server, activez la [liste d'autorisation IP][68]. Cela empêche les utilisateurs de se connecter au serveur MCP depuis des origines non approuvées, même s'ils disposent des autorisations requises.

## Authentification {#authentication}

Pour la plupart des utilisateurs, OAuth 2.0 est la méthode d'authentification recommandée, et votre client MCP la gère lors de la configuration. Utilisez un jeton d'accès personnel ou de service uniquement lorsque vous ne pouvez pas effectuer le flux OAuth, par exemple sur un serveur ou dans un environnement CI.

### OAuth 2.0 (recommandé) {#oauth-20-recommended}

La plupart des clients terminent automatiquement le flux OAuth 2.0 lors de la configuration. Sélectionnez votre client en haut de cette page pour obtenir des instructions. Avec OAuth, vous ne gérez pas directement les identifiants à longue durée de vie. Pour plus de détails, consultez la [spécification d'autorisation MCP][14].

#### Sous-domaines personnalisés {#custom-subdomains}

Si votre organisation se connecte via un sous-domaine personnalisé, tel que `<SUBDOMAIN>.datadoghq.com`, ajoutez le paramètre de requête `subdomain` à l'URL de l'endpoint. Le client MCP utilise cette valeur pour envoyer le flux OAuth directement vers votre sous-domaine. Sans cela, le flux démarre sur le domaine Datadog par défaut ; les utilisateurs déjà connectés sur leur sous-domaine sont donc redirigés et doivent se reconnecter avant de pouvoir être autorisés.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Par exemple, en fonction de votre [site Datadog][17] sélectionné ({{< region-param key="dd_site_name" >}}) :

<pre><code>{{< region-param key="mcp_server_endpoint" >}}?subdomain=&lt;SUBDOMAIN&gt;</code></pre>

Pour combiner `subdomain` avec [des ensembles d'outils](#toolsets) ou d'autres paramètres de requête, séparez-les avec `&` :

<pre><code>{{< region-param key="mcp_server_endpoint" >}}?subdomain=&lt;SUBDOMAIN&gt;&amp;toolsets=apm,llmobs</code></pre>

[17]: /fr/getting_started/site/#navigate-the-datadog-documentation-by-site
{{< /site-region >}}

#### Révoquer l'accès OAuth {#revoke-oauth-access}

Lorsque vous autorisez un client MCP, Datadog crée une autorisation de consentement limitée à votre compte utilisateur, à ce client et à l'organisation que vous avez sélectionnée pendant le flux OAuth. La révocation de l'autorisation invalide les identifiants du client, et celui-ci doit effectuer à nouveau le flux OAuth pour se reconnecter. 

**Remarque** : Un client qui détient déjà un jeton d'accès valide peut continuer à effectuer des requêtes jusqu'à l'expiration de ce jeton. La révocation l'empêche d'en obtenir un nouveau.

Pour révoquer votre propre accès pour un client :

1. Dans Datadog, accédez à [**Personal Settings > Authorized Apps**][79].
2. Recherchez le client MCP que vous souhaitez déconnecter et survolez-le pour afficher une icône de suppression.
3. Cliquez sur l'icône de suppression et, depuis la fenêtre modale, révoquez l'autorisation.

Répétez l'opération pour chaque client et chaque organisation pour lesquels vous avez donné votre autorisation.


La révocation d'une autorisation n'a aucun effet sur les jetons d'accès personnel, les jetons d'accès de service ou les clés d'API et d'application. Supprimez ou renouvelez ces jetons et ces clés sur leurs pages de gestion respectives.

Les administrateurs peuvent désactiver un client IA ou lui retirer des portées spécifiques pour l'ensemble de l'organisation. Pour ce faire, utilisez la page [{{< ui >}}Mobile and Third-Party Access{{< /ui >}}][92]. Consultez [Restreindre les actions pour un client IA spécifique][93].

### Jeton d'accès personnel ou de service {#personal-or-service-access-token}

Pour une authentification basée sur les en-têtes, utilisez un [Jeton d'accès personnel (PAT)][66] ou un [Jeton d'accès de service (SAT)][67] Datadog. Transmettez le jeton en tant que jeton bearer dans l'en-tête `Authorization`. Aucune clé d'API n'est requise.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Par exemple, en fonction de votre [site Datadog][17] sélectionné ({{< region-param key="dd_site_name" >}}) :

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

[17]: /fr/getting_started/site/#navigate-the-datadog-documentation-by-site
{{< /site-region >}}

Utilisez un PAT pour un utilisateur individuel. Pour les workflows partagés ou automatisés, utilisez un SAT provenant d'un [compte de service][13] qui ne dispose que des autorisations requises. Pour les périmètres, la gestion des jetons et d'autres méthodes d'authentification, consultez la documentation sur les [PAT][66] et les [SAT][67].

Pour limiter les actions d'une connexion basée sur un jeton :

- Sélectionnez uniquement les périmètres dont l'agent a besoin. Les périmètres sont requis pour les PAT et les SAT.
- Définissez une date d'expiration. Les PAT expirent toujours. Les SAT peuvent être créés sans expiration ; définissez donc une date d'expiration, sauf si le workflow nécessite un jeton à longue durée de vie.
- Saisissez vous-même le jeton dans la configuration de votre client MCP. Ne le collez jamais dans une invite et ne demandez jamais à l'agent de l'écrire dans un fichier. Si votre client peut lire les valeurs d'en-tête à partir de variables d'environnement, faites référence au jeton au moyen d'une variable d'environnement ou d'un gestionnaire de secrets au lieu de le stocker en texte clair. Consultez [Maintenir les identifiants hors des conversations avec les agents IA][97].

**Remarque** : Les [périmètres de l'application OAuth][93] d'un client IA ne s'appliquent pas aux connexions basées sur des jetons. Ces connexions disposent des mêmes droits d'accès que le jeton. Consultez [Access Control pour MCP][91].

### Clés d'API et d'application {#api-and-application-keys}

<div class="alert alert-warning">Datadog ne recommande pas les clés d'API et d'application pour les connexions au MCP Server. Les clés d'application n'ont pas de périmètre défini par défaut et n'expirent jamais. Utilisez plutôt un <a href="#personal-or-service-access-token">Jeton d'accès personnel ou de service</a>.</div>

Le MCP Server accepte toujours les en-têtes `dd-api-key` et `dd-application-key` pour les configurations existantes. Pour migrer, créez un PAT ou un SAT avec les périmètres dont votre agent a besoin, remplacez les deux en-têtes par un en-tête `Authorization: Bearer`, puis révoquez la [clé d'application][1] si rien d'autre ne l'utilise.

### Ajout de clients OAuth {#adding-oauth-clients}

Pour autoriser une URL de redirection, ouvrez [{{< ui >}}MCP OAuth Redirect URLs{{< /ui >}}][80] dans Organization Settings, saisissez l'URL et sélectionnez {{< ui >}}Add URL{{< /ui >}}.

Si vous êtes un partenaire ou un fournisseur ajoutant Datadog à un répertoire MCP pour votre plateforme d'agent IA, soumettez votre demande via le [formulaire d'inscription des partenaires technologiques][61] de Datadog.

## Tester l'accès au serveur MCP {#test-access-to-the-mcp-server}

1. Installez l'[inspecteur MCP][2], un outil de développement pour tester et déboguer les serveurs MCP.

   ```bash
   npx @modelcontextprotocol/inspector
   ```
2. Dans l'interface utilisateur web de l'inspecteur, pour {{< ui >}}Transport Type{{< /ui >}}, sélectionnez {{< ui >}}Streamable HTTP{{< /ui >}}.
3. Pour {{< ui >}}URL{{< /ui >}}, saisissez l'endpoint du serveur MCP pour votre site Datadog régional.
   {{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
   Par exemple, pour {{< region-param key="dd_site_name" >}}: <code>{{< region-param key="mcp_server_endpoint" >}}</code>
   {{< /site-region >}}
4. Cliquez sur {{< ui >}}Connect{{< /ui >}}, puis accédez à {{< ui >}}Tools{{< /ui >}} > {{< ui >}}List Tools{{< /ui >}}.
5. Vérifiez si les [outils disponibles][12] apparaissent.

## Dépannage {#troubleshooting}

### Les outils d'écriture sont manquants {#write-tools-are-missing}

Si votre client IA ne répertorie pas les outils du Datadog MCP Server qui créent ou modifient des ressources (tels que `create_datadog_monitor`), vérifiez les points suivants :

- **Accès en écriture à l'organisation** : {{< ui >}}MCP Write Access{{< /ui >}} est activé par défaut, mais les administrateurs de l'organisation peuvent le désactiver dans [Organization Settings][27]. Lorsqu'il est désactivé, le MCP Server masque les outils d'écriture de la liste d'outils pour tous les utilisateurs, indépendamment des autorisations de rôle de chaque utilisateur.
- **Autorisations de rôle** : Confirmez que votre rôle inclut l'autorisation `mcp_write` et l'autorisation pour la ressource sous-jacente, telle que [Monitors Write][24] pour la création de moniteurs. Voir [Autorisations requises](#required-permissions).
- **Ensembles d'outils** : Confirmez que vous avez activé l'[ensemble d'outils](#toolsets) qui contient l'outil. Si vous ne spécifiez pas d'ensembles d'outils, seuls les outils `core` sont disponibles. Par exemple, `create_datadog_monitor` se trouve dans l'ensemble d'outils `alerting`. Les ensembles d'outils en préversion ne sont pas inclus dans `toolsets=all`, vous devez donc les demander par leur nom.
- **Outils omis** : Confirmez que l'outil n'est pas répertorié dans le paramètre de requête [`omit_tools`](#omit-specific-tools).
- **Périmètres de l'application OAuth** : Si un administrateur a supprimé un périmètre de votre client IA, vous ne pouvez pas utiliser ce client pour des actions nécessitant ce périmètre. Cela s'applique même si votre rôle inclut l'autorisation. Consultez [Restreindre les actions pour un client IA spécifique][93].

Après avoir modifié l'un de ces paramètres, actualisez la liste des outils dans votre client IA. La reconnexion du client est un moyen courant de le faire, mais certains clients IA offrent d'autres moyens d'actualiser la liste des outils.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/api-app-keys/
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
[12]: /fr/mcp_server/tools
[13]: /fr/account_management/org_settings/service_accounts/
[14]: https://modelcontextprotocol.io/specification/draft/basic/authorization
[15]: https://cursor.com/marketplace/datadog
[16]: https://awesome-copilot.github.com/plugins/#file=plugins%2Fdatadog
[17]: /fr/getting_started/site/#navigate-the-datadog-documentation-by-site
[18]: /fr/ide_plugins/idea/
[19]: https://claude.ai
[22]: /fr/account_management/rbac/permissions/#mcp
[23]: /fr/account_management/rbac/?tab=datadogapplication#custom-roles
[24]: /fr/account_management/rbac/permissions/#monitors
[25]: /fr/account_management/rbac/permissions/
[26]: https://app.datadoghq.com/organization-settings/roles
[27]: https://app.datadoghq.com/organization-settings/mcp
[28]: https://www.warp.dev/
[29]: /fr/synthetics/
[30]: /fr/continuous_integration/
[31]: /fr/tests/
[32]: /fr/error_tracking/
[33]: /fr/database_monitoring/
[34]: /fr/tracing/
[35]: /fr/feature_flags/
[36]: /fr/llm_observability/build_with_ai/mcp_server/
[37]: /fr/network_monitoring/cloud_network_monitoring/
[38]: /fr/network_monitoring/devices/
[39]: /fr/security/threats/security_signals/
[40]: /fr/security/misconfigurations/findings/
[41]: /fr/product_analytics
[42]: /fr/service_management/case_management/
[43]: /fr/actions/workflows/
[44]: /fr/ddsql_editor/
[45]: https://www.datadoghq.com/product-preview/apm-mcp-toolset/
[46]: /fr/dashboards/
[47]: /fr/help/
[48]: /fr/reference_tables/
[49]: /fr/mcp_server/tools
[51]: /fr/containers/monitoring/kubernetes_explorer/
[52]: https://opencode.ai/
[53]: https://github.com/datadog-labs/opencode-plugin
[54]: /fr/notebooks/
[55]: https://claude.com/plugins/datadog
[56]: https://claude.ai/directory/connectors/datadog
[57]: /fr/real_user_monitoring/
[58]: /fr/getting_started/profiler/
[59]: https://chatgpt.com/
[61]: https://partners.datadoghq.com/s/login/SelfRegister
[63]: /fr/cloud_cost_management/
[64]: https://github.com/features/copilot/cli
[65]: https://awesome-copilot.github.com/plugins/#file=plugins%2Fdatadog
[66]: /fr/account_management/personal-access-tokens/
[67]: /fr/account_management/service-access-tokens/
[68]: /fr/account_management/org_settings/ip_allowlist/
[69]: /fr/data_observability/
[70]: /fr/account_management/audit_trail/
[71]: https://x.ai/build 
[72]: https://github.com/xai-org/plugin-marketplace 
[73]: /fr/bits_ai/bits_chat/
[74]: /fr/bits_ai/bits_investigation/
[75]: /fr/sheets/
[76]: /fr/mcp_server/code_execution/ 
[77]: /fr/tracing/live_debugger/
[78]: /fr/account_management/governance_console/
[79]: https://app.datadoghq.com/personal-settings/apps
[80]: https://app.datadoghq.com/organization-settings/mcp#mcp-oauth-redirect-urls
[81]: /fr/observability_pipelines/
[82]: /fr/logs/log_configuration/pipelines/
[83]: /fr/logs/log_configuration/indexes/
[84]: /fr/logs/log_configuration/archives/
[85]: /fr/metrics/derived-metrics/
[86]: /fr/getting_started/site/
[87]: https://antigravity.google/
[88]: https://github.com/datadog-labs/antigravity-plugin
[89]: /fr/infrastructure/process/
[90]: /fr/gpu_monitoring/
[91]: /fr/account_management/rbac/mcp_access/
[92]: https://app.datadoghq.com/organization-settings/oauth-applications
[93]: /fr/account_management/rbac/mcp_access/#restrict-actions-for-a-specific-ai-client
[94]: https://pi.dev/
[95]: https://github.com/datadog-labs/pi-plugin
[96]: /fr/incident_response/on-call/
[97]: /fr/account_management/rbac/mcp_access/#keep-credentials-out-of-ai-agent-conversations
[98]: /fr/containers/amazon_ecs/
[99]: /fr/bits_ai/bits_autonomous_operations/#scopes
[100]: /fr/agent/fleet_automation/
[101]: https://www.datadoghq.com/product-preview/fleet-automation-mcp-toolset/
[102]: /fr/data_streams/
[103]: /fr/internal_developer_portal/
[104]: /fr/mcp_server/tools/#signals
[105]: /fr/bits_ai/bits_autonomous_operations/