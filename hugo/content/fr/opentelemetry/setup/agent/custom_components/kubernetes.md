---
aliases:
- /fr/opentelemetry/setup/ddot_collector/custom_components/kubernetes/
- /fr/opentelemetry/setup/ddot_collector/custom_components/
code_lang: kubernetes
code_lang_weight: 1
further_reading:
- link: /opentelemetry/setup/agent/collector/kubernetes_daemonset
  tag: Documentation
  text: Configurer le collecteur de l'Agent en tant que DaemonSet Kubernetes
title: Ajouter des composants au collecteur de l'Agent sur Kubernetes
type: multi-code-lang
---
Ce guide explique comment créer une image du Datadog Agent avec des composants OpenTelemetry que le collecteur de l'Agent n'inclut pas par défaut. Pour voir les composants inclus, consultez [Composants inclus][1].

## Prérequis {#prerequisites}

Pour compléter ce guide, vous avez besoin des éléments suivants :

- [Docker][2]
- GitHub et un accès au code source du [Datadog Agent][3] qui contient le collecteur de l'Agent.
- Les composants OpenTelemetry que vous prévoyez d'inclure dans le code source de l'Agent doivent être compatibles avec la version du collecteur de l'Agent.

**Recommandé** :

- Connaissance de la [création d'un collecteur personnalisé][4] et de l'[OpenTelemetry Collector Builder][5] (OCB).
- Compréhension de base du processus de compilation [Go](https://go.dev/) et des [modules Go](https://go.dev/blog/using-go-modules).

## Stockez la version souhaitée du Datadog Agent dans une variable shell {#store-the-desired-datadog-agent-version-in-a-shell-variable}

Cela garantit que tous les fichiers sont compatibles :

```shell
DD_AGENT_VERSION="{{< version key="ddot_version" >}}"
```

## Télécharger le Dockerfile {#download-the-dockerfile}

Télécharger le modèle de Dockerfile :

1. Accédez à l'emplacement de votre choix dans un terminal. Exécutez les commandes suivantes pour créer un nouveau dossier (par exemple, nommé `agent-ddot`) et y accéder.
   ```shell
   mkdir -p agent-ddot
   cd agent-ddot
   ```
2. Télécharger le Dockerfile
   ```shell
   curl -o Dockerfile https://raw.githubusercontent.com/DataDog/datadog-agent/refs/tags/$DD_AGENT_VERSION/Dockerfiles/agent-ddot/Dockerfile.agent-otel
   ```

Le Dockerfile :

- Crée une [construction en plusieurs phases][6] avec Ubuntu 24.04 et `datadog/agent:{{% version key="ddot_version" %}}-full`.
- Installe Go, Python et les dépendances nécessaires.
- Télécharge et décompresse le code source du collecteur de l'Agent.
- Crée un environnement virtuel et installe les paquets Python requis.
- Construit le collecteur de l'Agent (le binaire `otel-agent`) et copie le binaire résultant dans l'image finale.

## Créer un manifeste OpenTelemetry Collector Builder {#create-an-opentelemetry-collector-builder-manifest}

Créez et personnalisez un fichier manifeste OpenTelemetry Collector Builder (OCB), qui définit les composants à inclure dans votre Datadog Agent personnalisé.

1. Téléchargez le manifeste par défaut de Datadog :
   ```shell
   curl -o manifest.yaml https://raw.githubusercontent.com/DataDog/datadog-agent/refs/tags/$DD_AGENT_VERSION/comp/otelcol/collector-contrib/impl/manifest.yaml
   ```
2. Ouvrez le fichier `manifest.yaml` et ajoutez les composants OpenTelemetry supplémentaires aux sections correspondantes (extensions, exporters, processors, receivers ou connectors).
   La ligne en surbrillance dans cet exemple ajoute un [processeur de transformation de métriques][7] :
   {{< highlight json "hl_lines=22" >}}
connectors:
# You will see a list of connectors already included by Datadog
# Add your desired connectors here

dist:
  description: Datadog OpenTelemetry Collector
  module: github.com/DataDog/datadog-agent/comp/otelcol/collector-contrib/impl
  name: otelcol-contrib
  output_path: ./comp/otelcol/collector-contrib/impl
  version: {{< version key="collector_version" >}}

exporters:
# You will see a list of exporters already included by Datadog
# Add your desired exporters here

extensions:
# You will see a list of extensions already included by Datadog
# Add your desired extensions here

processors:
# adding metrics transform processor to modify metrics
  - gomod: github.com/open-telemetry/opentelemetry-collector-contrib/processor/metricstransformprocessor v{{< version key="collector_version" >}}

providers:
# You will see a list of config providers already included by Datadog
# Add your desired providers here

receivers:
# You will see a list of receivers already included by Datadog
# Add your desired receivers here

replaces:
# You will see a list of go module replacements included by Datadog
# Add your desired dependency overrides here
{{< /highlight >}}
1. Enregistrez vos modifications dans le fichier manifeste.

## Construire et pousser l'image de l'Agent {#build-and-push-the-ddot-collector-agent-image}

L'image personnalisée de l'Agent que vous construisez doit être stockée dans le registre de conteneurs privé de votre organisation pour que vos clusters puissent y accéder. De plus, ce processus de construction doit être répété à chaque mise à jour de la version de l'Agent afin de maintenir la compatibilité avec les nouvelles versions de l'Agent.

Construisez votre image personnalisée du Datadog Agent et poussez-la vers un registre de conteneurs.

1. Construisez l'image avec Docker :
   ```shell
   docker build . -t agent-ddot --no-cache \
     --build-arg AGENT_VERSION=$DD_AGENT_VERSION
   ```
2. Taguez et poussez l'image. Le tag de l'image doit correspondre à la version du Datadog Agent à partir de laquelle votre image est construite :
   ```shell
   docker tag agent-ddot datadog/agent:$DD_AGENT_VERSION
   docker push datadog/agent:$DD_AGENT_VERSION
   ```
   Assurez-vous que le nom de votre image personnalisée est `datadog/agent` pour garantir que toutes les fonctionnalités de la plateforme fonctionnent correctement. Si le dépôt cible n'est pas Docker Hub, vous devez inclure le nom du dépôt :
   ```shell
   docker push <REPOSITORY-NAME>/datadog/agent:$DD_AGENT_VERSION
   ```

3. Pour une installation à l'aide d'un chart Helm, définissez le tag de l'image dans votre fichier values :
   {{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
agents:
  image:
    repository: <YOUR-REPO>
    tag: {{< version key="ddot_version" >}}
    doNotCheckTag: true
   {{< /code-block >}}
   Remplacez `<YOUR-REPO>` par le nom de votre dépôt, et définissez `tag` sur la version de l'Agent à partir de laquelle votre image personnalisée est construite.

<div class="alert alert-danger">
Le chart Helm Datadog lit <code>agents.image.tag</code> en tant que version de l'Agent et l'utilise pour activer ou désactiver les comportements dépendants de la version. Un tag qui ne correspond pas à une version valide de l'Agent, tel que <code>byoc-0.0.2</code>, entraîne l'échec du chart ou une mauvaise configuration de l'Agent. Paramètre <code>doNotCheckTag: true</code> ignore uniquement la vérification de la version minimale du chart ; cela n'empêche pas que le tag soit analysé comme une version.
</div>

Pour distinguer les builds d'une même version de l'Agent, ajoutez un identifiant de pré-version [SemVer][10] à la version, tel que `{{< version key="ddot_version" >}}-byoc.1`.

## Tester et valider {#test-and-validate}

Créez un fichier de configuration exemple et exécutez votre image d'Agent personnalisée pour vous assurer que tout fonctionne correctement.

1. Créez un fichier de configuration OpenTelemetry exemple avec les composants supplémentaires.
  L'exemple suivant configure un [processeur de transformation de métriques][7] supplémentaire :
   ```yaml
   receivers:
     otlp:
       protocols:
         http:
           endpoint: "0.0.0.0:4318"
         grpc:
           endpoint: "0.0.0.0:4317"

   processors:
     # Rename system.cpu.usage to system.cpu.usage_time
     metricstransform:
       transforms:
         - include: system.cpu.usage
           action: update
           new_name: system.cpu.usage_time

   exporters:
     datadog:
       api:
         site: ${env:DD_SITE}
         key: ${env:DD_API_KEY}
       sending_queue:
         batch:
           flush_timeout: 10s
           min_size:  100
           max_size: 1000

   connectors:
     datadog/connector:
       traces:

   service:
     pipelines:
       traces:
         receivers: [otlp]
         processors: [infraattributes]
         exporters: [datadog, datadog/connector]
       metrics:
         receivers: [otlp, datadog/connector, prometheus]
         processors: [metricstransform, infraattributes, cumulativetodelta]
         exporters: [datadog]
       logs:
         receivers: [otlp]
         processors: [infraattributes]
         exporters: [datadog]
   ```
2. Exécutez l'image d'Agent personnalisée avec la commande Docker suivante.
   ```shell
   docker run -it \
     -e DD_API_KEY=XX \
     -e DD_SITE=datadoghq.com \
     -e DD_HOSTNAME=datadog \
     -v $(pwd)/config.yaml:/config.yaml \
     -p 4317:4317 \
     -p 4318:4318 \
     --entrypoint otel-agent \
     agent-ddot --config /config.yaml
   ```
3. Si le collecteur de l'Agent démarre, le processus de compilation a réussi.

Vous pouvez désormais utiliser cette nouvelle image pour installer le collecteur de l'Agent. Cela active les fonctionnalités de surveillance de Datadog ainsi que les composants OpenTelemetry supplémentaires que vous avez ajoutés.

Pour des instructions détaillées sur l'installation et la configuration du collecteur de l'Agent avec des composants OpenTelemetry supplémentaires, consultez le guide [Configurer le collecteur de l'Agent][9].

## Dépannage {#troubleshooting}

Cette section présente certains problèmes courants que vous pourriez rencontrer lors de la création et de l'exécution de votre collecteur personnalisé, ainsi que leurs solutions :

### Problèmes de compatibilité avec `awscontainerinsightreceiver` {#compatibility-issues-with-awscontainerinsightreceiver}

**Problème** : Vous pouvez rencontrer des erreurs liées à `awscontainerinsightreceiver` lors de la compilation :

```text
#0 0.879 go: downloading github.com/tidwall/gjson v1.17.1
#0 0.889 go: downloading code.cloudfoundry.org/go-diodes v0.0.0-20240604201846-c756bfed2ed3
#0 0.916 go: downloading github.com/hashicorp/go-retryablehttp v0.7.5
#0 0.940 go: downloading github.com/tidwall/pretty v1.2.1
#0 88.24 # github.com/opencontainers/runc/libcontainer/cgroups/ebpf
#0 88.24 /go/pkg/mod/github.com/opencontainers/runc@v1.1.12/libcontainer/cgroups/ebpf/ebpf_linux.go:190:3: unknown field Replace in struct literal of type link.RawAttachProgramOptions
#0 89.14 # github.com/open-telemetry/opentelemetry-collector-contrib/receiver/awscontainerinsightreceiver/internal/k8sapiserver
#0 89.14 /go/pkg/mod/github.com/open-telemetry/opentelemetry-collector-contrib/receiver/awscontainerinsightreceiver@v0.115.0/internal/k8sapiserver/k8sapiserver.go:47:68: undefined: record.EventRecorderLogger
------
```

**Solution** : Supprimez `awscontainerinsightreceiver` du fichier `manifest.yaml`. Ce récepteur possède des bibliothèques incompatibles et ne peut pas être inclus dans la compilation.

### Échecs du processus de compilation {#build-process-failures}

**Problème** : Vous recevez l'erreur suivante :

```text
ERROR: failed to solve: process "/bin/sh -c . venv/bin/activate && invoke otel-agent.build" did not complete successfully: chown /var/lib/docker/overlay2/r75bx8o94uz6t7yr3ae6gop0b/work/work: no such file or directory
```

**Solution** : Exécutez à nouveau la commande de compilation :

```shell
docker build . -t agent-otel --no-cache
```

### Espace disque insuffisant{#insufficient-disk-space}

**Problème** : Vous pouvez rencontrer des erreurs liées à un espace disque insuffisant, telles que :

```text
no space left on device
```

**Solution** : Libérez de l'espace Docker :

```shell
docker system prune -a
```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/opentelemetry/agent/#included-components
[2]: https://docs.docker.com/engine/install/
[3]: https://github.com/DataDog/datadog-agent
[4]: https://opentelemetry.io/docs/collector/custom-collector/
[5]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/cmd/builder/README.md
[6]: https://docs.docker.com/build/building/multi-stage/
[7]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/metricstransformprocessor/README.md
[8]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/jmxreceiver/README.md
[9]: /fr/opentelemetry/setup/agent/collector/
[10]: https://semver.org/