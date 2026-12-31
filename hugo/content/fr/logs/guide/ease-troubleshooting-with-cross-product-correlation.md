---
further_reading:
- link: /getting_started/tagging/unified_service_tagging/
  tag: Documentation
  text: En savoir plus sur Unified Service Tagging
- link: /tracing/other_telemetry/connect_logs_and_traces
  tag: Documentation
  text: Connecter les logs et les traces
- link: /real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
  tag: Documentation
  text: Connecter RUM & Session Replay et les traces
- link: /synthetics/apm/
  tag: Documentation
  text: Connecter les tests Synthetic et les traces
title: Faciliter le dépannage grâce à la corrélation entre produits
---
## Présentation {#overview}

[Unified Service Tagging][1] permet des capacités de corrélation de haut niveau. Il peut arriver que le point de départ de votre investigation soit un log, une trace, une vue ou un seul test Synthetic. La corrélation des logs, des traces et des vues avec d'autres données fournit un contexte utile pour estimer l'impact commercial et identifier rapidement la cause première d'un problème.

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/full-stack-cover.png" alt="Corrélation de pile complète" style="width:100%;" >}}

Ce guide vous explique comment mettre en corrélation les données de votre pile complète. Selon votre cas d'utilisation, vous pouvez ignorer certaines étapes ci-dessous. Les étapes dépendantes d'autres étapes sont explicitement indiquées.

1. [Corréler les logs côté serveur avec les traces](#correlate-server-side-logs-with-traces)
   * [Corréler les logs d'application](#correlate-application-logs)
   * [Corréler les logs de proxy](#correlate-proxy-logs)
   * [Corréler les logs de base de données](#correlate-database-logs)
2. [Corréler les produits frontend](#correlate-frontend-products)
   * [Corréler les logs de navigateur avec RUM](#correlate-browser-logs-with-rum)
3. [Corréler l'expérience utilisateur avec le comportement du serveur](#correlate-user-experience-with-server-behavior)
   * [Corréler les vues RUM avec les traces](#correlate-rum-views-with-traces)
   * [Exploiter la corrélation des traces pour dépanner les tests Synthetic](#leverage-trace-correlation-to-troubleshoot-synthetic-tests)

## Corréler les logs côté serveur avec les traces {#correlate-server-side-logs-with-traces}

Lorsque vos utilisateurs rencontrent des erreurs ou une latence élevée dans votre application, consulter les logs spécifiques d'une requête problématique peut révéler exactement ce qui a mal tourné. En regroupant tous les logs relatifs à une requête donnée, vous pouvez voir en détail comment elle a été traitée du début à la fin, afin de diagnostiquer rapidement le problème.

La corrélation de vos logs avec les traces facilite également [une stratégie d'échantillonnage agressive sans perdre la cohérence au niveau de l'entité][2] grâce à l'utilisation de `trace_id`. Comme les traces et les logs sont échantillonnés indépendamment, un log peut contenir un ID de trace qui fait référence à une trace qui n'a pas été conservée. Pour plus d'informations, consultez [Le log contient un ID de trace mais la trace associée est manquante][21].

[La corrélation des logs d'application](#correlate-application-logs) offre une visibilité étendue sur l'ensemble de votre pile, mais certains cas d'utilisation spécifiques nécessitent une corrélation plus approfondie dans votre pile. Suivez les liens pour terminer la configuration selon le cas d'utilisation :

* [Corréler les logs de proxy](#correlate-proxy-logs)
* [Corréler les logs de base de données](#correlate-database-logs)

### Corréler les logs d'application {#correlate-application-logs}

#### Pourquoi ? {#why}

Les logs d'application fournissent le plus de contexte sur la plupart des problèmes de code et de logique métier. Ils peuvent même vous aider à résoudre des problèmes liés à d'autres services. Par exemple, la plupart des ORM enregistrent les erreurs de base de données.

#### Comment ? {#how}

Utilisez l'une des [diverses corrélations prêtes à l'emploi][3]. Si vous utilisez un traceur personnalisé ou si vous rencontrez des problèmes, consultez la [FAQ sur la corrélation][4].

### Corréler les logs de proxy {#correlate-proxy-logs}

#### Pourquoi ? {#why-1}

Les logs de proxy fournissent plus d'informations que les logs d'application car ils couvrent davantage de points d'entrée et donnent des informations sur le contenu statique et les redirections.

#### Comment ? {#how-1}

Le traceur d'application génère des ID de trace par défaut. Cela peut être modifié en injectant `x-datadog-trace-id` dans les en-têtes de requête HTTP.

#### NGINX {#nginx}

Pour corréler les logs NGINX avec les traces, vous devez configurer votre NGINX `log_format` pour inclure l'ID de trace, puis configurer un pipeline Datadog pour analyser cet ID à partir de vos logs.

Consultez la section [Instrumenting NGINX][20] pour obtenir des instructions de configuration complètes et de bout en bout.

### Corréler les logs de base de données {#correlate-database-logs}

#### Pourquoi ? {#why-2}

Les logs de base de données sont souvent difficiles à contextualiser en raison des similitudes entre les requêtes, de l'anonymisation des variables et de l'utilisation intensive.

Par exemple, les requêtes lentes en production sont difficiles à reproduire et à analyser sans investir beaucoup de temps et de ressources. Vous trouverez ci-dessous un exemple de la manière de corréler l'analyse des requêtes lentes avec les traces.

#### Comment ? {#how-2}

#### PostgreSQL {#postgresql}

##### Enrichir vos logs de base de données {#enrich-your-database-logs}

Les logs par défaut de PostgreSQL ne sont pas détaillés. Suivez [ce guide d'intégration][8] pour les enrichir.

Les bonnes pratiques en matière de requêtes lentes suggèrent également de consigner automatiquement les plans d'exécution des instructions lentes, afin que vous n'ayez pas à exécuter `EXPLAIN` manuellement. Pour exécuter `EXPLAIN` automatiquement, mettez à jour `/etc/postgresql/<VERSION>/main/postgresql.conf` avec :

```conf
session_preload_libraries = 'auto_explain'
auto_explain.log_min_duration = '500ms'
```

Les requêtes de plus de 500 ms consignent leur plan d'exécution.

**Remarque** : `auto_explain.log_analyze = 'true'` fournit encore plus d'informations, mais impacte considérablement les performances. Pour plus d'informations, consultez la [documentation officielle][9].

##### Injecter trace_id dans vos logs de base de données {#inject-trace-id-into-your-database-logs}

Injectez `trace_id` dans la plupart de vos logs de base de données avec des [commentaires SQL][10]. Voici un exemple avec Flask et SQLAlchemy :

```python
if os.environ.get('DD_LOGS_INJECTION') == 'true':
    from ddtrace import tracer
    from sqlalchemy.engine import Engine
    from sqlalchemy import event

    @event.listens_for(Engine, "before_cursor_execute", retval=True)
    def comment_sql_calls(conn, cursor, statement, parameters, context, executemany):
        trace_ctx = tracer.get_log_correlation_context()
        statement = f"{statement} -- dd.trace_id=<{trace_ctx['trace_id']}>"
        return statement, parameters
```

**Remarque** : cela ne corrèle que les logs qui incluent une instruction de requête. Les logs d'erreurs comme `ERROR:  duplicate key value violates unique constraint "<TABLE_KEY>"` restent hors contexte. La plupart du temps, vous pouvez toujours obtenir des informations sur les erreurs via les logs de votre application.

Clonez et personnalisez le pipeline PostgreSQL :

1. Ajoutez un nouveau [grok parser][6] :
   ```text
   extract_trace %{data}\s+--\s+dd.trace_id=<%{notSpace:dd.trace_id}>\s+%{data}
   ```

2. Ajoutez un [remappeur d'ID de trace][7] sur l'attribut `dd.trace_id`.

Voici un exemple de plan d'exécution de requête lente provenant d'une trace lente :

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/slow-query-root-cause.png" alt="Corrélation des logs de requêtes lentes" style="width:100%;" >}}

## Corréler les produits frontend {#correlate-frontend-products}

### Corréler les logs de navigateur avec RUM et Session Replay {#correlate-browser-logs-with-rum-session-replay}

#### Pourquoi ? {#why-3}

Les [logs de navigateur][11] au sein d'un événement RUM fournissent du contexte et des informations sur un problème. Dans l'exemple suivant, les logs de navigateur indiquent que la cause racine de la mauvaise requête est un ID utilisateur non valide.

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/browser-logs-in-rum.png" alt="Logs de navigateur dans une action RUM" style="width:100%;" >}}

La corrélation de vos logs de navigateur avec RUM facilite également une [stratégie d'échantillonnage agressive sans perdre la cohérence au niveau de l'entité][2] grâce à l'utilisation d'attributs tels que `session_id` et `view.id`.

#### Comment ? {#how-3}

Les logs de navigateur et les événements RUM sont corrélés automatiquement. Pour plus d'informations, consultez [Facturation RUM et Session Replay][12]. Vous devez [faire correspondre les configurations entre le SDK RUM Browser et le SDK Logs][13].

## Corréler l'expérience utilisateur avec le comportement du serveur {#correlate-user-experience-with-server-behavior}

La surveillance traditionnelle du backend et du frontend est cloisonnée et peut nécessiter des workflows distincts pour résoudre les problèmes sur l'ensemble d'une pile. Les corrélations full-stack de Datadog vous permettent d'identifier une cause racine, qu'elle provienne d'un problème de navigateur ou d'un downtime de la base de données, et d'estimer l'impact sur l'utilisateur.

Cette section vous explique comment activer ces corrélations :

* [Corréler les vues RUM avec les traces](#correlate-rum-views-with-traces)
* [Exploiter la corrélation de traces pour résoudre les problèmes des tests Synthetic](#leverage-trace-correlation-to-troubleshoot-synthetic-tests)

### Corréler les vues RUM avec les traces {#correlate-rum-views-with-traces}

#### Pourquoi ? {#why-4}

L'intégration d'APM avec RUM et Session Replay vous permet de visualiser vos données frontend et backend au même endroit, ainsi que de :

* Identifier rapidement les problèmes n'importe où dans votre stack, y compris sur le frontend
* Comprendre parfaitement ce que vivent vos utilisateurs

#### Comment ? {#how-4}

Vous pouvez accéder aux vues RUM dans le [Trace Explorer][14] et aux traces APM dans le [RUM Explorer][15]. Pour plus d'informations, consultez [Connecter RUM et les traces][16]. 

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/trace-details-rum.png" alt="Informations RUM dans une trace" style="width:100%;" >}}

Il n'existe aucune corrélation directe entre les vues RUM et les logs serveur. Pour voir les événements RUM dans un log et les logs dans un événement RUM, cliquez sur l'onglet {{< ui >}}Traces{{< /ui >}}. 

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/rum-action-server-logs.png" alt="Logs dans un aperçu de trace d'action RUM" style="width:100%;" >}}

### Exploiter la corrélation de traces pour dépanner les tests Synthetic {#leverage-trace-correlation-to-troubleshoot-synthetic-tests}

#### Pourquoi ? {#why-5}

L'intégration APM avec Synthetic Monitoring vous permet de naviguer depuis une exécution de test ayant échoué jusqu'à la cause racine du problème grâce à la trace générée par le test.

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/synthetic-trace-root-cause.png" alt="Cause racine de l'échec d'un test Synthetic" style="width:100%;" >}}

Les détails réseau issus de votre test, les informations sur le backend et l'infrastructure ainsi que les logs issus de votre trace, et les événements RUM (pour les [tests de navigateur][17] uniquement) vous donnent accès à des détails supplémentaires sur le comportement de votre application et l'expérience utilisateur.

#### Comment ? {#how-5}

Une fois l'APM activé sur l'endpoint de votre application, vous pouvez accéder aux traces APM dans la [page Synthetic Monitoring & Continuous Testing][18]. 

Pour en savoir plus, consultez [Associer les tests Synthetic et les traces][19].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/getting_started/tagging/unified_service_tagging
[2]: /fr/logs/indexes/#sampling-consistently-with-higher-level-entities
[3]: /fr/tracing/other_telemetry/connect_logs_and_traces
[4]: /fr/tracing/faq/why-cant-i-see-my-correlated-logs-in-the-trace-id-panel
[5]: /fr/tracing/trace_collection/proxy_setup/?tab=nginx
[6]: /fr/logs/log_configuration/processors/grok_parser/
[7]: /fr/logs/log_configuration/processors/trace_remapper/
[8]: /fr/integrations/postgres/?tab=host#log-collection
[9]: https://www.postgresql.org/docs/13/auto-explain.html
[10]: https://www.postgresql.org/docs/13/sql-syntax-lexical.html#SQL-SYNTAX-COMMENTS
[11]: /fr/logs/log_collection/javascript/
[12]: /fr/account_management/billing/rum/#how-do-you-view-logs-from-the-browser-collector-in-rum
[13]: /fr/real_user_monitoring/setup/install/?platform=browser
[14]: https://app.datadoghq.com/apm/traces
[15]: https://app.datadoghq.com/rum/explorer
[16]: /fr/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[17]: /fr/synthetics/browser_tests/
[18]: https://app.datadoghq.com/synthetics/tests
[19]: /fr/synthetics/apm
[20]: /fr/tracing/trace_collection/proxy_setup/nginx
[21]: /fr/logs/troubleshooting/#log-has-a-trace-id-but-the-associated-trace-is-missing