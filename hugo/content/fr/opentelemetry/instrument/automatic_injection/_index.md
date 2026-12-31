---
description: Utilisez l'opérateur OpenTelemetry et une ressource Instrumentation pour
  injecter des SDK DDOT ou des SDK OpenTelemetry en amont dans des charges de travail
  Kubernetes annotées, sans modifier vos applications ni vos images.
further_reading:
- link: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
  tag: Site externe
  text: Instrumentation automatique par l'opérateur OpenTelemetry
- link: /opentelemetry/instrument/manually_managed_sdks/
  tag: Documentation
  text: SDK gérés manuellement
- link: /opentelemetry/instrument/configuration/
  tag: Documentation
  text: Prise en charge des variables d'environnement OpenTelemetry
title: Injection automatique avec l'opérateur OpenTelemetry
---
## Présentation {#overview}

Sur Kubernetes, l'[opérateur OpenTelemetry][1] instrumente vos applications sans modification de leur code ou de leurs images. Vous annotez vos charges de travail et l'opérateur OpenTelemetry injecte le SDK OpenTelemetry au démarrage de leurs pods. Vous gérez la configuration à un seul endroit : une ressource personnalisée `Instrumentation`, un type de ressource Kubernetes défini par l'opérateur OpenTelemetry.

La ressource `Instrumentation` définit également quel SDK OpenTelemetry l'opérateur OpenTelemetry injecte : un SDK DDOT ou un SDK OpenTelemetry en amont. Tous deux suivent les conventions sémantiques OpenTelemetry, envoient leur télémétrie via OTLP et utilisent la configuration OpenTelemetry standard :

- **SDK DDOT** (Preview, recommandé) : définissez les images des SDK DDOT et les variables d'environnement qui activent les SDK DDOT. Les SDK DDOT ajoutent des fonctionnalités spécifiques à Datadog telles que Live Debugger, Dynamic Instrumentation, Database Monitoring au niveau des requêtes SQL, Data Streams Monitoring et Continuous Profiler.
- **SDK OpenTelemetry en amont** : conservez les images par défaut du projet OpenTelemetry.

Pour chaque charge de travail, l'opérateur OpenTelemetry injecte l'un des éléments suivants :

- **Le SDK OpenTelemetry et sa configuration** : utilisez l'annotation `instrumentation.opentelemetry.io/inject-<language>` pour les applications Java, .NET, Node.js et Python.
- **Uniquement la configuration du SDK OpenTelemetry** : utilisez l'annotation `instrumentation.opentelemetry.io/inject-sdk` pour les charges de travail qui incluent déjà leur SDK OpenTelemetry. Cela couvre les applications avec un [SDK OpenTelemetry géré manuellement][15], et les applications construites avec leur SDK OpenTelemetry au moment de la compilation, telles que les applications Go (voir la [page Go][2]). Ces charges de travail reçoivent uniquement la configuration commune de la ressource `Instrumentation`, telle que `spec.env` et `spec.exporter`.

{{< tabs >}}
{{% tab "DDOT" %}}

{{< img src="/opentelemetry/architecture/otel-architecture-ddot-and-datadog-agent.png" alt="L'opérateur OpenTelemetry injecte le SDK DDOT, la version Datadog des SDK OpenTelemetry, ou uniquement sa configuration, dans vos applications. Le SDK DDOT envoie des traces, des métriques et des logs via OTLP au collecteur DDOT, qui les transmet à Datadog, et éventuellement à d'autres backends OTLP. Un Datadog Agent pour les modules complémentaires, qui ne collecte aucune télémétrie OpenTelemetry principale, relaie la Remote Configuration pour les SDK DDOT et envoie les données des modules complémentaires à Datadog." style="width:100%;" >}}

L'opérateur OpenTelemetry configure uniquement les charges de travail. Les SDK DDOT envoient leurs traces, métriques et logs via OTLP au collecteur OpenTelemetry. Pour utiliser les modules complémentaires, Datadog recommande qu'ils se connectent également à un [Datadog Agent pour les modules complémentaires](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons), qui relaie la Remote Configuration et transporte les données des modules complémentaires.

{{% /tab %}}
{{% tab "OpenTelemetry en amont" %}}

{{< img src="/opentelemetry/architecture/otel-architecture-upstream.png" alt="L'opérateur OpenTelemetry injecte le SDK OpenTelemetry en amont, ou uniquement sa configuration, dans vos applications. Le SDK OpenTelemetry en amont envoie des traces, des métriques et des logs via OTLP au collecteur OpenTelemetry en amont, qui les transmet à Datadog, et éventuellement à d'autres backends OTLP." style="width:100%;" >}}

L'opérateur OpenTelemetry configure uniquement les charges de travail. Les SDK OpenTelemetry en amont envoient leurs traces, métriques et logs via OTLP au collecteur OpenTelemetry.

{{% /tab %}}
{{< /tabs >}}

## Prérequis {#prerequisites}

- Un cluster Kubernetes, et `kubectl` un accès à celui-ci avec les autorisations nécessaires pour installer des composants à l'échelle du cluster.
- [Helm][20].
- Une [clé d'API Datadog][21].
- Votre [site Datadog][23] : {{< region-param key="dd_site" code="true" >}}.

## Installer les composants {#install-the-components}

Installez l'opérateur OpenTelemetry et les collecteurs OpenTelemetry de l'une des trois manières suivantes. Avec les SDK DDOT, Datadog recommande également un Datadog Agent pour leurs modules complémentaires. Si certains de ces composants sont déjà installés dans votre cluster, Datadog recommande que l'agent de codage les adapte. Pour les adapter vous-même, consultez [Avec votre propre opérateur OpenTelemetry](#with-your-own-opentelemetry-operator).

### Avec un agent de codage (recommandé) {#with-a-coding-agent-recommended}

<span id="install-or-adapt-with-your-coding-agent-recommended"></span>
<span id="install-or-adapt-with-a-coding-agent"></span>
<span id="adapt-an-existing-setup"></span>
<span id="adapt-to-ddot-with-a-coding-agent"></span>

Utilisez un agent de codage, tel que Claude Code, Codex ou Cursor, avec la compétence `dd-apm`.

<div class="alert alert-info">Le <code>dd-apm</code> La compétence configure uniquement les composants DDOT, tels que les SDK DDOT et le collecteur DDOT. Pour une configuration en amont, utilisez le <a href="#install-with-the-opentelemetry-kube-stack-installer">programme d'installation OpenTelemetry Kube Stack</a> avec les composants en amont.</div>

{{< skill-callout
    title="Configurer OpenTelemetry avec un agent de codage"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

Pointez `kubectl` vers le cluster cible. Commencez par un cluster hors production. Ensuite, lancez votre agent de codage depuis la racine du dépôt contenant les applications et leur configuration de déploiement, puis donnez-lui cette invite :

{{< skill-callout
    title="Rédiger une invite pour votre agent de codage"
    text="Copy this prompt into your AI coding agent after you install the `dd-apm` skill."
    action_name="copy_dd_apm_otel_setup_prompt"
    lang="text" >}}
Configurez Datadog APM avec OpenTelemetry sur mon cluster Kubernetes pour les applications de ce dépôt
{{< /skill-callout >}}

La même invite fonctionne pour une nouvelle configuration et pour une migration. La compétence inspecte d'abord le dépôt et le cluster, puis vous demande d'approuver chaque modification.

Vos applications peuvent ne comporter aucune instrumentation, des SDK OpenTelemetry, des SDK Datadog, ou un mélange des deux. La compétence conserve l'instrumentation OpenTelemetry déjà en place. Consultez également [Migrer une instrumentation existante][19].

- **Sur un cluster sans configuration OpenTelemetry** : la compétence exécute le [programme d'installation OpenTelemetry Kube Stack](#install-with-the-opentelemetry-kube-stack-installer), qui installe les SDK OpenTelemetry via l'opérateur OpenTelemetry et les collecteurs OpenTelemetry.
- **Sur un cluster avec une configuration existante** : la compétence adapte les collecteurs OpenTelemetry, la ressource `Instrumentation` et la configuration des SDK OpenTelemetry.

Ensuite, la compétence vérifie la configuration et remédie aux éventuels échecs.

### Avec l'installateur OpenTelemetry Kube Stack {#with-the-opentelemetry-kube-stack-installer}

<span id="install-with-the-opentelemetry-kube-stack-installer"></span>
<span id="install-with-the-opentelemetry-kube-stack-installer-recommended"></span>

Pour installer les composants vous-même, utilisez l'installateur OpenTelemetry Kube Stack de Datadog, qui est basé sur le [chart Helm OpenTelemetry Kube Stack][16]. L'installateur prend en charge DDOT et les composants en amont. Une installation configure deux choses :

- **Instrumentation automatique de vos charges de travail** : l'installateur déploie l'opérateur OpenTelemetry avec une ressource `Instrumentation` et un collecteur OpenTelemetry `daemon`. Ce DaemonSet reçoit la télémétrie des pods et l'enrichit avec leurs métadonnées Kubernetes et celles du host.
- **Surveillance Kubernetes** : les collecteurs OpenTelemetry surveillent également votre cluster. Le `daemon` OpenTelemetry Collector collecte les métriques du host et du kubelet ainsi que les logs de conteneur de chaque nœud. Un `cluster` OpenTelemetry Collector collecte les métriques au niveau du cluster et les événements Kubernetes.

L'installateur installe également cert-manager si votre cluster ne l'a pas. Pour DDOT, il installe également par défaut un Datadog Agent pour les modules complémentaires du SDK DDOT. Datadog recommande ce Datadog Agent pour les modules complémentaires, mais il est facultatif. Sans lui (`DD_AGENT_ENABLED=false`), les SDK DDOT envoient toujours leurs traces, métriques et logs au collecteur OpenTelemetry. L'installation en amont n'installe pas de Datadog Agent.

Pour utiliser l'installateur :

1. Installez les composants de l'une des manières suivantes :
   - Suivez les étapes 1 et 2 du [guide de démarrage rapide Kubernetes][25].
   - [Installez OpenTelemetry sur Kubernetes][24] depuis l'interface utilisateur Datadog, ce qui génère les commandes pour votre cluster.
2. [Annotez vos charges de travail](#annotate-your-workloads).

Pour les options de l'installateur, les étapes de vérification et la désinstallation, consultez le [README de l'installateur][6].

### Avec votre propre OpenTelemetry Operator {#with-your-own-opentelemetry-operator}

<span id="set-up-the-opentelemetry-operator-yourself"></span>

<span id="create-the-instrumentation-resource"></span>

Pour utiliser un OpenTelemetry Operator et des OpenTelemetry Collectors déjà installés dans votre cluster, ou pour les installer sans l'installateur OpenTelemetry Kube Stack :

1. Suivez les étapes décrites dans [Utiliser votre propre OpenTelemetry Operator][22]. Cette page couvre le DaemonSet d'OpenTelemetry Collector, le Datadog Agent pour les modules complémentaires du SDK DDOT et la ressource `Instrumentation`.
2. [Annotez vos charges de travail](#annotate-your-workloads).

## Annotez vos charges de travail {#annotate-your-workloads}

Ajoutez ce qui suit au modèle de pod de chaque charge de travail. Ils sont identiques pour les deux types de SDK OpenTelemetry :

- L'annotation d'injection pour le langage de l'application.
- Annotations pour les attributs de ressource du service.
- Une étiquette qui exclut la charge de travail de l'injection du contrôleur d'admission Datadog.

```yaml
spec:
  template:
    metadata:
      annotations:
        # Inject the OpenTelemetry SDK: inject-java, inject-dotnet, inject-nodejs, or inject-python.
        # The value is the <namespace>/<name> of the Instrumentation resource: here, the installer's one
        instrumentation.opentelemetry.io/inject-java: opentelemetry-operator-system/opentelemetry-kube-stack
        # Service name and log source, as OpenTelemetry resource attributes.
        # The service version comes from the container image tag.
        resource.opentelemetry.io/service.name: my-service
        resource.opentelemetry.io/datadog.log.source: java
      labels:
        # Prevent double instrumentation: the Datadog Admission Controller (Datadog Operator, Single Step
        # Instrumentation) doesn't inject a Datadog SDK into this pod. It must be a label, with the value in quotes.
        admission.datadoghq.com/enabled: "false"
```

La valeur de l'annotation d'injection est la ressource `Instrumentation` que l'OpenTelemetry Operator applique, comme `<namespace>/<name>`. L'installateur OpenTelemetry Kube Stack crée `opentelemetry-kube-stack` dans l'espace de noms `opentelemetry-operator-system`. Si vous créez votre propre ressource `Instrumentation`, utilisez son espace de noms et son nom. Vous pouvez également utiliser `"true"` lorsqu'il s'agit de la seule ressource `Instrumentation` dans l'espace de noms de la charge de travail.

Définissez l'attribut de ressource `datadog.log.source` sur `java`, `csharp`, `nodejs` ou `python`. Cela active le [pipeline d'intégration des logs][8] Datadog qui analyse les logs.

Datadog recommande de dériver les attributs de ressource du service à partir des [conventions d'attributs de ressource Kubernetes][17] d'OpenTelemetry. L'OpenTelemetry Operator suit ces conventions lorsqu'il injecte le SDK :

- **`service.name`** : Définissez-la avec l'annotation `resource.opentelemetry.io/service.name`. Sans l'annotation, la valeur provient du libellé `app.kubernetes.io/instance` ou `app.kubernetes.io/name`, ou bien du nom de la charge de travail, tel que le nom du Deployment.
- **`service.version`** : Utilisez le tag de l'image du conteneur, avec un nouveau tag pour chaque version de l'application. L'OpenTelemetry Operator et le processeur `k8s_attributes` d'OpenTelemetry Collector dérivent `service.version` du tag. Chaque nouvelle image est une nouvelle version, sans annotation à mettre à jour.
- **`service.namespace`** et **`service.instance.id`** : Laissez-les provenir de l'espace de noms Kubernetes, et des noms d'espace de noms, de pod et de conteneur.

L'OpenTelemetry Operator injecte le SDK lorsque les pods redémarrent, par exemple après `kubectl rollout restart deployment/my-app -n my-namespace`.

Pour les charges de travail qui incluent déjà leur SDK OpenTelemetry, utilisez l'annotation `instrumentation.opentelemetry.io/inject-sdk` au lieu de `inject-<language>`, avec la même valeur. Cela inclut les applications Go et les applications avec un SDK OpenTelemetry géré manuellement. L'OpenTelemetry Operator injecte alors uniquement la configuration de la ressource `Instrumentation`, sous forme de variables d'environnement :

```yaml
spec:
  template:
    metadata:
      annotations:
        # Inject only the OpenTelemetry SDK configuration: the application already includes its OpenTelemetry SDK
        instrumentation.opentelemetry.io/inject-sdk: opentelemetry-operator-system/opentelemetry-kube-stack
        resource.opentelemetry.io/service.name: my-service
        resource.opentelemetry.io/datadog.log.source: go
      labels:
        # Prevent double instrumentation by the Datadog Admission Controller
        admission.datadoghq.com/enabled: "false"
```

Avec `inject-sdk`, seule la liste partagée `env` s'applique, et non les sections de langage. Dans l'`Instrumentation`exemple](/opentelemetry/instrument/automatic_injection/manual_setup/#create-the-instrumentation-resource) [DDOT , les charges de travail Go obtiennent `DD_LOGS_OTEL_ENABLED=true`. Pour une application .NET, Node.js ou Python avec un SDK DDOT géré manuellement, définissez `DD_LOGS_OTEL_ENABLED=false` dans `env` du conteneur, ce qui est prioritaire.

## Activer les fonctionnalités spécifiques à Datadog {#enable-datadog-specific-capabilities}

Activez les fonctionnalités spécifiques à Datadog des SDK DDOT avec des variables d'environnement. Celles-ci incluent Continuous Profiler, Database Monitoring au niveau des requêtes SQL, Data Streams Monitoring, Live Debugger et Dynamic Instrumentation. Définissez les variables dans l'un de ces emplacements :

- **Pour chaque charge de travail** : la liste `env` de la ressource `Instrumentation`.
- **Pour une charge de travail** : le champ `env` de ses conteneurs, qui est prioritaire.

Par exemple :

```yaml
    # Continuous Profiler
    - name: DD_PROFILING_ENABLED
      value: "true"
    # SQL query-level Database Monitoring: service passes the service name to the database,
    # full also passes the trace context, disabled turns propagation off
    - name: DD_DBM_PROPAGATION_MODE
      value: service
    # Data Streams Monitoring
    - name: DD_DATA_STREAMS_ENABLED
      value: "true"
```

Consultez [Compatibilité des fonctionnalités][9] pour connaître les fonctionnalités, leurs versions minimales et leurs exigences.

## Vérification {#verify}

1. Vérifiez que les pods disposent du conteneur d'initialisation et des variables d'environnement du SDK OpenTelemetry, par exemple avec `kubectl describe pod <POD_NAME> -n my-namespace`.
2. Vérifiez la configuration effective du SDK. Avec les SDK DDOT, utilisez les [logs de démarrage][10].
3. Générez du trafic. Recherchez ensuite les traces du service dans le [Trace Explorer][11], ses métriques dans le [Metrics Explorer][12] et ses logs dans le [Log Explorer][13].

En cas de télémétrie manquante ou d'autres problèmes, consultez [Dépanner l'instrumentation d'application][14].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[2]: /fr/opentelemetry/instrument/manually_managed_sdks/go/
[6]: https://github.com/DataDog/opentelemetry-examples/tree/main/guides/kubernetes/configuration/opentelemetry-kube-stack#readme
[8]: /fr/opentelemetry/config/log_collection/#activate-log-integration-pipelines
[9]: /fr/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[10]: /fr/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[11]: /fr/tracing/trace_explorer/
[12]: /fr/metrics/explorer/
[13]: /fr/logs/explorer/
[14]: /fr/opentelemetry/instrument/troubleshooting/
[15]: /fr/opentelemetry/instrument/manually_managed_sdks/
[16]: https://github.com/open-telemetry/opentelemetry-helm-charts/tree/main/charts/opentelemetry-kube-stack
[17]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[19]: /fr/opentelemetry/instrument/migrate/
[20]: https://helm.sh/docs/intro/install/
[21]: https://app.datadoghq.com/organization-settings/api-keys
[22]: /fr/opentelemetry/instrument/automatic_injection/manual_setup/
[23]: /fr/getting_started/site/
[25]: /fr/opentelemetry/getting_started/kubernetes/
[24]: https://app.datadoghq.com/fleet/install-agent/latest?platform=kubernetes&telemetry_source=collector