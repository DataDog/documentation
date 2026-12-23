---
description: Résolvez les problèmes d'instrumentation OpenTelemetry avec les SDK DDOT
  et les SDK OpenTelemetry en amont, injectés par l'OpenTelemetry Operator ou gérés
  manuellement.
further_reading:
- link: /opentelemetry/troubleshooting/
  tag: Documentation
  text: 'Dépannage d''OpenTelemetry : OpenTelemetry Collector, noms de host et tags'
- link: /tracing/troubleshooting/tracer_startup_logs/
  tag: Documentation
  text: Logs de démarrage
- link: https://opentelemetry.io/docs/platforms/kubernetes/operator/troubleshooting/automatic/
  tag: Site externe
  text: Résoudre les problèmes d'instrumentation automatique de l'OpenTelemetry Operator
title: Résoudre les problèmes d'instrumentation d'application
---
## Présentation {#overview}

Utilisez cette page pour corriger les problèmes d'instrumentation d'application avec l'une ou l'autre méthode de configuration : [injection automatique avec l'OpenTelemetry Operator][1] ou [SDK OpenTelemetry gérés manuellement][2]. Pour les problèmes liés à l'OpenTelemetry Collector, au nom de host et aux tags, consultez [Dépannage d'OpenTelemetry][3].

Commencez par vérifier la configuration effective du SDK OpenTelemetry : son endpoint OTLP, son protocole et les signaux activés. Avec les SDK DDOT, vérifiez les [logs de démarrage][4]. Un log de configuration ne confirme pas que la télémétrie est transmise.

## L'OpenTelemetry Operator n'injecte pas le SDK OpenTelemetry {#the-opentelemetry-operator-doesnt-inject-the-opentelemetry-sdk}

**Symptôme** : Les pods démarrent sans le SDK OpenTelemetry. Ils n'ont aucun `opentelemetry-auto-instrumentation-*` conteneur d'initialisation et aucune `OTEL_*` variable d'environnement.

**Résolution** :

- **Emplacement de l'annotation** : Placez l'annotation `instrumentation.opentelemetry.io/inject-<language>` sur le **modèle de pod** (`spec.template.metadata.annotations`), et non dans les métadonnées du Deployment lui-même.
- **Redémarrage du pod** : Redémarrez les pods après avoir ajouté l'annotation ou modifié la ressource `Instrumentation`, par exemple avec `kubectl rollout restart deployment/my-app -n my-namespace`. L'OpenTelemetry Operator injecte les pods uniquement lors de leur création.
- **`Instrumentation` ressource** : Créez la ressource `Instrumentation` dans l'espace de noms de la charge de travail, ou nommez-la dans l'annotation comme `<namespace>/<instrumentation-name>`. Lorsqu'un espace de noms contient plusieurs ressources `Instrumentation`, l'annotation doit en nommer une.
- **État de l'OpenTelemetry Operator** : Vérifiez que l'OpenTelemetry Operator et son webhook d'admission sont en cours d'exécution. Consultez les logs de l'OpenTelemetry Operator pour détecter les erreurs d'injection. Le webhook a besoin d'un certificat, généralement fourni par cert-manager.

## Les spans sont dupliqués {#spans-are-duplicated}

**Symptôme** : Chaque requête produit deux traces ou deux spans pour la même opération, ou deux services avec le même nom.

**Cause** : Deux SDK ou instrumentations OpenTelemetry s'exécutent pour le même code.

**Résolution** : Exécutez un seul SDK OpenTelemetry par processus d'application :

- **Datadog Admission Controller et OpenTelemetry Operator** : Les deux injectent un SDK dans le même pod. Ajoutez l'étiquette `admission.datadoghq.com/enabled: "false"` au modèle de pod afin que le Datadog Admission Controller (Datadog Operator, Single Step Instrumentation) n'injecte pas de SDK Datadog. Il doit s'agir d'une étiquette, et non d'une annotation.
- **SDK OpenTelemetry injectés et intégrés** : L'application inclut déjà un SDK OpenTelemetry, par exemple le starter Spring Boot OpenTelemetry, et l'OpenTelemetry Operator en injecte un autre. Pour ces charges de travail, utilisez `instrumentation.opentelemetry.io/inject-sdk` au lieu de `inject-<language>`, ou supprimez le SDK intégré.
- **Bibliothèques d'instrumentation** : L'application enregistre une bibliothèque d'instrumentation OpenTelemetry en amont pour une bibliothèque que le SDK DDOT instrumente également. Consultez [Utilisation des bibliothèques d'instrumentation OpenTelemetry en amont][5].

## Aucune télémétrie n'atteint l'OpenTelemetry Collector {#no-telemetry-reaches-the-opentelemetry-collector}

**Symptôme** : Les logs de démarrage montrent le SDK OpenTelemetry, mais aucune trace, métrique ni aucun log n'atteint l'OpenTelemetry Collector ou Datadog.

**Résolution** :

- **Endpoint et protocole** : Faites correspondre `OTEL_EXPORTER_OTLP_PROTOCOL` avec le port. Le port `4318` utilise OTLP sur HTTP et le port `4317` utilise OTLP sur gRPC. Le SDK OpenTelemetry en amont pour Python utilise `grpc` par défaut. Le SDK DDOT pour Node.js prend uniquement en charge `http/json`. Consultez les protocoles pris en charge sur chaque [page de langage][2].
- **Variables du SDK DDOT** : Définissez `OTEL_TRACES_EXPORTER=otlp` et les autres variables qui activent les SDK DDOT. Sans elles, un SDK DDOT envoie ses traces au Datadog Agent au lieu de l'OpenTelemetry Collector.
- **Accessibilité** : Sur Kubernetes, pointez le SDK OpenTelemetry vers le Service de l'`daemon` OpenTelemetry Collector, qui s'exécute sur chaque nœud. Vérifiez qu'aucune politique réseau ne bloque le trafic.

## Services ou métriques de trace manquantes dans l'APM {#services-or-trace-metrics-are-missing-in-apm}

**Symptôme** : Les traces arrivent dans Datadog, mais le service n'apparaît pas dans Catalog, ou son taux de requêtes, ses erreurs et sa latence sont manquants.

**Résolution** :

- **Métriques de trace avec les SDK DDOT** : Définissez `OTEL_TRACES_SPAN_METRICS_ENABLED=false` afin que l'OpenTelemetry Collector calcule les métriques de trace de chaque service, une seule fois.
- **Pipeline de l'OpenTelemetry Collector** : Vérifiez que le pipeline dispose du connecteur Datadog avec l'exportateur Datadog, ou du connecteur de métriques de span avec l'exportateur OTLP HTTP. Consultez [Services ou métriques de trace manquantes dans l'APM][6] dans la section consacrée au dépannage d'OpenTelemetry.

## Le nom, la version ou l'environnement du service est incorrect {#the-service-name-version-or-environment-is-wrong}

**Symptôme** : Le service apparaît sous le nom `unknown_service`, sous un nom incorrect, ou sans sa version ou son environnement.

**Résolution** :

- **`service.name`** : Définissez-le avec la variable d'environnement `OTEL_SERVICE_NAME`, ou sur Kubernetes avec l'annotation de pod `resource.opentelemetry.io/service.name`.
- **`service.version`** : Sur Kubernetes, laissez sa valeur provenir du tag de l'image du conteneur, conformément aux [conventions d'attributs de ressources Kubernetes][7] d'OpenTelemetry. Sinon, définissez-le dans `OTEL_RESOURCE_ATTRIBUTES`.
- **`deployment.environment.name`** : Définissez-le dans `OTEL_RESOURCE_ATTRIBUTES`, ou dans le `resource.resourceAttributes` de la ressource `Instrumentation`.

## Les traces utilisent la sémantique Datadog {#traces-use-datadog-semantics}

**Symptôme** : Les spans d'un SDK DDOT portent des attributs Datadog, tels que `http.status_code`, au lieu de ceux d'OpenTelemetry, tels que `http.response.status_code`.

**Résolution** : Définissez `DD_TRACE_OTEL_SEMANTICS_ENABLED=true` avec les autres variables qui activent les SDK DDOT. Utilisez au moins la version minimale indiquée sur votre [page de langage][2].

## Les logs sont dupliqués, non corrélés aux traces ou non analysés {#logs-are-duplicated-not-correlated-with-traces-or-not-parsed}

**Symptôme** : La même ligne de log apparaît deux fois dans Datadog, les logs n'ont pas d'ID de trace, ou leurs attributs ne sont pas analysés.

**Résolution** :

- **Logs dupliqués** : Avec `DD_LOGS_OTEL_ENABLED=true`, les SDK DDOT pour .NET et Python exportent également les logs `ILogger` et `logging` via OTLP. Cela duplique les logs collectés à partir de la sortie standard. Définissez `DD_LOGS_OTEL_ENABLED=false` pour ces langages.
- **Aucun ID de trace avec les SDK DDOT** : Définissez `DD_LOGS_INJECTION=true`. Dans Node.js, définissez également `DD_LOGS_OTEL_ENABLED=false`, car `DD_LOGS_OTEL_ENABLED=true` désactive l'injection de logs. Produisez des logs au format JSON afin que Datadog lise les ID de trace et de span sans règles de parsing.
- **Non analysé** : Définissez l'attribut de ressource `datadog.log.source`, par exemple `java`, pour activer le [pipeline d'intégration de logs][8] Datadog. Sur Kubernetes, utilisez l'annotation de pod `resource.opentelemetry.io/datadog.log.source`.

## Les fonctionnalités spécifiques à Datadog ne fonctionnent pas {#datadog-specific-capabilities-dont-work}

**Symptôme** : Continuous Profiler, Live Debugger, Dynamic Instrumentation ou Data Streams Monitoring ne fournissent aucune donnée, alors que les traces, les métriques et les logs fonctionnent.

**Résolution** :

- **SDK OpenTelemetry** : Ces fonctionnalités nécessitent un SDK DDOT, et non un SDK OpenTelemetry en amont.
- **Datadog Agent** : Configurez `DD_AGENT_HOST` pour utiliser un Datadog Agent accessible à l'application sur le port `8126`. Le Datadog Agent sert de proxy pour Remote Configuration et transporte les données de ces fonctionnalités.
- **Variables de fonctionnalité** : Activez chaque fonctionnalité avec sa variable, par exemple `DD_PROFILING_ENABLED=true`. Pour les prérequis de chaque fonctionnalité, consultez [Compatibilité des fonctionnalités][9].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/opentelemetry/instrument/automatic_injection/
[2]: /fr/opentelemetry/instrument/manually_managed_sdks/
[3]: /fr/opentelemetry/troubleshooting/
[4]: /fr/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[5]: /fr/opentelemetry/instrument/instrumentation_libraries/
[6]: /fr/opentelemetry/troubleshooting/#services-or-trace-metrics-are-missing-in-apm
[7]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[8]: /fr/opentelemetry/config/log_collection/#activate-log-integration-pipelines
[9]: /fr/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups