---
algolia:
  tags:
  - apm issues
  - apm faq
  - tracing troubleshooting
  - apm common issues
aliases:
- /fr/tracing/faq/my-trace-agent-log-renders-empty-service-error/
- /fr/tracing/troubleshooting/faq_apm/
description: Guide de dépannage complet pour les problèmes d'APM, incluant la rétention
  des traces, la configuration des services et les erreurs de connexion.
further_reading:
- link: /tracing/troubleshooting/connection_errors
  tag: Documentation
  text: Erreurs de connexion
- link: /tracing/troubleshooting/tracer_startup_logs/
  tag: Documentation
  text: Logs de démarrage du SDK Datadog
- link: /tracing/troubleshooting/tracer_debug_logs/
  tag: Documentation
  text: Logs de débogage du SDK Datadog
- link: /tracing/troubleshooting/agent_apm_metrics/
  tag: Documentation
  text: Métriques APM envoyées par le Datadog Agent
- link: /tracing/trace_pipeline/trace_retention/#create-your-own-retention-filter
  tag: Documentation
  text: Filtre de rétention personnalisé
- link: /tracing/trace_pipeline/ingestion_mechanisms/?tab=java
  tag: Documentation
  text: Échantillonnage d'ingestion des traces
- link: /tracing/troubleshooting/#data-volume-guidelines
  tag: Documentation
  text: Directives sur le volume de données
- link: /integrations/
  tag: Documentation
  text: Liste complète des intégrations Datadog
- link: /tracing/services/inferred_services
  tag: Documentation
  text: Dépendances de service déduites
- link: https://learn.datadoghq.com/courses/troubleshooting-apm-instrumentation-on-a-host
  tag: Centre d'apprentissage
  text: Dépannage de l'instrumentation APM sur un host
title: Dépannage d'APM
---
Si vous rencontrez un comportement inattendu lors de l'utilisation de Datadog APM, lisez les informations sur cette page pour vous aider à résoudre le problème. Datadog recommande de mettre régulièrement à jour les versions des SDK Datadog que vous utilisez, car chaque version contient des améliorations et des correctifs. Si vous continuez à rencontrer des problèmes, contactez le [support Datadog][1].

Les composants suivants sont impliqués dans l'envoi de données APM à Datadog :

{{< img src="tracing/troubleshooting/troubleshooting_pipeline_info_1.png" alt="Pipeline de dépannage APM">}}

Pour plus d'informations, consultez [Support supplémentaire](#additional-support).

## Rétention des traces {#trace-retention}

Cette section traite des problèmes liés à la rétention et au filtrage des données de trace dans Datadog.

{{% collapse-content title="Il y a plus de spans dans le Trace Explorer que sur la page Monitors" level="h3" %}}

Si vous n'avez pas configuré de [filtres de rétention personnalisés][19], c'est un comportement attendu. Voici pourquoi :

La page [Trace Explorer][20] vous permet de rechercher tous les spans ingérés ou indexés à l'aide de n'importe quel tag. Ici, vous pouvez interroger n'importe laquelle de vos traces.

Par défaut, une fois les spans ingérés, ils sont conservés par le [filtre intelligent Datadog][21]. Datadog dispose également d'autres [filtres de rétention][22] activés par défaut pour vous offrir une visibilité sur vos services, endpoints, erreurs et traces à latence élevée.

Cependant, pour utiliser ces traces dans vos moniteurs, vous devez définir des [filtres de rétention personnalisés][19].

Les filtres de rétention personnalisés vous permettent de décider quels spans sont indexés et [conservés][23] en créant, modifiant et désactivant des filtres supplémentaires basés sur des tags. Vous pouvez également définir un pourcentage de spans correspondant à chaque filtre à conserver. Ces traces indexées peuvent ensuite être utilisées dans vos moniteurs.

| PRODUIT                                                | SOURCE DES SPANS                                                      |
|--------------------------------------------------------|------------------------------------------------------------------|
| Monitors                                               | Spans issus de filtres de rétention personnalisés                              |
| Autres produits <br> <i> (Dashboard, Notebook, etc.)</i> | Spans issus de filtres de rétention personnalisés + filtre intelligent Datadog |

{{% /collapse-content %}}

## Métriques de trace {#trace-metrics}

Cette section traite de la résolution des écarts et des incohérences liés aux métriques de trace.

{{% collapse-content title="Les métriques de trace et les métriques personnalisées basées sur les spans ont des valeurs différentes" level="h3" %}}

Les métriques de trace et les métriques personnalisées basées sur les spans peuvent avoir des valeurs différentes car elles sont calculées à partir de jeux de données distincts :

- Les [métriques de trace][24] sont calculées sur la base de 100 % du trafic de l'application, indépendamment de votre configuration d'[échantillonnage d'ingestion de traces][25]. L'espace de nommage des métriques de trace suit ce format : `trace.<SPAN_NAME>.<METRIC_SUFFIX>`.
- Les [métriques personnalisées basées sur les spans][26] sont générées à partir de vos spans ingérés, qui dépendent de votre [échantillonnage d'ingestion de traces][25]. Par exemple, si vous ingérez 50 % de vos traces, vos métriques personnalisées basées sur les spans sont basées sur les 50 % de spans ingérés.

Pour vous assurer que vos métriques de trace et vos métriques personnalisées basées sur les spans ont la même valeur, configurez un taux d'ingestion de 100 % pour votre application ou votre service.

<div class="alert alert-info">Les noms de métriques doivent suivre la <a href="/metrics/custom_metrics/#naming-custom-metrics">convention de nommage des métriques</a>. Les noms de métriques qui commencent par <code>trace.*</code> ne sont pas autorisés et ne sont pas enregistrés.</div>

{{% /collapse-content %}}

## Services {#services}

Cette section couvre les stratégies de dépannage des problèmes liés aux services.

{{% collapse-content title="Un service apparaît comme plusieurs services dans Datadog" level="h3" %}}

Cela peut se produire lorsque le nom du service n'est pas cohérent sur tous les spans.

Par exemple, vous pourriez avoir un seul service tel que `service:test` apparaissant comme plusieurs services dans Datadog :
- `service:test`
- `service:test-mongodb`
- `service:test-postgresdb`

Vous pouvez utiliser [Inferred Service dependencies (Preview)][30]. Les API externes déduites utilisent le schéma de nommage par défaut `net.peer.name`. Par exemple : `api.stripe.com`, `api.twilio.com` et `us6.api.mailchimp.com`. Les bases de données déduites utilisent le nommage par défaut `scheme db.instance`.

Ou bien, vous pouvez fusionner les noms des services en utilisant une variable d'environnement telle que `DD_SERVICE_MAPPING` ou `DD_TRACE_SERVICE_MAPPING`, selon le langage. 

Pour plus d'informations, consultez [Configurer le SDK Datadog][27] ou choisissez votre langue ici :

{{< tabs >}}
{{% tab "Java" %}}

`dd.service.mapping`
: **Variable d'environnement** : `DD_SERVICE_MAPPING`<br>
**Par défaut** : `null`<br>
**Exemple** : `mysql:my-mysql-service-name-db, postgresql:my-postgres-service-name-db`<br>
Renommez dynamiquement les services via la configuration. Utile pour attribuer aux bases de données des noms distincts selon les services.

{{% /tab %}}

{{% tab "Python" %}}

`DD_SERVICE_MAPPING`
: Définissez des mappages de noms de service pour permettre le renommage des services dans les traces, par exemple : `postgres:postgresql,defaultdb:postgresql`. Disponible à partir de la version 0.47+.

{{% /tab %}}
{{% tab "Go" %}}

`DD_SERVICE_MAPPING`
: **Par défaut** : `null` <br>
Renommez dynamiquement les services via la configuration. Les services peuvent être séparés par des virgules ou des espaces, par exemple : `mysql:mysql-service-name,postgres:postgres-service-name`, `mysql:mysql-service-name postgres:postgres-service-name`.

{{% /tab %}}
{{% tab "Node.js" %}}

`DD_SERVICE_MAPPING`
: **Configuration** : `serviceMapping`<br>
**Par défaut** : N/A<br>
**Exemple** : `mysql:my-mysql-service-name-db,pg:my-pg-service-name-db`<br>
Fournissez des noms de service pour chaque plugin. Accepte des paires `plugin:service-name` séparées par des virgules, avec ou sans espaces.

{{% /tab %}}
{{% tab ".NET" %}}

`DD_TRACE_SERVICE_MAPPING`
: Renommez les services via la configuration. Accepte une liste de paires clé-valeur séparées par des virgules, associant les clés des noms de service à renommer aux noms à utiliser à la place, au format `[from-key]:[to-name]`. <br>
**Exemple** : `mysql:main-mysql-db, mongodb:offsite-mongodb-service`<br>
La valeur `from-key` est spécifique au type d'intégration et doit exclure le préfixe du nom de l'application. Par exemple, pour renommer `my-application-sql-server` en `main-db`, utilisez `sql-server:main-db`. Ajouté dans la version 1.23.0

{{% /tab %}}
{{% tab "PHP" %}}

`DD_SERVICE_MAPPING`
: **INI** : `datadog.service_mapping`<br>
**Par défaut** : `null`<br>
Modifiez le nom par défaut d'une intégration APM. Renommez une ou plusieurs intégrations à la fois, par exemple : `DD_SERVICE_MAPPING=pdo:payments-db,mysqli:orders-db` (voir [Noms d'intégration][1000]).

[1000]: https://docs.datadoghq.com/fr/tracing/trace_collection/library_config/php#integration-names

{{% /tab %}}
{{% tab "Ruby" %}}

Ruby ne prend pas en charge `DD_SERVICE_MAPPING` ou `DD_TRACE_SERVICE_MAPPING`. Consultez la section [Configuration Ruby supplémentaire][2000] pour connaître les options de code permettant de modifier le nom du service.

[2000]: https://docs.datadoghq.com/fr/tracing/trace_collection/automatic_instrumentation/dd_libraries/ruby/#advanced-configuration

{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}

{{% collapse-content title="Augmentation inattendue du nombre de spans ingérés et d'Indexed Spans sur la page Plan and Usage" level="h3" %}}

Les pics d'ingestion et d'indexation de données peuvent être causés par divers facteurs. Pour rechercher la cause d'une augmentation, utilisez les [métriques d'utilisation estimée des traces APM][31] :

| TYPE D'UTILISATION | MÉTRIQUE | DESCRIPTION |
| ------- | ------------ |------------ |
| APM Indexed Spans     | `datadog.estimated_usage.apm.indexed_spans` | Nombre total de spans indexés par les filtres de rétention basés sur les tags.|
| APM Ingested Spans     | `datadog.estimated_usage.apm.ingested_spans`| Nombre total de spans ingérés. |

Le [APM Traces Usage dashboard][28] contient plusieurs groupes de widgets affichant des KPI de haut niveau et des informations d'utilisation supplémentaires.

{{% /collapse-content %}}

{{% collapse-content title="Message d'erreur et trace de pile manquants" level="h3" %}}

Dans certaines traces avec un statut d'erreur, l'onglet {{< ui >}}Errors{{< /ui >}} affiche `Missing error message and stack trace` au lieu des détails de l'exception. 

Un span peut afficher ce message pour deux raisons possibles :
- Le span contient une exception non gérée.
- Une réponse HTTP au sein du span a renvoyé un code d'état HTTP compris entre 400 et 599.

Lorsqu'une exception est gérée dans un bloc try/catch, les tags de span `error.message`, `error.type` et `error.stack` ne sont pas renseignés. Pour renseigner les tags de span d'erreur détaillés, utilisez le code d'[instrumentation personnalisée][18].

{{% /collapse-content %}}

## Directives sur le volume de données {#data-volume-guidelines}

Si vous rencontrez l'un des problèmes suivants, il est possible que vous dépassiez les [directives de volume de Datadog][29] :

- Vos métriques de trace ne s'affichent pas comme prévu sur la plateforme Datadog.
- Certaines des ressources que vous vous attendiez à voir sur la plateforme Datadog sont absentes.
- Vous voyez des traces provenant de votre service mais vous ne parvenez pas à trouver ce service sur la [page Catalog][32].
- Les entités déduites (par exemple, les bases de données ou les API externes) sont absentes de Catalog, ou les statistiques de la carte de service semblent incorrectes.

{{% collapse-content title="Directives sur le volume de données" level="h3" %}}

Votre application instrumentée peut soumettre des spans avec des horodatages allant jusqu'à 18 heures dans le passé et deux heures dans le futur par rapport à l'heure actuelle.

Datadog accepte les combinaisons suivantes pour un intervalle donné de 40 minutes :

- 5 000 combinaisons uniques de `environments` et de `service`
- 100 `primary tag values` uniques par tag principal supplémentaire
- 100 `operation names` uniques par environnement et service
- 1 000 `resources` uniques par environnement, service et nom d'opération
- 30 `versions` uniques par environnement et service
- 100 `inferred entities` uniques (combinaisons de tags homologues) par environnement, service et nom d'opération

Si vous devez prendre en charge des volumes plus importants, contactez le [support Datadog][1] en précisant votre cas d'utilisation.

Datadog tronque les chaînes suivantes si elles dépassent le nombre de caractères indiqué :

| Nom            | Caractères |
|-----------------|------------|
| [service][6]    |  100       |
| operation       |  100       |
| type            |  100       |
| [resource][7]   |  5000      |
| [clé de tag][8]    |  200       |
| [valeur de tag][8]  |  25000     |

De plus, le nombre de [tags de span][8] présents sur un même span ne peut pas dépasser 1 024.

{{% /collapse-content %}}

{{% collapse-content title="Le nombre de services dépasse ce qui est spécifié dans les directives sur le volume de données" level="h3" %}}

Si le nombre de services dépasse ce qui est spécifié dans les [directives sur le volume de données](#data-volume-guidelines), essayez de suivre ces bonnes pratiques pour les conventions de nommage des services.

### Exclure les valeurs de tag d'environnement des noms de service {#exclude-environment-tag-values-from-service-names}

Par défaut, l'environnement (`env`) est le tag principal pour [Datadog APM][17].

{{< img src="/tracing/troubleshooting/troubleshooting-service-naming-convention-issues-3.png" alt="L'environnement est le tag principal par défaut" style="width:100%;" >}}

Un service est généralement déployé dans plusieurs environnements, tels que `prod`, `staging` et `dev`. Les métriques de performance telles que le nombre de requêtes, la latence et le taux d'erreur diffèrent selon les environnements. Le menu déroulant d'environnement dans Catalog vous permet de limiter les données de l'onglet {{< ui >}}Performance{{< /ui >}} à un environnement spécifique.

{{< img src="/tracing/troubleshooting/troubleshooting-service-naming-convention-issues-2.png" alt="Choisir un environnement spécifique à l'aide du menu déroulant `env` dans Catalog" style="width:100%;" >}}

Une pratique qui entraîne souvent des problèmes liés à un nombre excessif de services consiste à inclure la valeur de l'environnement dans les noms de service. Par exemple, vous pourriez avoir deux services uniques au lieu d'un seul car ils fonctionnent dans deux environnements distincts : `prod-web-store` et `dev-web-store`.

Datadog recommande d'ajuster votre instrumentation en renommant vos services.

Les métriques de trace ne sont pas échantillonnées, ce qui signifie que votre application instrumentée affiche toutes les données au lieu de sous-ensembles de celles-ci. Les [directives de volume](#data-volume-guidelines) sont également appliquées.

### Utiliser des tags principaux supplémentaires au lieu d'inclure des partitions de métriques ou des variables de regroupement dans les noms de service {#use-additional-primary-tags-instead-of-putting-metric-partitions-or-grouping-variables-into-service-names}

Vous pouvez utiliser des tags principaux supplémentaires pour regrouper et agréger vos métriques de trace. Utilisez le menu déroulant pour limiter les données de performance à un nom de cluster ou à une valeur de centre de données donnée.

{{< img src="/tracing/troubleshooting/troubleshooting-service-naming-convention-issues-1.png" alt="Utiliser le menu déroulant pour sélectionner une valeur spécifique de cluster ou de centre de données" style="width:100%;" >}}

Inclure des partitions de métriques ou des variables de regroupement dans les noms de service au lieu d'appliquer des tags principaux supplémentaires augmente inutilement le nombre de services uniques dans un compte et peut entraîner des retards ou une perte de données.

Par exemple, au lieu du service `web-store`, vous pourriez décider de nommer différentes instances d'un service `web-store-us-1`, `web-store-eu-1` et `web-store-eu-2` pour voir les métriques de performance de ces partitions côte à côte. Datadog recommande d'implémenter la **valeur de région** (`us-1`, `eu-1`, `eu-2`) en tant que tag principal.

{{% /collapse-content %}}

## Erreurs de connexion {#connection-errors}

Cette section fournit des conseils sur le diagnostic et la résolution des problèmes de connexion et de communication entre vos applications et le Datadog Agent

{{% collapse-content title="Votre application instrumentée ne communique pas avec le Datadog Agent" level="h3" %}}

Lisez comment trouver et corriger ces problèmes dans [Erreurs de connexion][4].

{{% /collapse-content %}}

## Consommation des ressources {#resource-usage}

Cette section contient des informations sur le dépannage des problèmes de performance liés à l'utilisation des ressources.

{{% collapse-content title="Erreurs de mémoire insuffisante" level="h3" %}}

Lisez comment détecter l'utilisation du processeur par la collecte de traces et comment calculer des limites de ressources adéquates pour l'Agent dans [Consommation des ressources de l'Agent][10].

{{% /collapse-content %}}

{{% collapse-content title="Messages d'erreur de limite de débit ou de nombre maximal d'événements" level="h3" %}}

Dans les logs du Datadog Agent, si vous voyez des messages d'erreur concernant les limites de débit ou le nombre maximum d'événements par seconde, vous pouvez modifier ces limites en suivant [ces instructions][9]. Si vous avez des questions, avant de modifier les limites, consultez l'équipe de [support Datadog][1].

{{% /collapse-content %}}

## Security {#security}

Cette section couvre les approches pour répondre aux préoccupations de sécurité dans l'APM, notamment la protection des données sensibles et la gestion du trafic.

{{% collapse-content title="Modification, rejet ou obfuscation de spans" level="h3" %}}

Plusieurs options de configuration, disponibles dans le Datadog Agent ou, pour certains langages, dans le client de traçage, permettent de masquer les données sensibles ou de rejeter les traces correspondant à des vérifications d'état ou à d'autres types de trafic indésirable. Pour plus de détails sur les options disponibles, consultez [Security et personnalisation de l'Agent][11]. Bien que cela offre des exemples représentatifs, si vous avez besoin d'aide pour appliquer ces options à votre environnement, contactez le [support Datadog][1].

{{% /collapse-content %}}

## Débogage et journalisation {#debugging-and-logging}

Cette section explique comment utiliser les logs de débogage et de démarrage pour identifier et résoudre les problèmes liés à votre SDK Datadog.

{{% collapse-content title="Logs de débogage" level="h3" %}}

Pour capturer tous les détails sur le SDK Datadog, activez le mode débogage sur votre SDK en utilisant la variable d'environnement `DD_TRACE_DEBUG`.

Ces logs peuvent faire apparaître des erreurs d'instrumentation ou des erreurs spécifiques à l'intégration. Pour plus de détails sur l'activation et la capture de ces logs de débogage, consultez la [page de dépannage du mode débogage][5].

{{% /collapse-content %}}

{{% collapse-content title="Logs de démarrage" level="h3" %}}

Au démarrage, les SDK Datadog émettent des logs présentant les configurations appliquées dans un objet JSON ainsi que les erreurs rencontrées et, dans les langages où cela est possible, indiquent si l'Agent est accessible. Dans certains langages, les logs de démarrage doivent être activés à l'aide de la variable d'environnement `DD_TRACE_STARTUP_LOGS=true`. Pour plus d'informations, consultez les [logs de démarrage][3].

{{% /collapse-content %}}

{{% collapse-content title="Configurations du SDK" level="h3" %}}

Les valeurs de configuration sont automatiquement signalées par les SDK et peuvent être consultées dans l'interface utilisateur. Vous pouvez utiliser ces valeurs pour résoudre les problèmes d'instrumentation causés par une mauvaise configuration. Pour plus de détails, consultez la [page des configurations du SDK][33].

{{% /collapse-content %}}

## Assistance supplémentaire {#additional-support}

Si vous avez toujours besoin d'une assistance supplémentaire, ouvrez un ticket auprès du support Datadog.

{{% collapse-content title="Ouvrir un ticket auprès du support Datadog" level="h3" %}}

Lorsque vous ouvrez un [ticket de support][1], l'équipe de support Datadog peut vous demander les types d'informations suivants :

1. **Liens vers une trace ou captures d'écran du problème** : ces éléments aident à reproduire le problème pour faciliter sa résolution.

2. **Logs de démarrage du SDK** : les logs de démarrage aident à identifier une mauvaise configuration du traceur ou des problèmes de communication entre le SDK et le Datadog Agent. En comparant la configuration du SDK avec les paramètres de l'application ou du conteneur, les équipes de support peuvent identifier les paramètres mal appliqués.

3. **Logs de débogage du SDK** : les logs de débogage du SDK fournissent des informations plus détaillées que les logs de démarrage et révèlent :
   - Une instrumentation d'intégration appropriée pendant le flux de trafic de l'application
   - Le contenu des spans créés par le SDK
   - Les erreurs de connexion lors de l'envoi de spans à l'Agent

4. **Flare du Datadog Agent** : les [Datadog Agent flares][12] vous permettent de voir ce qui se passe au sein du Datadog Agent, par exemple si des traces sont rejetées ou mal formées. Cela n'aide pas si les traces n'atteignent pas le Datadog Agent, mais cela aide à identifier la source d'un problème ou toute divergence de métriques.

5. **Une description de votre environnement** : comprendre la configuration de déploiement de votre application aide l'équipe de support à identifier les éventuels problèmes de communication entre le traceur et le Datadog Agent ainsi que les erreurs de configuration. Pour les problèmes complexes, le support peut demander des manifestes Kubernetes, des définitions de tâches ECS ou des fichiers de configuration de déploiement similaires.

6. **Code de traçage personnalisé** : l'instrumentation personnalisée, la configuration et l'ajout de tags de span peuvent avoir un impact significatif sur les visualisations de traces dans Datadog.

7. **Informations sur les versions** : connaître les versions du langage, du framework, du Datadog Agent et du SDK Datadog que vous utilisez permet à l'équipe de support de vérifier les [exigences de compatibilité][15], de rechercher des problèmes connus ou de recommander une mise à niveau. Par exemple :
    
{{% /collapse-content %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/help/
[2]: /fr/tracing/metrics/metrics_namespace/
[3]: /fr/tracing/troubleshooting/tracer_startup_logs/
[4]: /fr/tracing/troubleshooting/connection_errors/
[5]: /fr/tracing/troubleshooting/tracer_debug_logs/
[6]: /fr/tracing/glossary/#services
[7]: /fr/tracing/glossary/#resources
[8]: /fr/glossary/#span-tag
[9]: /fr/tracing/troubleshooting/agent_rate_limits
[10]: /fr/tracing/troubleshooting/agent_apm_resource_usage/
[11]: /fr/tracing/custom_instrumentation/agent_customization
[12]: /fr/agent/troubleshooting/send_a_flare/?tab=agentv6v7
[13]: /fr/agent/troubleshooting/debug_mode/?tab=agentv6v7
[14]: /fr/tracing/custom_instrumentation/
[15]: /fr/tracing/compatibility_requirements/
[16]: /fr/tracing/guide/setting_primary_tags_to_scope/?tab=helm#add-additional-primary-tags-in-datadog
[17]: /fr/tracing/guide/setting_primary_tags_to_scope/
[18]: /fr/tracing/trace_collection/custom_instrumentation/?tab=datadogapi
[19]: /fr/tracing/trace_pipeline/trace_retention/#create-your-own-retention-filter
[20]: https://app.datadoghq.com/apm/traces
[21]: /fr/tracing/trace_pipeline/trace_retention/#datadog-intelligent-retention-filter
[22]: /fr/tracing/trace_pipeline/trace_retention/#retention-filters
[23]: /fr/data_security/data_retention_periods/
[24]: /fr/tracing/metrics/metrics_namespace/
[25]: /fr/tracing/trace_pipeline/ingestion_mechanisms/?tab=java
[26]: /fr/tracing/trace_pipeline/generate_metrics/
[27]: /fr/tracing/trace_collection/library_config/
[28]: https://app.datadoghq.com/dash/integration/apm_estimated_usage
[29]: /fr/tracing/troubleshooting/#data-volume-guidelines
[30]: /fr/tracing/services/inferred_services
[31]: /fr/tracing/trace_pipeline/metrics/#apm-traces-estimated-usage-dashboard
[32]: https://app.datadoghq.com/services
[33]: /fr/tracing/troubleshooting/sdk_configurations/