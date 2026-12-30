---
description: Déplacez l'instrumentation existante vers les SDK DDOT ou les SDK OpenTelemetry
  amont, une charge de travail à la fois. Commencez par les SDK Datadog, les SDK OpenTelemetry
  amont ou une configuration existante d'OpenTelemetry Operator ou d'OpenTelemetry
  Collector.
further_reading:
- link: /opentelemetry/instrument/troubleshooting/
  tag: Documentation
  text: Dépanner l'instrumentation des applications
title: Migrer l'instrumentation existante
---
## Présentation {#overview}

Utilisez cette page pour déplacer l'instrumentation existante vers OpenTelemetry. Elle couvre les points de départ suivants :

- [SDK Datadog](#from-datadog-sdks), gérés manuellement ou injectés avec Single Step Instrumentation
- [SDK OpenTelemetry amont](#from-upstream-opentelemetry-sdks)
- Une [configuration existante d'OpenTelemetry Operator ou d'OpenTelemetry Collector](#from-an-existing-opentelemetry-operator-or-opentelemetry-collector-setup)
- [SDK DDOT, retour aux SDK OpenTelemetry amont](#from-ddot-sdks-to-upstream-opentelemetry-sdks)

Pour une nouvelle configuration, consultez [Instrumenter vos applications][1].

<div class="alert alert-info"><strong>Datadog recommande vivement d'effectuer la migration avec votre agent de codage</strong> et le <a href="#migrate-with-your-coding-agent-recommended"><code>dd-apm</code> skill</a>. Une migration concerne les SDK, les OpenTelemetry Collectors, l'OpenTelemetry Operator, le Datadog Agent, ainsi que les moniteurs et les dashboards ; les modifications appropriées dépendent de votre environnement. Les étapes décrites sur cette page résument les principaux changements. Le skill couvre les options pour chaque configuration.</div>

## Principes de migration {#migration-principles}

- **Inventoriez d'abord votre configuration** : les modifications appropriées dépendent de votre environnement :
  - Comment les SDK sont intégrés aux applications : Single Step Instrumentation, l'OpenTelemetry Operator, l'image de conteneur ou la commande de démarrage
  - Si des OpenTelemetry Collectors, l'OpenTelemetry Operator ou un Datadog Agent sont déjà installés, comment ils ont été installés et qui les gère
  - La configuration à conserver, telle que les pipelines et les exportateurs, l'échantillonnage, les noms de service, la collecte de logs et les fonctionnalités spécifiques à Datadog utilisées

  Le skill `dd-apm` effectue cet inventaire pour vous.
- **Migrez progressivement** : déplacez une charge de travail à la fois, ou quelques-unes à la fois, en commençant dans un environnement hors production. Les services migrés et non migrés restent connectés dans les mêmes traces via W3C Trace Context (voir [Instrumentation mixte OpenTelemetry et native Datadog][13]). Pour annuler la migration d'une charge de travail, supprimez sa configuration OpenTelemetry.
- **Exécutez un SDK par charge de travail** : une charge de travail exécute soit un SDK DDOT, soit un SDK Datadog. Un SDK DDOT utilise la sémantique OpenTelemetry sur OTLP. Un SDK Datadog utilise la sémantique Datadog sur les protocoles Datadog. N'instrumentez jamais une charge de travail deux fois, par exemple avec le Datadog Admission Controller et l'OpenTelemetry Operator.
- **Conservez l'identité du service** : conservez le nom du service, l'environnement et la version dont dispose déjà la charge de travail dans Datadog. Son service APM, ses moniteurs et son historique sont ainsi préservés.
- **Vérifiez les changements avant de basculer** : listez les moniteurs, les SLO et les dashboards de la charge de travail. Mettez à jour ceux qui sont affectés par la migration (voir [Ce qui change](#what-changes)).

## Migrer avec votre agent de codage (recommandé) {#migrate-with-your-coding-agent-recommended}

<span id="migrate-to-ddot-with-your-coding-agent-recommended"></span>
<span id="migrate-to-ddot-with-a-coding-agent-recommended"></span>

Le skill `dd-apm` fonctionne avec des agents de codage tels que Claude Code, Codex ou Cursor. Elle inspecte vos dépôts et, si elle y a accès, vos clusters. Ensuite, elle adapte la configuration du SDK OpenTelemetry, les OpenTelemetry Collectors, la ressource `Instrumentation` de l'OpenTelemetry Operator et le Datadog Agent à ce qu'elle trouve. Sur Kubernetes, elle vérifie également la configuration et résout les problèmes en cas d'échec.

<div class="alert alert-info">Le <code>dd-apm</code> Le skill configure uniquement les composants DDOT, tels que les SDK DDOT et le collecteur DDOT. Pour rester sur les composants OpenTelemetry en amont, ou pour revenir de DDOT vers ceux-ci, suivez les étapes des sections ci-dessous.</div>

{{< skill-callout
    title="Configurer OpenTelemetry avec un agent de codage"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

Pointez `kubectl` vers le cluster cible. Commencez par un cluster hors production. Ensuite, démarrez votre agent de codage depuis la racine du dépôt qui contient les applications et leur configuration de déploiement, et donnez-lui cette invite :

{{< skill-callout
    title="Fournir une invite à votre agent de codage"
    text="Copy this prompt into your AI coding agent after you install the `dd-apm` skill."
    action_name="copy_dd_apm_otel_setup_prompt"
    lang="text" >}}
Configurez Datadog APM avec OpenTelemetry sur mon cluster Kubernetes pour les applications de ce dépôt
{{< /skill-callout >}}

La même invite fonctionne pour une nouvelle configuration et pour une migration. Le skill inspecte d'abord le dépôt et le cluster, puis vous demande d'approuver chaque modification. L'agent de codage signale les conflits et les vérifications qu'il n'a pas pu exécuter. Examinez ses modifications avant de les déployer.

## À partir des SDK Datadog {#from-datadog-sdks}

Un SDK DDOT utilise le même binaire que le SDK Datadog, avec une configuration différente. Pour déplacer une charge de travail, modifiez sa configuration :

1. **Conservez le SDK Datadog installé** : ajoutez la [configuration du SDK DDOT][3] indiquée sur la page consacrée à son langage. Cela inclut la configuration principale, les variables qui activent les SDK DDOT et le Datadog Agent recommandé pour les fonctionnalités spécifiques à Datadog.
2. **Conservez l'identité du service** : conservez les `service`, `env` et `version` que la charge de travail possède déjà dans Datadog. Ceux-ci proviennent des `DD_SERVICE`, `DD_ENV` et `DD_VERSION`, ou des labels `tags.datadoghq.com/*`. Sinon, la charge de travail migrée peut apparaître comme un nouveau service dans Datadog APM.
   - **Sur Kubernetes** : Datadog recommande les [conventions d'attributs de ressources Kubernetes][14] OpenTelemetry. Définissez les attributs de ressource du service avec les annotations de pod `resource.opentelemetry.io/*`, telles que `resource.opentelemetry.io/service.name` et `resource.opentelemetry.io/deployment.environment.name`. L'OpenTelemetry Operator les lit lorsqu'il injecte le SDK OpenTelemetry. Le processeur `k8s_attributes` de l'OpenTelemetry Collector les lit également.

     Pour `service.version`, utilisez le tag d'image de conteneur, avec un nouveau tag pour chaque version. L'OpenTelemetry Operator et le processeur `k8s_attributes` dérivent `service.version` du tag, vous n'avez donc aucune annotation à mettre à jour à chaque version.

     Vous avez peut-être défini la version manuellement sur une valeur différente du tag d'image, par exemple avec `DD_VERSION` ou le label `tags.datadoghq.com/version`. Dans ce cas, Datadog recommande de conserver cette version. Définissez-la sur la même valeur à trois endroits :
     - Le label de pod `tags.datadoghq.com/version`
     - L'annotation de pod `resource.opentelemetry.io/service.version`
     - L'entrée `service.version` de `OTEL_RESOURCE_ATTRIBUTES`

     Consultez [Annoter vos charges de travail][15].
   - **Ailleurs** : définissez `OTEL_SERVICE_NAME`. Définissez `deployment.environment.name` et `service.version` dans `OTEL_RESOURCE_ATTRIBUTES`.
3. **Si Single Step Instrumentation injecte le SDK Datadog** : déplacez la charge de travail vers l'[OpenTelemetry Operator][4], qui injecte le SDK DDOT. Cela s'applique aux charges de travail Java, .NET, Node.js et Python. Les charges de travail Ruby et PHP ne disposent pas de SDK DDOT, conservez-les donc sur Single Step Instrumentation. Dans le modèle de pod :
   - Ajoutez l'annotation d'injection et le label `admission.datadoghq.com/enabled: "false"`. Le label empêche le Datadog Admission Controller d'injecter le SDK Datadog.
   - Gardez les étiquettes `tags.datadoghq.com/*`, avec les mêmes valeurs que les annotations `resource.opentelemetry.io/*`. Le Datadog Agent utilise ces étiquettes pour taguer la télémétrie qu'il collecte sur les conteneurs.

   ```yaml
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: my-service
     labels:
       # Datadog Unified Service Tagging: keep the current values
       tags.datadoghq.com/service: my-service
       tags.datadoghq.com/env: prod
       # Only if the version was set manually to a value that differs from the image tag
       tags.datadoghq.com/version: "1.2.3"
   spec:
     template:
       metadata:
         annotations:
           # <language>: java, dotnet, nodejs, or python
           instrumentation.opentelemetry.io/inject-<language>: <namespace>/<instrumentation-name>
           # OpenTelemetry service identity: the same values as the Datadog labels
           resource.opentelemetry.io/service.name: my-service
           resource.opentelemetry.io/deployment.environment.name: prod
           # Only if the version was set manually; otherwise service.version comes from the image tag
           resource.opentelemetry.io/service.version: "1.2.3"
         labels:
           tags.datadoghq.com/service: my-service
           tags.datadoghq.com/env: prod
           tags.datadoghq.com/version: "1.2.3" # only if the version was set manually
           # Stop the injection of the Datadog SDK by the Datadog Admission Controller
           admission.datadoghq.com/enabled: "false" # label values are strings: keep the quotes
       spec:
         containers:
           - name: my-service
             image: registry.example.com/my-service:1.2.3
             env:
               # The OpenTelemetry service identity, read from the pod annotations, so that each value is set once
               - name: OTEL_SERVICE_NAME
                 valueFrom:
                   fieldRef:
                     fieldPath: metadata.annotations['resource.opentelemetry.io/service.name']
               - name: OTEL_RESOURCE_ATTRIBUTES_DEPLOYMENT_ENVIRONMENT_NAME
                 valueFrom:
                   fieldRef:
                     fieldPath: metadata.annotations['resource.opentelemetry.io/deployment.environment.name']
               # Only if the version was set manually; otherwise remove it and its OTEL_RESOURCE_ATTRIBUTES entry
               - name: OTEL_RESOURCE_ATTRIBUTES_SERVICE_VERSION
                 valueFrom:
                   fieldRef:
                     fieldPath: metadata.annotations['resource.opentelemetry.io/service.version']
               - name: OTEL_RESOURCE_ATTRIBUTES
                 value: deployment.environment.name=$(OTEL_RESOURCE_ATTRIBUTES_DEPLOYMENT_ENVIRONMENT_NAME),service.version=$(OTEL_RESOURCE_ATTRIBUTES_SERVICE_VERSION)
   ```

   L'opérateur OpenTelemetry définit également l'identité du service à partir des annotations `resource.opentelemetry.io/*` lorsqu'il injecte le SDK OpenTelemetry. Définir `OTEL_SERVICE_NAME` et `OTEL_RESOURCE_ATTRIBUTES` dans le conteneur rend l'identité explicite. Cela conserve également l'identité lorsque vous configurez la charge de travail sans l'opérateur OpenTelemetry.
4. **Dirigez la charge de travail vers un collecteur OpenTelemetry** : Datadog recommande le [DDOT Collector][5], actuellement en Preview, sous forme de DaemonSet.
5. **Supprimez la collecte en double après vérification** : désactivez les fonctionnalités de collecte du Datadog Agent, telles que la collecte de logs, uniquement après avoir confirmé que les collecteurs OpenTelemetry collectent la même télémétrie. Gardez l'écouteur APM du Datadog Agent activé sur le port `8126` pour des fonctionnalités telles que Live Debugger et Continuous Profiler. Vous pouvez désactiver Single Step Instrumentation lorsqu'aucun service ne dépend de cette fonctionnalité pour installer son SDK.

L'instrumentation personnalisée avec l'API OpenTelemetry continue de fonctionner. Les spans que vous créez avec la Datadog API, comme `@Trace` en Java, passent toujours par le SDK DDOT.

## À partir des SDK OpenTelemetry en amont {#from-upstream-opentelemetry-sdks}

<div class="alert alert-info">Les SDK OpenTelemetry amont fonctionnent avec Datadog. Vous n'avez pas besoin de migrer vers les SDK DDOT pour envoyer leurs traces, métriques et logs à Datadog. Datadog recommande les SDK DDOT pour leurs capacités spécifiques à Datadog, telles que Live Debugger, Dynamic Instrumentation et Continuous Profiler. Voir <a href="/opentelemetry/instrument/ddot_sdks/">SDK DDOT</a> et <a href="/opentelemetry/compatibility/">Compatibilité des fonctionnalités</a>.</div>

Les SDK DDOT utilisent la même API OpenTelemetry et la même configuration standard que les SDK OpenTelemetry amont. Pour déplacer une charge de travail :

1. **Remplacez le SDK OpenTelemetry amont par le SDK DDOT** : modifiez l'image d'auto-instrumentation de la ressource `Instrumentation`, le package SDK ou, pour Go, l'outil de build. Consultez [Injection automatique avec l'OpenTelemetry Operator][4] et les [pages par langage][3].
2. **Conservez votre instrumentation de l'API OpenTelemetry et les variables d'environnement OpenTelemetry standard** : ajoutez les variables qui activent les SDK DDOT.
3. **Examinez le code qui configure le SDK OpenTelemetry amont** : cela inclut les fournisseurs de traceurs, de compteurs et de journalisateurs, ainsi que les processeurs et les exportateurs créés par l'application. Le SDK DDOT les configure lui-même.
4. **Vérifiez les bibliothèques d'instrumentation OpenTelemetry amont que l'application enregistre** : lorsque le SDK DDOT instrumente également la même bibliothèque, n'en conservez qu'une seule. Consultez [Bibliothèques d'instrumentation OpenTelemetry][7].

## À partir d'une configuration existante d'OpenTelemetry Operator ou d'OpenTelemetry Collector {#from-an-existing-opentelemetry-operator-or-opentelemetry-collector-setup}

<span id="existing-opentelemetry-operator-and-opentelemetry-collector-setups"></span>

- **OpenTelemetry Operator** : remplacez les images de la ressource `Instrumentation` par les images du SDK DDOT. Ajoutez les variables qui activent les SDK DDOT. Consultez [Injection automatique avec l'OpenTelemetry Operator][4].
- **OpenTelemetry Collector** : conservez les pipelines et les exportateurs existants, et ajoutez l'exportation vers Datadog. Associez chaque connecteur à son exportateur : le connecteur Datadog avec l'exportateur Datadog, ou le connecteur de métriques de span avec l'exportateur OTLP HTTP. Ne mélangez pas les paires. Avec l'exportateur Datadog, les métriques du connecteur de métriques de span sont facturées en tant que métriques personnalisées. Avec l'exportateur OTLP HTTP, le connecteur Datadog ne produit aucune métrique de trace.

## Des SDK DDOT vers les SDK OpenTelemetry amont {#from-ddot-sdks-to-upstream-opentelemetry-sdks}

1. Remplacez l'image ou le package du SDK DDOT par le SDK OpenTelemetry amont. Pour Go, modifiez l'outil de build.
2. Supprimez les variables du SDK DDOT.

L'instrumentation de l'API OpenTelemetry et la configuration standard restent les mêmes. Les fonctionnalités spécifiques à Datadog, telles que Live Debugger et Dynamic Instrumentation, ne sont plus disponibles. Le code qui utilise des API spécifiques à Datadog peut nécessiter des modifications.

## Quels changements {#what-changes}

| | Des SDK Datadog aux SDK DDOT | Des SDK OpenTelemetry en amont aux SDK DDOT |
|---|---|---|
| **Noms d'opération et métriques de trace de Datadog APM** (`trace.<operation>.hits`) | Java les conserve, par exemple `servlet.request`. En Python, Node.js, .NET et Go, certains spans prennent des noms d'opération différents. Par exemple, `http.server.request` remplace `flask.request` ou `aspnet_core.request`. | Certains noms changent. Les SDK DDOT peuvent utiliser des noms spécifiques à l'intégration, tels que `servlet.request` en Java. Avec les SDK OpenTelemetry en amont, ces spans obtiennent des noms tels que `http.server.request`. |
| **Noms de ressources et tags HTTP de Datadog APM** | Suivent les conventions sémantiques OpenTelemetry. Les spans de client HTTP, et les spans de serveur HTTP sans route de framework, utilisent la méthode comme nom de ressource, par exemple `GET`. | Inchangés |
| **Métriques d'exécution** | Remplacées par les métriques d'exécution OpenTelemetry, telles que `jvm.memory.used` | Inchangées |
| **Logs** | Conservez `DD_LOGS_INJECTION=true` pour la corrélation entre traces et logs. La valeur de `DD_LOGS_OTEL_ENABLED` dépend du langage. Consultez chaque [page consacrée à un langage][3]. | Les logs qui ont atteint Datadog uniquement via OTLP par le biais de l'instrumentation d'une bibliothèque de journalisation en amont, telle que Log4j 2 en Java, ne sont plus exportés. Collectez ces logs à partir de la sortie standard. |

Avant de basculer une charge de travail, mettez à jour les monitors, les SLO et les dashboards qui effectuent l'une des opérations suivantes :

- Interrogent ses métriques de trace
- Filtrent sur `operation_name` ou `resource_name`
- Utilisent ses métriques d'exécution

Pour les spans de client HTTP, `DD_TRACE_HTTP_CLIENT_PATH_RESOURCE_NAME_MAPPING` associe les chemins des requêtes aux noms de ressources. Par exemple, `/users/*:/users/?` donne `GET /users/?`.

## Vérifier {#verify}

Pour chaque charge de travail migrée :

1. Vérifiez les [logs de démarrage][10] du SDK DDOT pour obtenir la configuration OpenTelemetry effective.
2. Comparez les traces, les métriques de trace et les logs du service avant et après le basculement, dans [Trace Explorer][11] et sur la page du service.
3. Vérifiez que ses traces restent connectées aux services que vous n'avez pas migrés.

En cas de problème, consultez [Dépannage de l'instrumentation d'application][12].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/opentelemetry/instrument/
[3]: /fr/opentelemetry/instrument/manually_managed_sdks/
[4]: /fr/opentelemetry/instrument/automatic_injection/
[5]: /fr/opentelemetry/setup/ddot_collector/
[7]: /fr/opentelemetry/instrument/instrumentation_libraries/
[10]: /fr/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[11]: /fr/tracing/trace_explorer/
[12]: /fr/opentelemetry/instrument/troubleshooting/
[13]: /fr/opentelemetry/instrument/mixed_instrumentation/
[14]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[15]: /fr/opentelemetry/instrument/automatic_injection/#annotate-your-workloads