---
aliases:
- /fr/bits_ai/bits_ai_sre/investigate_alerts/
- /fr/bits_ai/bits_investigation/investigate_alerts/
- /fr/bits_ai/bits_ai_sre/investigate_issues/
description: Utilisez Bits Investigation pour enquêter automatiquement sur les alertes
  de monitor et fournir une analyse de la cause racine, permettant une résolution
  d'incident plus rapide.
further_reading:
- link: https://www.datadoghq.com/blog/bits-ai-sre-deeper-reasoning
  tag: Blog
  text: 'Découvrez le nouveau Bits Investigation : un raisonnement plus approfondi,
    deux fois plus rapide'
- link: https://www.datadoghq.com/blog/rum-bits-ai/
  tag: Blog
  text: Résoudre les problèmes grâce aux investigations assistées par IA et à la recherche
    dans Datadog RUM
title: Investigate Issues
---
## Démarrer une Bits Investigation {#start-a-bits-investigation}

Vous pouvez configurer Bits pour qu'il examine automatiquement les problèmes en créant un périmètre Autonomous Ops. Pour plus de détails, consultez [Investigations automatiques](#enable-automatic-investigations).

Vous pouvez également démarrer une investigation manuellement à partir des emplacements suivants :

- [Alertes de moniteur](#manual-monitor-alerts)
- [Tests Synthetic](#synthetic-tests)
- [Real User Monitoring](#real-user-monitoring)
- [Error Tracking](#error-tracking)
- [Bits Chat](#general-prompt)

Pour démarrer des investigations à partir d'assistants IA, d'applications ou de la ligne de commande, consultez [MCP, API, CLI](/bits_ai/bits_investigation/mcp_api_cli/).

### Investigations automatiques {#enable-automatic-investigations}

Configurez des investigations automatiques avec un périmètre [Autonomous Ops][25]. Un périmètre définit les ressources, les alertes de moniteur ou les canaux Slack que Bits surveille, ainsi que des conseils pour le tri et l'investigation des problèmes.

1. Accédez à [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Scopes{{< /ui >}}][5] et cliquez sur {{< ui >}}Create scope{{< /ui >}}.
1. Choisissez le type de périmètre et configurez sa couverture. Pour une couverture basée sur les moniteurs, sélectionnez {{< ui >}}Watch monitor alerts{{< /ui >}} et saisissez un tag ou une requête pour les moniteurs que Bits doit surveiller.
1. Ajoutez des conseils et configurez les notifications Slack, puis cliquez sur {{< ui >}}Create Scope{{< /ui >}}.

Pour connaître tous les types de périmètres et les options de configuration, consultez [Créer un périmètre][24]. Bits trie les alertes dans le périmètre et examine les problèmes nécessitant une attention particulière. Examinez les résultats dans [{{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Runs{{< /ui >}}][26].

<div class="alert alert-info">Utilisez <a href="https://app.datadoghq.com/bits/settings/legacy-monitor-investigations">Bits AI Settings &gt; Legacy Monitor Investigations</a> uniquement pour gérer les moniteurs pour lesquels vous aviez précédemment activé les investigations automatiques individuellement. Utilisez des périmètres pour configurer de nouvelles investigations automatiques. Pour plus de détails, consultez <a href="/bits_ai/bits_settings/#legacy-monitor-investigations">Anciennes investigations de moniteurs</a>.</div>

### Alertes de monitor {#manual-monitor-alerts}

Vous pouvez démarrer une investigation sur une alerte de moniteur individuelle ou un événement warn à partir des emplacements suivants :

- **Page d'état du moniteur** : sur la page d'état d'un [moniteur pris en charge](#supported-monitors), cliquez sur {{< ui >}}Investigate with Bits Investigation{{< /ui >}} dans le coin supérieur droit.
- **Panneau latéral d'événement de moniteur** : dans le panneau latéral d'événement d'un moniteur pris en charge, cliquez sur {{< ui >}}Investigate with Bits Investigation{{< /ui >}}.
- **Slack** : Répondez à une notification de moniteur avec `@Datadog Investigate this alert`. Pour cela, vous devez [connecter votre espace de travail Slack à Bits Investigation][8].

<div class="alert alert-info">Pour recevoir les résultats d'investigation dans Microsoft Teams, <a href="/bits_ai/bits_investigation/configure/#microsoft-teams">envoyez les notifications de moniteur vers un canal Microsoft Teams</a>.</div>

#### Moniteurs pris en charge {#supported-monitors}

Bits est capable d'exécuter des investigations sur les types de monitors suivants:
  - Métrique
  - Anomalie
  - Prévision
  - Intégration
  - Singularité
  - Logs
  - APM (`APM Metrics` uniquement; `Trace Analytics` n'est pas pris en charge)
  - Composites. Pour les investigations automatiques :
    - Au moins un moniteur enfant doit être d'un type pris en charge.
    - Les moniteurs enfants de type métrique et log ne sont comptabilisés que si le moniteur enfant possède un tag `service`, ou si sa requête filtre ou regroupe par `service`.
  - SLOs
  - API Synthetics et tests Browser
  - RUM

### Tests Synthetic {#synthetic-tests}

Lorsqu'un monitor de test Synthetic de navigateur ou d'API se déclenche, vous pouvez lancer Bits Investigation pour identifier la cause racine. Bits analyse les résultats et l'historique des tests Synthetic parallèlement aux traces, aux logs et aux métriques. Il fait ressortir une cause première probable et identifie si l'échec reflète une réelle régression ou une mauvaise configuration.

#### Depuis la page de détails du test Synthetic {#from-the-synthetic-test-details-page}

1. Sur la page [Synthetic Tests][18], ouvrez le test Synthetic que vous souhaitez investiguer et accédez à la section {{< ui >}}Timeline{{< /ui >}}.
1. Sélectionnez l'événement {{< ui >}}Alert Triggered{{< /ui >}} pour l'exécution de test en échec.
1. Cliquez sur {{< ui >}}Investigate with Bits{{< /ui >}}.

L'investigation s'ouvre dans une nouvelle page, et vous pouvez également la consulter depuis la page de détails du test une fois qu'elle est terminée.

#### Depuis un monitor Synthetic {#from-a-synthetic-monitor}

Les monitors Synthetic prennent en charge les mêmes points d'entrée basés sur les monitors que les autres types de monitors pris en charge. Consultez [Alertes de moniteur](#manual-monitor-alerts) pour connaître les options disponibles, ou incluez des moniteurs Synthetic dans un périmètre Autonomous Ops pour trier leurs alertes et enquêter sur celles-ci automatiquement. Pour plus de détails, consultez [Investigations automatiques](#enable-automatic-investigations).

### Real User Monitoring {#real-user-monitoring}

Vous pouvez lancer Bits Investigation depuis plusieurs endroits dans Real User Monitoring (RUM) :

- Cartes de recommandation sur la page **Optimisation** de RUM et dans Operations Monitoring. Pour plus de détails, consultez [Optimiser les performances avec Bits AI][19].
- Le bouton **Anomaly · Investigate** sur un graphique vital RUM. Pour plus de détails, consultez [Examinez les régressions et les alertes avec Bits AI][20].
- Les monitors RUM, qui prennent en charge les mêmes points d'entrée basés sur les monitors que les autres types de monitors pris en charge, y compris [les investigations automatiques](#enable-automatic-investigations). Pour plus de détails, consultez [Examinez les régressions et les alertes avec Bits AI][20].

### Error Tracking {#error-tracking}

Vous pouvez lancer une investigation Bits à partir d'un problème Error Tracking. Pour démarrer une investigation, cliquez sur {{< ui >}}Investigate this issue{{< /ui >}} dans l'onglet {{< ui >}}Review{{< /ui >}} du panneau de problème. Bits analyse l'erreur, sa trace de pile et la télémétrie associée. Si vous configurez [Source Code Integration][17], Bits analyse également votre code source. Il résume ensuite la cause première et l'impact dans le panneau du problème. Pour plus de détails, consultez [Enquêter sur les erreurs avec Bits AI][21].

### Bits Chat {#general-prompt}

Dans [Bits Chat][16], demandez à Bits d'enquêter sur le problème que vous souhaitez résoudre. Incluez autant de contexte pertinent que possible :
- Symptômes observés (par ex. erreurs, latence), y compris tout lien vers la télémétrie Datadog qui l'indique
- Tags pertinents tels que le service, l'application ou l'environnement qui isolent le problème
- Une fenêtre temporelle

Plus votre prompt est précis, plus l'investigation sera exacte et utile.

Bons exemples :
- Analyser les requêtes vers search-service en prod. Certaines requêtes renvoient des résultats vides alors qu'elles ne le devraient pas. Le problème a commencé vers 10:00 UTC.
- Analyser la cause de ces erreurs : https://app.datadoghq.com/logs?query=service%3Asearch-service%20status%3Aerror Elles ont commencé à apparaître il y a environ 5 minutes.

Mauvais exemple :
- L'application est lente. Quel est le problème ?

Vous pouvez également déclencher une investigation depuis Slack.  Mentionnez Datadog dans un message : `@Datadog Investigate high CPU in ai-gateway in prod over the last 30 minutes`. Si déclenchée dans un fil de discussion Slack, Bits Investigation utilise automatiquement l'intégralité du fil comme contexte d'investigation.

## Comment Bits Investigation enquête {#how-bits-investigates}
Lorsqu'elle enquête sur un problème, Bits Investigation fonctionne en boucle continue d'observation, de raisonnement et d'action. Elle commence par formuler des hypothèses sur la cause première potentielle, puis utilise ses outils pour interroger les données de télémétrie afin de valider ou d'invalider ces hypothèses. Chaque étape s'appuie sur les conclusions précédentes. À mesure que de nouveaux éléments apparaissent, Bits met à jour sa compréhension, affine son raisonnement et enchaîne des étapes d'investigation supplémentaires, en s'adaptant et en corrigeant sa trajectoire jusqu'à ce qu'elle converge vers la cause première la plus probable.

Bits utilise Scout, le modèle d'IA de Datadog spécialisé dans l'investigation des problèmes de production, ainsi que des modèles de pointe pour rassembler des preuves, tester des hypothèses et identifier les causes premières. Scout aide également à réduire le coût moyen d'une investigation. Datadog gère la sélection des modèles, vous n'avez donc pas besoin d'effectuer la moindre mise en place ni de modifier la configuration pour utiliser Scout. Pour en savoir plus, lisez [l'article de blog Datadog présentant Scout 1.0][27].

À la fin d'une investigation, Bits Investigation présente soit une conclusion claire étayée par des preuves, soit la qualifie de non concluante lorsque les données disponibles sont insuffisantes pour étayer une conclusion défendable.

{{< img src="bits_ai/bits_ai_sre_investigation_hypotheses.png" alt="Organigramme montrant les hypothèses que Bits Investigation a formulées et testées" style="width:100%;" >}}

Lorsque Bits parvient à une conclusion, il suggère les prochaines étapes, telles qu'une correction de code, une action de tri ou une action sur l'infrastructure. Pour plus de détails, consultez [Bits Remediation][23].

### Sources de données prises en charge {#supported-data-sources}
Bits utilise les sources de données suivantes lors de ses investigations:

#### Produits Datadog {#datadog-products}
- Métriques
- Traces APM
- Logs
- Dashboards
- Événements
- [Suivi des changements][4]
- [Code source][17] (GitHub uniquement)
- Watchdog
- Real User Monitoring
- Error Tracking
- Network Path
- Database Monitoring
- Continuous Profiler

<div class="alert alert-tip"><b>Ajouter une délimitation de service : </b> Pour les monitors associés à un service, ajoutez un tag de service au monitor, ou filtrez ou regroupez la requête du monitor par service. Cela aide Bits à corréler les données avec plus de précision.</div>

#### Intégrations tierces {#third-party-integrations}
- Grafana
- Dynatrace
- Sentry
- Splunk
- ServiceNow
- Confluence

<div class="alert alert-info">
Les intégrations tierces sont en préversion pour tous les clients.</div>

Pour connaître les meilleures pratiques permettant de maximiser l'efficacité des investigations, consultez [Sources de connaissances][9].

### Modes d'affichage des investigations {#investigation-display-modes}
Il existe deux modes d'affichage : Étapes d'investigation et Arbre d'hypothèses.

Pendant qu'une investigation est en cours, Bits Investigation capture chaque étape qu'elle réalise — y compris la manière dont elle évalue les preuves et prend des décisions — dans la vue {{< ui >}}Investigation Steps{{< /ui >}}. Cela fournit un enregistrement détaillé et en temps réel du processus de raisonnement de l'agent.

Une fois l'investigation terminée, vous pouvez passer à la vue {{< ui >}}Hypothesis Tree{{< /ui >}} pour explorer une visualisation structurée sous forme d'arbre du chemin d'investigation, ce qui facilite la compréhension des résultats et des conclusions en un coup d'œil.


## Rapports {#reports}

Les rapports d'investigation vous permettent de suivre le nombre d'investigations réalisées au fil du temps par moniteur, utilisateur, service et équipe. Vous pouvez également suivre le temps moyen jusqu'à la conclusion pour évaluer l'impact de Bits Investigation sur votre efficacité en astreinte.

[4]: /fr/change_tracking
[5]: https://app.datadoghq.com/bits/autonomous-ops/scopes
[6]: https://app.datadoghq.com/monitors/manage
[8]: /fr/bits_ai/bits_investigation/configure#slack
[9]: /fr/bits_ai/bits_investigation/knowledge_sources/
[10]: /fr/incident_response/on-call/pages/#page-from-notifications
[14]: /fr/incident_response/work_management/notifications_integrations/#third-party-tickets
[15]: /fr/account_management/rbac/permissions/#bits-ai
[16]: /fr/bits_ai/bits_chat/
[17]: /fr/source_code/#tag-your-apm-telemetry-with-git-information
[18]: https://app.datadoghq.com/synthetics/tests
[19]: /fr/real_user_monitoring/investigate_problems/troubleshoot_with_ai/optimize_performance/
[20]: /fr/real_user_monitoring/investigate_problems/troubleshoot_with_ai/investigate_regressions/
[21]: /fr/error_tracking/bits_investigation/
[23]: /fr/bits_ai/bits_remediation/
[24]: /fr/bits_ai/bits_autonomous_operations/#create-a-scope
[25]: /fr/bits_ai/bits_autonomous_operations/
[26]: https://app.datadoghq.com/bits/autonomous-ops/activity
[27]: https://www.datadoghq.com/blog/ai/introducing-scout-sre-specialized-model-bits-ai/

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}