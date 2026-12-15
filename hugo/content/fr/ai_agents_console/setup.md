---
description: Connectez des agents de codage, des agents de connaissances et des outils
  de productivité à Datadog Agent Console, et établissez des correspondances entre
  les identités des utilisateurs dans les différents outils.
further_reading:
- link: /ai_agents_console/
  tag: Documentation
  text: Agent Console
- link: /integrations/anthropic-usage-and-costs/
  tag: Documentation
  text: Intégration de l'utilisation et des coûts d'Anthropic
- link: /integrations/openai-codex/
  tag: Documentation
  text: Intégration OpenAI Codex
- link: /integrations/openai/
  tag: Documentation
  text: Intégration OpenAI
- link: /integrations/cursor/
  tag: Documentation
  text: Intégration de Cursor
- link: https://github.com/datadog-labs/trajectory
  tag: Code source
  text: Trajectory
title: Configurer Agent Console
---
{{< callout url="#" btn_hidden="true" header="Preview">}}
Agent Console est disponible pour tous les clients Datadog en version Preview.
{{< /callout >}}

Pour configurer [Agent Console][1], connectez les outils d'IA que vous souhaitez surveiller, connectez éventuellement des outils de productivité et établissez des correspondances entre les identités des utilisateurs dans les différents outils. La page {{< ui >}}Setup{{< /ui >}} dans Agent Console {{< ui >}}Settings{{< /ui >}} suit votre progression à chaque étape.

{{< img src="/ai_agents_console/setup_agent_console_2.png" alt="La page Settings Setup d'Agent Console affiche une barre de progression et les étapes pour connecter votre premier agent, valider vos données, établir des correspondances entre les identités et connecter des outils de productivité." style="width:100%;" >}}

## Autorisations {#permissions}

L'accès à Agent Console est contrôlé par les autorisations de rôle suivantes. Assignez-les à des rôles dans [Organization Settings > Roles][2].

| Autorisation | Description |
|------------|-------------|
| `agent_console_read` | Afficher Agent Console, y compris Overview, My Usage, Usage et Settings. Les utilisateurs sans cette autorisation ne peuvent pas ouvrir Agent Console. |
| `agent_console_write` | Modifier la configuration d'Agent Console, notamment la mise en correspondance des identités et la configuration de l'intégration. |

## Connecter des outils d'IA {#connect-ai-tools}

Sélectionnez les outils d'IA à connecter depuis la page {{< ui >}}Set up your AI tools{{< /ui >}}, qui s'affiche la première fois que vous ouvrez Agent Console. Connectez au moins un outil pour commencer à voir des données. Vous pourrez ajouter d'autres outils plus tard.

{{< img src="/ai_agents_console/agent_console_onboarding.png" alt="Page de configuration de vos outils d'IA avec des cartes pour Trajectory, Cursor, Anthropic Products, GitHub Copilot, Codex, Microsoft Copilot, ChatGPT Work et Another Integration" style="width:100%;" >}}

### Produits Anthropic {#anthropic-products}

Pour surveiller Claude Code, Claude Chat, Claude Cowork et Claude Design, configurez l'intégration [Anthropic Usage and Costs][3]. L'intégration collecte les dépenses quotidiennes et les analyses d'utilisation pour chaque produit Claude.

L'intégration Anthropic Usage and Costs ne prend pas en charge les offres Claude Team. Si votre organisation utilise une offre Team, envoyez plutôt la télémétrie de Claude Code à Datadog avec [OpenTelemetry](#claude-code-with-opentelemetry).

### Claude Code avec OpenTelemetry {#claude-code-with-opentelemetry}

Utilisez OpenTelemetry (OTLP) pour envoyer la télémétrie de Claude Code directement à Datadog. Les données collectées de cette manière apparaissent sur la carte {{< ui >}}Claude Code (OTel){{< /ui >}} dans Agent Console.

Pour configurer Agent Console pour Claude Code dans toute votre organisation, votre équipe informatique peut utiliser un système de gestion des appareils mobiles (MDM) ou des [paramètres gérés par le serveur][4] pour distribuer le fichier de paramètres Claude Code sur tous les appareils gérés.

{{< tabs >}}
{{% tab "Envoyer directement à Datadog" %}}

1. Assurez-vous que votre [configuration des logs][1] inclut un [index][2] fourre-tout, ou un index qui couvre `service:claude-code`.
2. Générez une [clé d'API Datadog][3].
3. Définissez les variables d'environnement suivantes dans votre fichier de paramètres Claude Code (par exemple, `~/.claude/settings.json`) :

   ```json
   {
     "env": {
       "CLAUDE_CODE_ENABLE_TELEMETRY": "1",
       "OTEL_LOGS_EXPORTER": "otlp",
       "OTEL_EXPORTER_OTLP_LOGS_PROTOCOL": "http/protobuf",
       "OTEL_EXPORTER_OTLP_LOGS_ENDPOINT": "{{< region-param key="otlp_logs_endpoint" >}}",
       "OTEL_METRICS_EXPORTER": "otlp",
       "OTEL_EXPORTER_OTLP_METRICS_PROTOCOL": "http/protobuf",
       "OTEL_EXPORTER_OTLP_METRICS_ENDPOINT": "{{< region-param key="otlp_metrics_endpoint" >}}",
       "OTEL_EXPORTER_OTLP_HEADERS": "dd-api-key=<DATADOG_API_KEY>"
     }
   }
   ```

   Replace `<DATADOG_API_KEY>` with your Datadog API key.
4. Restart Claude Code.

[1]: /fr/logs/log_configuration/
[2]: /fr/logs/log_configuration/indexes/
[3]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Transférer via le Datadog Agent" %}}

1. Assurez-vous que votre [configuration des logs][1] inclut un [index][2] fourre-tout, ou un index qui couvre `service:claude-code`.
2. [Installez le Datadog Agent][3].
3. Configurez votre Datadog Agent pour activer l'OpenTelemetry Collector :
   ```yaml
   otlp_config:
     receiver:
       protocols:
         grpc:
           endpoint: 0.0.0.0:4317
     logs:
       enabled: true
   otelCollector:
     enabled: true
   ```
4. Définissez les variables d'environnement suivantes dans votre fichier de paramètres Claude Code (par exemple, `~/.claude/settings.json`) :
   ```json
   {
     "env": {
       "CLAUDE_CODE_ENABLE_TELEMETRY": "1",
       "OTEL_METRICS_EXPORTER": "otlp",
       "OTEL_LOGS_EXPORTER": "otlp",
       "OTEL_EXPORTER_OTLP_ENDPOINT": "http://127.0.0.1:4317",
       "OTEL_EXPORTER_OTLP_PROTOCOL": "grpc",
       "OTEL_METRIC_EXPORT_INTERVAL": "10000"
     }
   }
   ```
5. Redémarrez Claude Code.

[1]: /fr/logs/log_configuration/
[2]: /fr/logs/log_configuration/indexes/
[3]: /fr/agent/?tab=Host-based
{{% /tab %}}
{{< /tabs >}}

Après avoir redémarré Claude Code, les métriques (utilisation, coût, latence, erreurs) apparaissent dans Agent Console en quelques minutes.

### Codex {#codex}

Pour surveiller Codex, configurez l'intégration [OpenAI Codex][5]. L'intégration collecte les données d'utilisation quotidienne, les crédits, l'attribution du code et les analyses des revues.

### ChatGPT Work {#chatgpt-work}

Pour surveiller ChatGPT Work, configurez l'intégration [OpenAI][12]. L'intégration collecte des analyses sur l'activité, les jetons et le coût estimé.

### Cursor {#cursor}

Pour surveiller Cursor, configurez l'intégration [Cursor][6] à l'aide de Datadog Extension for Cursor. L'intégration collecte des métriques de dépenses et des analyses sur les utilisateurs une fois par jour.

### GitHub Copilot {#github-copilot}

Pour surveiller GitHub Copilot, configurez l'intégration [GitHub Copilot][7]. L'intégration collecte des métriques de dépenses et des analyses d'utilisation une fois par jour.

### Microsoft Copilot 365 {#microsoft-copilot-365}

{{< callout url="#" btn_hidden="true" header="Preview">}}
La prise en charge de Microsoft Copilot 365 est en Preview. Pour demander l'accès, contactez l'équipe Datadog chargée de votre compte.
{{< /callout >}}

L'intégration Microsoft Copilot collecte quotidiennement des données d'adoption de Microsoft 365 Copilot et des analyses d'interaction contenant uniquement des métadonnées.

### Autres agents de codage et de bureau avec Trajectory {#other-coding-and-desktop-agents-with-trajectory}

[Trajectory][8] est un outil open source qui capture les sessions de plus de 30 agents de codage et de bureau, tels que Claude Code, Claude Desktop, Codex CLI, Cursor, Cline, Windsurf et Zed, et les envoie à Datadog. Pour obtenir la liste complète et les exigences de version, consultez [Clients pris en charge][9].

Les données de session Trajectory alimentent les vues {{< ui >}}Skills{{< /ui >}}, {{< ui >}}Tools{{< /ui >}} et {{< ui >}}Sessions{{< /ui >}}, ainsi que les échanges Codex lorsque cette fonctionnalité est activée. Elles alimentent également {{< ui >}}Tasks{{< /ui >}} aux côtés des autres sources répertoriées dans la section [Configurer l'intelligence de session](#set-up-session-intelligence).

{{< tabs >}}
{{% tab "Développeurs individuels" %}}

Exécutez le programme d'installation pour installer Trajectory pour l'utilisateur actuel :

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/datadog-labs/trajectory/main/install.sh)
```

Le programme d'installation télécharge la dernière version de Trajectory pour votre plateforme, exécute `trajectory setup` et connecte les agents de codage qu'il trouve. Lorsque vous y êtes invité, saisissez une [clé d'API Datadog][1] pour envoyer des données à Datadog.

Pour configurer la destination Datadog ultérieurement, exécutez :

```bash
trajectory publish destination configure
```

Pour mettre à niveau Trajectory, relancez le programme d'installation.

[1]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Flottes gérées (MDM)" %}}

Pour déployer Trajectory sur les ordinateurs des développeurs avec un produit MDM ou UEM tel que Jamf Pro ou Microsoft Intune, suivez le [Guide de l'administrateur des endpoints gérés][1]. Le guide couvre la préparation des paquets, le déploiement des politiques, la sélection des agents de codage et la vérification.

[1]: https://github.com/datadog-labs/trajectory/blob/main/docs/MANAGED-ENDPOINTS.md
{{% /tab %}}
{{< /tabs >}}

### Demander une intégration {#request-an-integration}

Si l'outil que vous souhaitez surveiller n'est pas répertorié, cliquez sur {{< ui >}}Request an Integration{{< /ui >}} sur la page {{< ui >}}Set up your AI tools{{< /ui >}}.

## Configurer l'intelligence de session {#set-up-session-intelligence}

Dans la vue {{< ui >}}Tasks{{< /ui >}}, l'intelligence de session classe les enregistrements des conversations et des échanges par types et sous-types de tâches. Connectez une ou plusieurs des sources suivantes pour activer la classification des tâches pour votre organisation :

| Source | Produits couverts | Configuration |
|--------|------------------|-------|
| ChatGPT Enterprise | ChatGPT Chat, ChatGPT Work, Codex | Dans Agent Console, accédez à {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Data Sources{{< /ui >}} > {{< ui >}}Browse Integrations{{< /ui >}} pour installer l'intégration de conformité OpenAI. Ceci est distinct de l'intégration d'utilisation [OpenAI][12]. Pour les échanges Codex, sélectionnez {{< ui >}}Codex turns API{{< /ui >}} à cet endroit et suivez les instructions de configuration de l'intégration sur votre compte d'intégration [OpenAI Codex][5]. |
| Claude Enterprise | Claude Chat, Claude Cowork (Web), Claude Design | Dans Agent Console, accédez à {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Data Sources{{< /ui >}} > {{< ui >}}Browse Integrations{{< /ui >}} pour installer l'intégration des données de conformité Anthropic. Ceci est distinct de l'intégration [Anthropic Usage and Costs][3]. |
| AI Gateway | Trafic de modèle acheminé via AI Gateway | Acheminez le trafic de l'agent via [Datadog AI Gateway][14]. |
| Claude Code (OTel) | Claude Code | Consultez la section [Claude Code with OpenTelemetry](#claude-code-with-opentelemetry). |
| Trajectory | Claude Code, Codex, Cursor, OpenCode, Pi et autres agents pris en charge | Installez [Trajectory][8]. Consultez la section [Other coding and desktop agents with Trajectory](#other-coding-and-desktop-agents-with-trajectory). |

Pour vérifier le statut de la source, accédez à {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Data Sources{{< /ui >}} dans Agent Console et examinez {{< ui >}}Session detail{{< /ui >}} et {{< ui >}}Gateways{{< /ui >}}.

{{< img src="/ai_agents_console/agent_console_data_sources_session_detail.png" alt="La page Settings Data Sources d'Agent Console affiche Gateways (AI Gateway) et Session detail, avec ChatGPT Enterprise, Claude Enterprise et Trajectory développés." style="width:100%;" >}}

Agent Console combine les tours provenant des exportations de conformité, des tours Codex, de l'AI Gateway et de Claude Code (OTel). Lorsque le flux de tours Codex est actif, Agent Console l'utilise pour Codex au lieu de l'exportation de conformité OpenAI ou de Trajectory. Pour les autres agents de codage, Trajectory sert de solution de secours par utilisateur pour les utilisateurs non couverts par une autre source activée. Si Claude Code (OTel) et AI Gateway signalent tous deux les tours Claude Code des mêmes utilisateurs, Agent Console compte ces tours deux fois.

## Connecter des outils de productivité {#connect-productivity-tools}

En option, connectez des outils de productivité pour suivre les pull requests ou les demandes de fusion, le délai de fusion, le coût par pull request ou demande de fusion et les problèmes résolus parallèlement aux dépenses en IA.

- **GitHub** : Configurez l'intégration [GitHub][10] pour collecter les données des pull requests.
- **GitLab** : Configurez l'intégration [GitLab Source Code][13] pour collecter les données des demandes de fusion à partir de groupes GitLab.com ou d'instances GitLab autogérées.
- **Jira** : Configurez l'intégration [Jira][11] pour collecter les données sur les tickets.

{{< img src="/ai_agents_console/agent_console_productivity_tools.png" alt="La page Settings Setup d'Agent Console affiche l'étape Connect productivity tools, avec des boutons pour configurer GitHub, Jira et GitLab." style="width:100%;" >}}

## Mapper les identités {#map-identities}

Chaque outil d'IA identifie les utilisateurs différemment, par exemple par adresse e-mail, identifiant GitHub, nom d'utilisateur GitLab ou nom principal d'utilisateur (UPN) Microsoft. Importez un tableau de correspondance des identités afin que l'utilisation et les dépenses de chaque outil soient attribuées à la bonne personne.

1. Dans Agent Console, accédez à {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Identity Mapping{{< /ui >}}.
2. Préparez un fichier CSV avec une ligne par personne et les colonnes suivantes :

   | Colonne | Exigence |
   |--------|-------------|
   | `email` | Requis |
   | `github_login` | Requis si vous utilisez GitHub |
   | `gitlab_username` | Requis si vous utilisez GitLab |
   | `microsoft_upn` | Optionnel |
   | `jira_account_id` | Optionnel |
   | `datadog_handle` | Optionnel |

   Séparez par des points-virgules les différents alias d'adresse e-mail, identifiants GitHub, noms d'utilisateur GitLab ou identifiants de compte Jira. Le premier e-mail est l'e-mail canonique.

   Les noms d'utilisateur GitLab sont limités à une instance. Si vous connectez plus d'une instance GitLab, écrivez `<HOST>/<USERNAME>` (par exemple, `gitlab.example.com/alice`) afin que chaque nom d'utilisateur ne corresponde qu'à son instance. Un nom d'utilisateur sans indication d'instance correspond à toutes les instances connectées.

   Choisissez n'importe quelle colonne avec des valeurs uniques, telle que `email`, comme identifiant principal. Vous pouvez également ajouter votre propre colonne à cette fin, comme un identifiant d'employé.
3. Importez le fichier CSV (10 Mio maximum), prévisualisez la correspondance des identités et enregistrez-la.

{{< img src="/ai_agents_console/agent_console_identity_mapping.png" alt="Boîte de dialogue Set up identity mappings affichant les colonnes CSV requises et facultatives et une zone d'importation de fichier CSV" style="width:100%;" >}}

## Validez vos données {#validate-your-data}

Une fois vos outils connectés, ouvrez [Agent Console][1] et vérifiez que chaque intégration connectée apparaît comme active sous l'onglet {{< ui >}}Overview{{< /ui >}}. La plupart des intégrations collectent des données une fois par jour, il peut donc s'écouler jusqu'à 24 heures avant que les données n'apparaissent.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/ai-agents-console
[2]: https://app.datadoghq.com/organization-settings/roles
[3]: /fr/integrations/anthropic-usage-and-costs/
[4]: https://code.claude.com/docs/en/server-managed-settings
[5]: /fr/integrations/openai-codex/
[6]: /fr/integrations/cursor/?tab=datadogextensionforcursor
[7]: /fr/integrations/github-copilot/
[8]: https://github.com/datadog-labs/trajectory
[9]: https://github.com/datadog-labs/trajectory/blob/main/docs/SUPPORTED-CLIENTS.md
[10]: /fr/integrations/github/
[11]: /fr/integrations/jira/
[12]: /fr/integrations/openai/?tab=apikey
[13]: /fr/integrations/gitlab-source-code/
[14]: /fr/ai_gateway/