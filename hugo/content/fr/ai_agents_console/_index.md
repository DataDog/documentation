---
description: Surveillez et analysez l'utilisation, le coût et la productivité des
  agents IA dans toute votre organisation avec Datadog Agent Console, y compris les
  agents de codage, les agents de connaissances et les agents Bits AI.
further_reading:
- link: /ai_agents_console/setup/
  tag: Documentation
  text: Configurer Agent Console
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
- link: https://www.datadoghq.com/blog/claude-code-monitoring
  tag: Blog
  text: Surveillez l'adoption de Claude Code dans votre organisation avec Datadog
    Agent Console.
- link: https://www.datadoghq.com/blog/datadog-agent-console/
  tag: Blog
  text: Surveillez l'adoption des agents avec Datadog Agent Console.
title: Agent Console
---
{{< callout url="#" btn_hidden="true" header="Preview">}}
Datadog Agent Console est en Preview et disponible pour tous les clients Datadog.
{{< /callout >}}

[Agent Console][1] offre une surveillance centralisée des outils IA dans toute votre organisation. Elle collecte des données d'utilisation, de coût et d'activité auprès des agents de codage, des agents de connaissances, des agents de bureau et des [agents Bits AI](#bits-ai-agents) de Datadog. Utilisez-la pour comprendre où vont vos dépenses en IA, qui utilise quels outils et comment le travail assisté par IA influe sur la livraison des projets.

{{< youtube id="3SQXi-4oaGc" title="Suivez les coûts et l'utilisation des agents de codage IA avec Datadog Agent Console" >}}
<br/>

## Outils IA pris en charge {#supported-ai-tools}

| Outil | Type | Source de données |
|------|------|-------------|
| Claude Code | Agent de codage | Intégration [Anthropic Usage and Costs][2], ou OpenTelemetry pour les offres Claude Team |
| Cursor | Agent de codage | Intégration [Cursor][3] |
| GitHub Copilot | Agent de codage | Intégration [GitHub Copilot][4] |
| Codex | Agent de codage | Intégration [OpenAI Codex][5] |
| Claude Chat, Claude Cowork, Claude Design | Agent de connaissances | Intégration [Anthropic Usage and Costs][2] |
| ChatGPT Work | Agent de connaissances | Intégration [OpenAI][13] |
| Microsoft Copilot 365 (Preview) | Agent de connaissances | Intégration Microsoft Copilot. Pour demander l'accès, contactez l'équipe chargée de votre compte Datadog. |
| Autres agents de codage et de bureau | Agent de codage | [Trajectory][6] |

[Trajectory][6] est un outil open source qui capture les sessions de plus de 30 agents de codage et de bureau, notamment Claude Desktop, Cline, Windsurf, Zed et Goose. Pour la liste complète, consultez [Clients pris en charge][7].

Pour connecter ces outils, consultez [Configurer Agent Console][8].

## Présentation {#overview}

L'onglet {{< ui >}}Overview{{< /ui >}} affiche les dépenses en IA, l'adoption et la productivité de votre organisation en un seul endroit.

{{< img src="/ai_agents_console/agent_console_overview.png" alt="Onglet Overview d'Agent Console montrant le coût de l'IA suivi, le nombre total d'utilisateurs, le coût par PR observée et une ventilation du coût suivi par domaine de produit et principaux contributeurs aux coûts" style="width:100%;" >}}

Les vignettes récapitulatives en haut affichent le coût de l'IA suivi, le nombre total d'utilisateurs et le coût par pull request observée, chacun comparé à la période précédente.

Le graphique {{< ui >}}Tracked AI cost{{< /ui >}} montre comment les dépenses sont réparties entre les domaines de produits, tels que les agents de codage et autres agents, et quels outils contribuent le plus. Passez à {{< ui >}}Trend{{< /ui >}} pour voir comment le coût évolue au fil du temps, et sélectionnez un domaine de produit pour voir plus de détails.

### Productivité {#productivity}

La section {{< ui >}}Productivity{{< /ui >}} trace le coût de l'IA par rapport aux pull requests et aux demandes de fusion fusionnées, au délai de fusion et aux problèmes Jira résolus. Elle suit également le coût par pull request ou demande de fusion chez tous les fournisseurs connectés. GitHub et GitLab affichent des cartes distinctes pour les pull requests fusionnées, les demandes de fusion fusionnées et le délai de fusion. Ces métriques proviennent de vos [outils de productivité][9] connectés, tels que GitHub, GitLab et Jira.

{{< img src="/ai_agents_console/agent_console_productivity_overview.png" alt="Section Productivity montrant les PR fusionnées, le délai de fusion, le coût par PR observée et les problèmes Jira résolus, chacun représenté en fonction du coût" style="width:100%;" >}}

### Integrations {#integrations}

La section {{< ui >}}Integrations{{< /ui >}} affiche une carte pour chaque source de données connectée, avec son état, le nombre total d'utilisateurs, le coût estimé et l'utilisation des jetons. Activez {{< ui >}}Group by Provider{{< /ui >}} pour combiner les produits du même fournisseur, tels que Claude Code, Chat, Design et Cowork sous Anthropic.

{{< img src="/ai_agents_console/agent_console_integrations_overview.png" alt="Section Integrations avec des cartes pour Anthropic, OpenAI, Cursor, Claude Code (OTel), GitHub Copilot, Microsoft Copilot, GitHub et Jira" style="width:100%;" >}}

Cliquez sur {{< ui >}}View Dashboard{{< /ui >}} sur une carte pour ouvrir un dashboard dédié à cette intégration. Filtrez chaque dashboard par équipe, utilisateur et modèle.

Par exemple, le dashboard Anthropic détaille le coût estimé et les jetons par produit Claude et par modèle :

{{< img src="/ai_agents_console/agent_console_integrations_anthropic.png" alt="Dashboard Anthropic affichant le coût estimé et les jetons pour l'entreprise, le coût par produit Claude (Claude Code, Chat, Design et Cowork), le coût au fil du temps et les jetons par modèle" style="width:100%;" >}}

Le dashboard Codex affiche le coût estimé, les utilisateurs actifs, les sessions, les crédits et les jetons, ainsi que les tendances d'utilisation et d'adoption et les principaux utilisateurs :

{{< img src="/ai_agents_console/agent_console_codex_integration.png" alt="Dashboard Codex affichant le coût estimé, les utilisateurs actifs, les sessions, les crédits, le nombre total de jetons, les sessions et les tours au fil du temps, les jetons par type et les principaux utilisateurs selon le nombre de tours et de crédits" style="width:100%;" >}}

## My Usage {#my-usage}

L'onglet {{< ui >}}My Usage{{< /ui >}} affiche votre propre utilisation de l'IA. Il inclut vos dépenses quotidiennes, empilées par fournisseur, et une ventilation des tâches pour lesquelles vous avez utilisé des agents IA. Filtrez par fournisseur et par modèle.

{{< img src="/ai_agents_console/agent_console_my_usage.png" alt="Onglet My Usage affichant un graphique des dépenses quotidiennes personnelles empilées par fournisseur et un graphique de répartition des tâches" style="width:100%;" >}}

Utilisez la navigation latérale pour basculer entre {{< ui >}}Overview{{< /ui >}}, {{< ui >}}Tasks{{< /ui >}}, {{< ui >}}Productivity{{< /ui >}}, {{< ui >}}Models{{< /ui >}}, {{< ui >}}Skills{{< /ui >}}, {{< ui >}}Tools{{< /ui >}} et {{< ui >}}Sessions{{< /ui >}}. La vue Tasks utilise l'intelligence de session pour classer les tours provenant de vos sources connectées, comme décrit dans la section [Tasks](#tasks). Les vues Skills, Tools et Sessions utilisent les données de session de [Trajectory][6], ainsi que les données des tours Codex lorsque Codex est connecté. La vue Models utilise les données de vos intégrations connectées.

My Usage et Usage proposent les mêmes vues. Pour une description de chaque vue, consultez [Usage](#usage).

## Utilisation {#usage}

L'onglet {{< ui >}}Usage{{< /ui >}} propose les mêmes vues que My Usage, avec des données agrégées à l'échelle de votre organisation. Utilisez-le pour comprendre à quelles fins les équipes utilisent les agents IA, identifier les utilisateurs intensifs et les cas atypiques, et comparer l'adoption entre les équipes.

### Tâches {#tasks}

Agent Console classe les tours des agents IA et des chats en types et sous-types de tâches. Il utilise l'intelligence de session Datadog ainsi que les étiquettes de tâche du flux de tours Codex (affiché sous le nom Codex Insights dans l'interface utilisateur). Les exemples incluent Code Implementation (Bug Fixing, Backend Features, Refactoring), Engineering Operations, Code Validation et Code Understanding.

L'intelligence de session classe les tours provenant de l'une des sources connectées suivantes :

- **ChatGPT Enterprise** : API de conformité OpenAI et API des tours Codex (ChatGPT Chat, ChatGPT Work et Codex).
- **Claude Enterprise** : API de conformité Anthropic (Claude Chat, Claude Cowork (Web) et Claude Design).
- **AI Gateway** : trafic des modèles acheminé via [Datadog AI Gateway][14].
- **Claude Code (OTel)** : télémétrie de Claude Code envoyée via OpenTelemetry. Consultez la section [Claude Code avec OpenTelemetry][16] de la page Set Up Agent Console.
- **Trajectory** : sessions d'agents de codage et de bureau capturées avec [Trajectory][6] (comme Claude Code, Codex, Cursor, OpenCode et Pi). Consultez la section [Autres agents de codage et de bureau avec Trajectory][17] de la page Set Up Agent Console.

Agent Console combine les tours issus des exportations de conformité, des tours Codex, d'AI Gateway et de Claude Code (OTel) sans compter deux fois les tours Codex provenant de différentes sources. Pour les agents de codage, Trajectory sert de solution de secours par utilisateur pour les utilisateurs non couverts par une autre source activée. Si Claude Code (OTel) et AI Gateway rapportent tous deux les tours Claude Code des mêmes utilisateurs, Agent Console compte ces tours deux fois.

La vue {{< ui >}}Tasks{{< /ui >}} représente chaque type de tâche selon la proportion d'utilisateurs concernés (% des utilisateurs actifs) et les dépenses par utilisateur actif. Le tableau liste le coût, le coût par tâche et le nombre de tâches pour chacune d'elles. Basculez entre {{< ui >}}Task Type{{< /ui >}} et {{< ui >}}Sub-Task Type{{< /ui >}} pour ajuster le niveau de détail. Les sources de l'API Compliance n'émettent pas directement de coût par tour. Pour ces sources, Agent Console répartit le coût quotidien facturé du produit de chaque utilisateur sur ses tours classifiés.

{{< img src="/ai_agents_console/agent_console_tasks_2.png" alt="La vue Tasks affiche un graphique à bulles des types de tâches selon la proportion d'utilisateurs concernés et les dépenses par utilisateur actif, avec des boutons de bascule Task Type et Sub-Task Type, ainsi qu'un tableau indiquant le coût, le coût par tâche et le nombre de tâches." style="width:100%;" >}}

Sélectionnez un type de tâche pour ouvrir un panneau de détails présentant ses sous-types de tâches, le coût par tâche, le coût total des tâches et le nombre de tâches. Lorsque les données de session complètes de Trajectory sont disponibles, le panneau de détails affiche également le nombre moyen de tours et les résultats des tâches.

{{< img src="/ai_agents_console/agent_console_tasks_view_2.png" alt="Le panneau de détails du type de tâche Code Implementation affiche les tâches par sous-type de tâche, le coût par tâche, le coût total des tâches, le nombre de tâches et le nombre moyen de tours." style="width:100%;" >}}

Pour configurer les sources de données pour la classification des tâches, consultez la section [Configurer l'intelligence de session][15] de la page Configurer Agent Console.

### Productivité des utilisateurs et des équipes {#user-and-team-productivity}

La vue {{< ui >}}Productivity{{< /ui >}} vous donne une visibilité sur la façon dont chaque ingénieur et les équipes utilisent les outils d'IA. Utilisez-le pour :
- Identifier vos plus gros dépensiers et vos contributeurs les plus productifs
- Repérer les profils atypiques en matière d'efficacité, comme les ingénieurs dont les dépenses sont élevées mais la production faible
- Voir une ventilation complète des coûts par utilisateur, agent et modèle
- Examiner les dépenses, l'historique des pull requests ou des merge requests et la répartition des modèles de chaque utilisateur

{{< img src="/ai_agents_console/user_analytics_user_detail_panel.png" alt="Panneau de détails de l'utilisateur présentant une répartition pour un utilisateur sélectionné, notamment les dépenses par agent, la répartition des modèles et l'historique des PR" style="width:100%;" >}}

### Modèles, compétences, outils et sessions {#models-skills-tools-and-sessions}

La vue {{< ui >}}Models{{< /ui >}} indique les modèles utilisés par votre organisation, d'après les données de vos intégrations connectées.

Pour les agents suivis avec [Trajectory][6], les vues {{< ui >}}Skills{{< /ui >}}, {{< ui >}}Tools{{< /ui >}} et {{< ui >}}Sessions{{< /ui >}} indiquent les compétences et les outils qu'ils utilisent et vous permettent d'examiner leurs sessions individuelles.

## Bits AI agents{#bits-ai-agents}

{{< img src="/ai_agents_console/bits_ai_agents.png" alt="Onglet Bits AI Agents avec un graphique combiné de l'activité des agents au fil du temps et des cartes individuelles pour Bits Investigation, Bits Code et Bits Agent Builder montrant les enquêtes, les sessions et les exécutions récentes." style="width:100%;" >}}

L'onglet {{< ui >}}Bits AI Agents{{< /ui >}} montre l'utilisation des agents IA intégrés de Datadog aux côtés de vos autres outils d'IA. La vue combinée des enquêtes, sessions et exécutions sur tous les agents Datadog vous permet de corréler l'activité de Bits AI avec le reste de votre organisation.

Des cartes individuelles résument l'activité de chaque agent Bits AI, notamment [Bits Investigation][10], [Bits Code][11] et [Bits Agent Builder][12]. Cliquez sur {{< ui >}}View Details{{< /ui >}} sur une carte pour examiner cet agent.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/ai-agents-console
[2]: /fr/integrations/anthropic-usage-and-costs/
[3]: /fr/integrations/cursor/
[4]: /fr/integrations/github-copilot/
[5]: /fr/integrations/openai-codex/
[6]: https://github.com/datadog-labs/trajectory
[7]: https://github.com/datadog-labs/trajectory/blob/main/docs/SUPPORTED-CLIENTS.md
[8]: /fr/ai_agents_console/setup/
[9]: /fr/ai_agents_console/setup/#connect-productivity-tools
[10]: /fr/bits_ai/bits_investigation/
[11]: /fr/bits_ai/bits_code/
[12]: /fr/actions/agents/
[13]: /fr/integrations/openai/?tab=apikey
[14]: /fr/ai_gateway/
[15]: /fr/ai_agents_console/setup/#set-up-session-intelligence
[16]: /fr/ai_agents_console/setup/#claude-code-with-opentelemetry
[17]: /fr/ai_agents_console/setup/#other-coding-and-desktop-agents-with-trajectory