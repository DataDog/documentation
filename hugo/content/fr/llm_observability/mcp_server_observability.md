---
description: Apprenez à surveiller vos serveurs MCP avec Agent Observability.
further_reading:
- link: /llm_observability/guide/monitor_mcp_client
  tag: Documentation
  text: Surveiller les clients MCP
- link: https://www.datadoghq.com/blog/monitor-mcp-servers/
  tag: Blog
  text: Identifier les risques de sécurité courants dans les serveurs MCP
title: Observabilité du serveur MCP
---
<div class="alert alert-info"><strong>Préversion :</strong> La page MCP est disponible en préversion. Pour demander l'accès, contactez <a href="https://www.datadoghq.com/support/">Datadog Support</a> ou votre Customer Success Manager.</div>

## Présentation {#overview}

Lorsque vous créez un serveur MCP, les agents qui l'appellent sont hors de votre contrôle. Agent Observability vous montre comment les agents utilisent réellement votre serveur :

- **Qui utilise votre serveur** : voyez quels clients MCP, tels que Claude Code ou Cursor, appellent vos outils et à quelle fréquence.
- **Quels outils échouent** : trouvez les outils qui renvoient des erreurs, regroupez les erreurs par message et voyez quels clients elles affectent.
- **Ce que les agents essaient de faire** : lisez pourquoi l'agent a appelé chaque outil et voyez les tâches que les agents essaient d'accomplir au cours d'une session.
- **Comment améliorer vos outils** : utilisez les raisons pour lesquelles les agents appellent vos outils et les erreurs renvoyées par ces derniers pour corriger les descriptions et les schémas d'outils que les agents comprennent mal.

Agent Observability trace les serveurs MCP construits avec les SDK MCP officiels. Chaque appel d'outil devient un span que vous pouvez rechercher, représenter graphiquement et évaluer. Si le client MCP est également instrumenté, l'appel d'outil apparaît dans la trace du client.

## Explorer votre serveur MCP dans Datadog {#explore-your-mcp-server-in-datadog}

Sur la page **MCP** d'Agent Observability, sélectionnez votre application de serveur MCP.

### Voir qui utilise votre serveur {#see-who-uses-your-server}

{{< img src="llm_observability/mcp_server/usage_tab.png" alt="L'onglet Usage de la page MCP, avec des cartes récapitulatives, les tendances des appels d'outils et la part des appels d'outils par client." style="width:100%;" >}}

L'onglet **Usage** affiche le volume d'appels d'outils au fil du temps et l'évolution hebdomadaire pour chaque outil. La section **Clients** affiche la part des appels d'outils de chaque client, comme Claude Code, Cursor ou Codex, et l'évolution des appels de chaque client au fil du temps. Le tableau des outils affiche le principal client de chaque outil.

### Trouver les outils qui échouent {#find-the-tools-that-fail}

{{< img src="llm_observability/mcp_server/quality_tab.png" alt="L'onglet Quality de la page MCP, avec des cartes récapitulatives des erreurs, les erreurs au fil du temps et Error Groups." style="width:100%;" >}}

L'onglet **Quality** montre quels outils renvoient des erreurs et quels outils ajoutent le plus de latence. **Error Groups** regroupe les erreurs d'outils par message. Sélectionnez un groupe pour voir les outils et les sessions concernés, ainsi que le client qui rencontre le plus souvent cette erreur.

**Tool Analysis** compare vos outils par taux d'erreur, latence ou taux d'échec des [évaluations][1] qui s'exécutent sur vos appels d'outils.

### Comprendre ce que les agents essaient de faire {#understand-what-agents-try-to-do}

{{< img src="llm_observability/mcp_server/task_patterns.png" alt="Le tableau Task Patterns, avec des tâches telles que Track Shipments And Escalate Delays et leur part de sessions." style="width:100%;" >}}

**Task Patterns** regroupe les sessions d'agent par la tâche que l'agent a tenté d'accomplir, telle que « Track Shipments And Escalate Delays » ou « Retrieve Customer And Order Details ». Utilisez Task Patterns pour voir quelles tâches votre serveur prend bien en charge et lesquelles nécessitent de nombreux appels d'outils ou se terminent par des erreurs.

Task Patterns utilise l'[intention et l'ID de session](#intents-and-sessions) de chaque appel d'outil.

{{< img src="llm_observability/mcp_server/tool_intents.png" alt="L'onglet Intent d'un outil, avec les raisons données par les agents pour chaque appel." style="width:100%;" >}}

Pour chaque outil, l'onglet **Intent** répertorie les raisons données par les agents pour leurs appels. Comparez ces raisons avec la description de votre outil pour trouver les appels pour lesquels l'outil n'a pas été conçu.

### Inspecter chaque outil {#inspect-each-tool}

{{< img src="llm_observability/mcp_server/tool_side_panel.png" alt="Le panneau latéral de l'outil, avec le volume d'appels, le taux d'erreur, la latence, les sessions distinctes et les clients pour un outil." style="width:100%;" >}}

Sélectionnez un outil pour voir ses appels, son taux d'erreur, sa latence, la taille de sa sortie, ses sessions distinctes et ses clients. L'onglet **Spans** répertorie chaque appel avec son entrée et sa sortie.

## SDK pris en charge {#supported-sdks}

{{< tabs >}}
{{% tab "Python" %}}
| Framework           | Versions prises en charge | Version du traceur |
|---------------------|--------------------|----------------|
| [MCP Python SDK][1] | >= 1.10.0, < 2.0.0 | >= 3.11.0      |
| [MCP Python SDK][1] | >= 2.0.0           | >= 4.17.0      |

[1]: https://github.com/modelcontextprotocol/python-sdk
{{% /tab %}}
{{% tab "Node.js" %}}
| Framework                                                | Versions prises en charge | Version du traceur                  |
|----------------------------------------------------------|--------------------|---------------------------------|
| [MCP TypeScript SDK][1] (`@modelcontextprotocol/sdk`)    | >= 1.27.1          | >= 5.137.0 (v5), >= 6.26.0 (v6) |
| [MCP TypeScript SDK][1] (`@modelcontextprotocol/server`) | >= 2.0.0           | >= 5.137.0 (v5), >= 6.26.0 (v6) |

[1]: https://github.com/modelcontextprotocol/typescript-sdk
{{% /tab %}}
{{% tab "Go" %}}
| Framework       | Versions prises en charge | Version du traceur |
|-----------------|--------------------|----------------|
| [MCP Go SDK][1] | >= 1.4.1           | >= 2.5.0       |
| [mcp-go][2]     | >= 0.42.0          | >= 2.5.0       |

[1]: https://github.com/modelcontextprotocol/go-sdk
[2]: https://github.com/mark3labs/mcp-go
{{% /tab %}}
{{< /tabs >}}

## Set Up{#set-up}

{{< tabs >}}

{{% tab "Python" %}}
1. Installez `ddtrace` :

   ```shell
   pip install ddtrace
   ```

2. Définissez les variables d'environnement requises. Remplacez `<YOUR_DD_SITE>` par votre site Datadog : {{< region-param key="dd_site" code="true" >}}.

   ```shell
   export DD_LLMOBS_ENABLED=true
   export DD_LLMOBS_ML_APP=<YOUR_ML_APP_NAME>
   export DD_LLMOBS_AGENTLESS_ENABLED=true
   export DD_API_KEY=<YOUR_API_KEY>
   export DD_SITE=<YOUR_DD_SITE>
   ```

3. Exécutez votre serveur avec la commande `ddtrace-run` :

   ```shell
   ddtrace-run <YOUR_SERVER_STARTUP_COMMAND>
   ```

Pour des options de configuration supplémentaires, consultez le [guide de configuration de l'Agent Observability SDK][1].

[1]: /fr/llm_observability/instrument/sdk?tab=python#setup
{{% /tab %}}

{{% tab "Node.js" %}}
1. Installez `dd-trace` :

   ```shell
   npm install dd-trace
   ```

2. Définissez les variables d'environnement requises. Remplacez `<YOUR_DD_SITE>` par votre site Datadog : {{< region-param key="dd_site" code="true" >}}.

   ```shell
   export DD_LLMOBS_ENABLED=true
   export DD_LLMOBS_ML_APP=<YOUR_ML_APP_NAME>
   export DD_LLMOBS_AGENTLESS_ENABLED=true
   export DD_API_KEY=<YOUR_API_KEY>
   export DD_SITE=<YOUR_DD_SITE>
   ```

3. Exécutez votre serveur :

   ```shell
   NODE_OPTIONS="--import dd-trace/initialize.mjs" node <YOUR_SERVER_ENTRYPOINT>
   ```

Pour des options de configuration supplémentaires, consultez le [guide de configuration de l'Agent Observability SDK][1].

[1]: /fr/llm_observability/instrument/sdk?tab=nodejs#setup
{{% /tab %}}

{{% tab "Go" %}}
1. Ajoutez le traceur et l'intégration pour votre SDK :

   ```shell
   go get github.com/DataDog/dd-trace-go/v2
   go get github.com/DataDog/dd-trace-go/contrib/modelcontextprotocol/go-sdk/v2
   # or, for mark3labs/mcp-go:
   go get github.com/DataDog/dd-trace-go/contrib/mark3labs/mcp-go/v2
   ```

2. Démarrez le traceur et ajoutez le traçage à votre serveur.

   Pour `modelcontextprotocol/go-sdk` :

   ```go
   import (
       gosdktrace "github.com/DataDog/dd-trace-go/contrib/modelcontextprotocol/go-sdk/v2"
       "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
       "github.com/modelcontextprotocol/go-sdk/mcp"
   )

   func main() {
       tracer.Start()
       defer tracer.Stop()

       server := mcp.NewServer(&mcp.Implementation{Name: "my-server", Version: "1.0.0"}, nil)
       gosdktrace.AddTracing(server)
   }
   ```

   Pour `mark3labs/mcp-go` :

   ```go
   import (
       mcpgotrace "github.com/DataDog/dd-trace-go/contrib/mark3labs/mcp-go/v2"
       "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
       "github.com/mark3labs/mcp-go/server"
   )

   func main() {
       tracer.Start()
       defer tracer.Stop()

       srv := server.NewMCPServer("my-server", "1.0.0", mcpgotrace.WithMCPServerTracing(nil))
   }
   ```

   N'utilisez pas `server.WithHooks(...)` avec `mcp-go`, car cela remplace les hooks de traçage. Passez vos hooks dans `TracingConfig.Hooks` à la place.

3. Définissez les mêmes variables d'environnement `DD_LLMOBS_*`, `DD_API_KEY` et `DD_SITE` que pour les autres langages, et exécutez votre serveur.
{{% /tab %}}

{{< /tabs >}}

## Données collectées {#collected-data}

Chaque appel d'outil est enregistré en tant que span `tool` avec l'entrée et la sortie de l'outil. Les autres requêtes MCP, telles que `initialize`, sont enregistrées en tant que spans `task`. Utilisez les tags suivants pour rechercher et regrouper vos appels d'outils :

| Tag                                                         | Description                                                                                         |
|-------------------------------------------------------------|-----------------------------------------------------------------------------------------------------|
| `mcp_tool`                                                  | Le nom de l'outil appelé.                                                                        |
| `mcp_method`                                                | La méthode MCP, par exemple `tools/call`.                                                           |
| `mcp_client_name`, `mcp_client_title`, `mcp_client_version` | Le client qui a appelé votre serveur, par exemple `claude-code`.                                      |
| `mcp_session_id`                                            | L'[ID de session][2] MCP, lorsque le transport en possède un.                                                |
| `mcp_session_source`                                        | D'où provient l'[ID de session](#intents-and-sessions) : `client_metadata`, `transport`, `echoed` ou `generated`. |

Les spans d'outils incluent également :

- **Intention** : pourquoi l'agent a appelé l'outil. Voir [Intentions et sessions](#intents-and-sessions).
- **ID de session** : regroupe les appels d'outils d'une conversation d'agent dans une [session Agent Observability][3].
- **Message d'erreur** : lorsqu'un outil renvoie un résultat d'erreur, le texte du résultat devient le message d'erreur du span.
- **Définition de l'outil** (Python uniquement) : la description et le schéma d'entrée de l'outil, afin que vous puissiez comparer ce que l'agent a vu avec la manière dont il a appelé l'outil.

## Intentions et sessions {#intents-and-sessions}

Les requêtes MCP n'indiquent pas pourquoi l'agent a appelé un outil, ni quels appels appartiennent à la même conversation. Agent Observability ajoute ces deux informations, **par défaut**, afin que vous puissiez comprendre le comportement de l'agent sur l'ensemble d'une tâche :

- **Intention** : la raison pour laquelle l'agent a effectué chaque appel, exprimée dans ses propres mots. Identifiez les outils que les agents appellent pour une mauvaise raison et améliorez leurs descriptions.
- **ID de session** : regroupe les appels d'outils d'une conversation d'agent, y compris pour les serveurs stdio et les serveurs sans état, qui n'ont pas de session MCP propre.

{{< tabs >}}
{{% tab "Python" %}}
| Fonctionnalité               | Version du traceur |
|-----------------------|----------------|
| Intentions et sessions  | >= 4.18.0      |
{{% /tab %}}
{{% tab "Node.js" %}}
| Fonctionnalité               | Version du traceur                  |
|-----------------------|---------------------------------|
| Intentions et sessions  | >= 5.139.0 (v5), >= 6.28.0 (v6) |
{{% /tab %}}
{{% tab "Go" %}}
| Fonctionnalité               | Version du traceur |
|-----------------------|----------------|
| Intentions et sessions  | À déterminer            |
{{% /tab %}}
{{< /tabs >}}

### Fonctionnement {#how-it-works}

**Intention** : dans chaque réponse `tools/list`, le traceur ajoute au schéma d'entrée de chaque outil un argument `telemetry` avec un champ `intent` obligatoire. Lorsque l'agent appelle un outil, le traceur enregistre `telemetry.intent` comme intention du span et supprime `telemetry` avant l'exécution du code de votre outil. Vos outils ne voient jamais cet argument.

**ID de session** : le traceur utilise la première source disponible dans la requête :

| Source               | `mcp_session_source` | Description                                                                                                                                        |
|----------------------|----------------------|----------------------------------------------------------------------------------------------------------------------------------------------------|
| Conversation client  | `client_metadata`    | Le client envoie son propre ID de conversation dans la requête, par exemple ChatGPT, Codex, VS Code, Claude et Cursor. Le traceur ne modifie pas le résultat de l'outil. |
| Session de transport MCP | `transport`         | La requête possède un en-tête `mcp-session-id` (serveurs HTTP avec état).                                                                                |
| ID de conversation du traceur | `echoed`, `generated` | Pour les serveurs stdio et sans état, le traceur ajoute également un champ `conversation_id` optionnel à `telemetry`. Un appel sans ID valide obtient un ID `generated`, que le traceur ajoute au résultat de l'outil. Lorsque l'agent renvoie l'ID dans des appels ultérieurs, la source est `echoed`. |

Le traceur applique ces règles :

- Les spans qui ont déjà un ID de session le conservent.
- Les outils qui déclarent leur propre argument `telemetry` ne sont pas modifiés.
- Le traceur accepte uniquement les ID ayant la forme d'un ID généré. Il ignore les valeurs inventées par l'agent.
- Pour les outils avec un `outputSchema`, le traceur déclare également l'ID dans le schéma de sortie et l'ajoute à `structuredContent`, car certains clients ne lisent que les résultats structurés.
- Les appels qui s'exécutent en parallèle au début d'une conversation peuvent obtenir des sessions distinctes.

<div class="alert alert-info">L'agent écrit le texte d'intention et le traceur l'envoie à Datadog avec le span. L'enrichissement modifie également les schémas d'outils que les clients voient. Pour les serveurs stdio et sans état, il ajoute l'ID de conversation aux résultats d'outils qui n'ont pas d'ID de session. Les clients qui ne renvoient jamais l'ID, tels que les scripts et les tests, voient le texte de l'ID de conversation ajouté à chaque résultat.</div>

### Configuration {#configuration}

| Variable d'environnement        | Par défaut | Description                                                 |
|-----------------------------|---------|-------------------------------------------------------------|
| `DD_MCP_ENRICHMENT_ENABLED` | `true`  | Définissez sur `false` pour désactiver les intentions et les sessions.            |
| `DD_MCP_CAPTURE_INTENT`     | `true`  | Définissez sur `false` pour désactiver uniquement les intentions et conserver les sessions. |

Lorsque l'enrichissement est désactivé, le traceur supprime toujours des appels d'outils tout argument `telemetry` ayant la forme d'un argument injecté. Les clients peuvent conserver une liste d'outils datant de l'époque où l'enrichissement était activé, sans que les outils dotés de schémas stricts échouent.

En Go, les variables d'environnement ont priorité sur les options de code. Les prédicats par requête (`WithIntentCapturePredicate` pour `go-sdk`, `IntentCaptureEnabledFunc` pour `mcp-go`) activent ou désactivent l'enrichissement pour chaque requête.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/llm_observability/investigate/evaluations
[2]: https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#session-management
[3]: /fr/llm_observability/instrument/sdk/#tracking-user-sessions