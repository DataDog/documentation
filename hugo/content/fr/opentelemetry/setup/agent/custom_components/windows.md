---
aliases:
- /fr/opentelemetry/setup/ddot_collector/custom_components/windows/
code_lang: windows
code_lang_weight: 3
further_reading:
- link: /opentelemetry/setup/agent/collector/windows
  tag: Documentation
  text: Configurer le collecteur de l'Agent sur Windows
title: Ajouter des composants au collecteur de l'Agent sur Windows
type: multi-code-lang
---
Ce guide explique comment créer un paquet OCI du collecteur de l'Agent avec des composants OpenTelemetry qu'il n'inclut pas par défaut, pour les hosts physiques sous Windows. Pour voir les composants qu'il inclut, consultez [Composants inclus][1].

## Prérequis {#prerequisites}

Pour compléter ce guide, vous avez besoin des éléments suivants :

- [Docker][2] (exécuté sur Linux ou macOS — la compilation croisée s'exécute à l'intérieur du conteneur de build)
- GitHub et l'accès au code source du [Datadog Agent][3], qui contient le collecteur de l'Agent.
- Un registre de conteneurs privé compatible OCI pour héberger votre paquet personnalisé.
- Les composants OpenTelemetry que vous prévoyez d'inclure doivent être compatibles avec la version du collecteur de l'Agent.

**Recommandé** :

- Connaissance de la [création d'un collecteur personnalisé][4] et de l'[OpenTelemetry Collector Builder][5] (OCB).
- Compréhension de base du processus de compilation [Go](https://go.dev/) et des [modules Go](https://go.dev/blog/using-go-modules).

## Stockez la version souhaitée du Datadog Agent dans une variable shell {#store-the-desired-datadog-agent-version-in-a-shell-variable}

Cela garantit que tous les fichiers sont compatibles :

```shell
DD_AGENT_VERSION="{{< version key="ddot_version" >}}"
```

## Téléchargez le Dockerfile {#download-the-dockerfile}

1. Accédez à l'emplacement de fichier de votre choix dans un terminal. Exécutez les commandes suivantes pour créer un nouveau dossier (par exemple, nommé `agent-ddot`) et y accéder.
   ```shell
   mkdir -p agent-ddot
   cd agent-ddot
   ```
2. Téléchargez le Dockerfile :
   ```shell
   curl -o Dockerfile https://raw.githubusercontent.com/DataDog/datadog-agent/refs/tags/$DD_AGENT_VERSION/Dockerfiles/agent-ddot/Dockerfile.agent-otel
   ```

Le Dockerfile :

- Utilise Ubuntu 24.04 comme environnement de build (contrôlé par l'argument de build `UBUNTU_VERSION`).
- Installe Go et les dépendances nécessaires.
- Télécharge et décompresse le code source du collecteur de l'Agent.
- Effectue une compilation croisée du collecteur de l'Agent (le binaire `otel-agent`) pour Windows.
- Compile l'outil [`build-ddot-byoc`][6], qui remplace le binaire `otel-agent.exe` dans le paquet OCI source (`AGENT_OCI`) et publie le résultat sur `OUTPUT_OCI`.

## Créez un manifeste OpenTelemetry Collector Builder {#create-an-opentelemetry-collector-builder-manifest}

Créez et personnalisez un fichier manifeste OpenTelemetry Collector Builder (OCB), qui définit les composants à inclure dans votre Collector personnalisé.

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

## Compiler et publier le paquet du collecteur de l'Agent {#build-and-push-the-ddot-collector-agent-package}

Le processus de compilation effectue une compilation croisée du binaire `otel-agent.exe` et le remplace dans le paquet OCI du Datadog Agent, puis publie le résultat directement dans votre registre à l'aide de l'outil `build-ddot-byoc`. Ce processus doit être répété à chaque mise à jour de la version de l'Agent afin de maintenir la compatibilité avec les nouvelles versions de l'Agent.

Le build nécessite :
- `AGENT_OCI` : l'URL du paquet OCI source du Datadog Agent (par exemple, `install.datadoghq.com/agent-package:{{% version key="ddot_version" %}}-1`)
- `OUTPUT_OCI` : votre registre de destination et la référence de l'image. Le tag doit correspondre exactement au tag utilisé dans `AGENT_OCI` (par exemple, `<YOUR-REGISTRY>/agent-package:{{% version key="ddot_version" %}}-1`)

<div class="alert alert-warning">Le tag de <code>OUTPUT_OCI</code> doit correspondre exactement au tag de version de <code>AGENT_OCI</code>. Le programme d'installation utilise ce tag pour vérifier la compatibilité entre le paquet OCI personnalisé et la version de l'Agent installée. Un tag non concordant entraînera l'échec de l'installation.</div>

Choisissez l'une des méthodes d'authentification suivantes pour votre registre :

**Fichier de configuration Docker (par défaut)** :

```shell
docker build . \
  --target builder \
  --secret id=dockerconfig,src=$HOME/.docker/config.json \
  --build-arg AGENT_VERSION=$DD_AGENT_VERSION \
  --build-arg PACKAGE_TYPE=windows \
  --build-arg AGENT_OCI=install.datadoghq.com/agent-package:${DD_AGENT_VERSION}-1 \
  --build-arg OUTPUT_OCI=<YOUR-REGISTRY>/agent-package:${DD_AGENT_VERSION}-1
```

**Google Cloud (GCR / Artifact Registry)** :

```shell
docker build . \
  --target builder \
  --build-arg AGENT_VERSION=$DD_AGENT_VERSION \
  --build-arg PACKAGE_TYPE=windows \
  --build-arg AGENT_OCI=install.datadoghq.com/agent-package:${DD_AGENT_VERSION}-1 \
  --build-arg OUTPUT_OCI=<YOUR-REGISTRY>/agent-package:${DD_AGENT_VERSION}-1 \
  --build-arg REGISTRY_AUTH=gcr
```

**Nom d'utilisateur et mot de passe** :

```shell
REGISTRY_AUTH=password \
REGISTRY_USERNAME=<YOUR-USERNAME> \
REGISTRY_PASSWORD=<YOUR-PASSWORD> \
docker build . \
  --target builder \
  --build-arg REGISTRY_AUTH \
  --secret id=registry_username,env=REGISTRY_USERNAME \
  --secret id=registry_password,env=REGISTRY_PASSWORD \
  --build-arg AGENT_VERSION=$DD_AGENT_VERSION \
  --build-arg PACKAGE_TYPE=windows \
  --build-arg AGENT_OCI=install.datadoghq.com/agent-package:${DD_AGENT_VERSION}-1 \
  --build-arg OUTPUT_OCI=<YOUR-REGISTRY>/agent-package:${DD_AGENT_VERSION}-1
```

L'outil effectue une compilation croisée du binaire Windows, remplace le binaire `otel-agent.exe` dans le paquet OCI et publie le résultat directement sur `OUTPUT_OCI`. Aucune étape `docker push` distincte n'est nécessaire.

## Installer le paquet du collecteur de l'Agent {#install-the-ddot-collector-agent-package}

Une fois la compilation terminée, vérifiez que le binaire `otel-agent.exe` personnalisé inclut vos composants supplémentaires en installant le paquet du collecteur personnalisé. Exécutez toutes les commandes depuis une **session PowerShell avec des privilèges élevés**.

1. Préparez le host :
   - Si le Datadog Agent n'est **pas** installé, installez d'abord le Datadog Agent :
     ```powershell
     $p = Start-Process -Wait -PassThru msiexec -ArgumentList '/qn /i "https://windows-agent.datadoghq.com/datadog-agent-7-latest.amd64.msi" /log C:\Windows\SystemTemp\install-datadog.log APIKEY="<DATADOG_API_KEY>" SITE="{{< region-param key="dd_site" >}}"'
     if ($p.ExitCode -ne 0) {
       Write-Host "msiexec failed with exit code $($p.ExitCode) please check the logs at C:\Windows\SystemTemp\install-datadog.log" -ForegroundColor Red
     }
     ```
   - Si le collecteur de l'Agent est **déjà** installé, supprimez le paquet existant avant de continuer :
     ```powershell
     & "$env:ProgramFiles\Datadog\Datadog Agent\bin\agent.exe" otel remove
     ```

2. Installez le paquet du collecteur personnalisé :
   ```powershell
   & "$env:ProgramFiles\Datadog\Datadog Agent\bin\agent.exe" otel install --registry <YOUR-REGISTRY>
   ```
   Si votre registre nécessite une authentification, définissez `DD_INSTALLER_REGISTRY_AUTH` sur la valeur appropriée pour votre registre. Valeurs prises en charge :
   - `gcr` : Google Cloud (GCR / Artifact Registry)
   - `password` : nom d'utilisateur et mot de passe (définissez également `DD_INSTALLER_REGISTRY_USERNAME` et `DD_INSTALLER_REGISTRY_PASSWORD`)
   - `dockerconfig` : fichier de configuration Docker (par défaut, utilise `~/.docker/config.json`)

3. Modifiez le fichier de configuration OpenTelemetry situé à `C:\ProgramData\Datadog\otel-config.yaml` pour inclure les composants supplémentaires.
   L'exemple suivant configure un [processeur de transformation de métriques][7] supplémentaire :
   ```yaml
   receivers:
     prometheus:
       config:
         scrape_configs:
           - job_name: "otelcol"
             scrape_interval: 60s
             static_configs:
               - targets: ["0.0.0.0:8888"]
     otlp:
       protocols:
         grpc:
           endpoint: 0.0.0.0:4317
         http:
           endpoint: 0.0.0.0:4318
   exporters:
     debug:
       verbosity: detailed
     datadog:
       api:
         key: <DATADOG_API_KEY>
         site: <DATADOG_SITE>
       sending_queue:
         batch:
   processors:
     # Rename system.cpu.usage to system.cpu.usage_time
     metricstransform:
       transforms:
         - include: system.cpu.usage
           action: update
           new_name: system.cpu.usage_time
     infraattributes:
       cardinality: 2
     cumulativetodelta:
   connectors:
     datadog/connector:
       traces:
         compute_top_level_by_span_kind: true
         peer_tags_aggregation: true
         compute_stats_by_span_kind: true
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

4. Redémarrez le Datadog Agent pour appliquer la configuration :
   ```powershell
   & "$env:ProgramFiles\Datadog\Datadog Agent\bin\agent.exe" restart-service
   ```

5. Si le collecteur de l'Agent démarre, le processus de compilation a réussi.

## Dépannage {#troubleshooting}

Cette section présente les problèmes courants que vous pouvez rencontrer lors de la création de votre collecteur personnalisé, ainsi que leurs solutions :

### Problèmes de compatibilité avec `awscontainerinsightreceiver` {#compatibility-issues-with-awscontainerinsightreceiver}

**Problème** : vous pouvez rencontrer des erreurs liées à `awscontainerinsightreceiver` pendant la compilation :

```text
# github.com/opencontainers/runc/libcontainer/cgroups/ebpf
/go/pkg/mod/github.com/opencontainers/runc@v1.1.12/libcontainer/cgroups/ebpf/ebpf_linux.go:190:3: unknown field Replace in struct literal of type link.RawAttachProgramOptions
# github.com/open-telemetry/opentelemetry-collector-contrib/receiver/awscontainerinsightreceiver/internal/k8sapiserver
/go/pkg/mod/github.com/open-telemetry/opentelemetry-collector-contrib/receiver/awscontainerinsightreceiver@v0.115.0/internal/k8sapiserver/k8sapiserver.go:47:68: undefined: record.EventRecorderLogger
```

**Solution** : supprimez `awscontainerinsightreceiver` du fichier `manifest.yaml`. Ce récepteur utilise des bibliothèques incompatibles et ne peut pas être inclus dans la compilation.

### Espace disque insuffisant {#insufficient-disk-space}

**Problème** : vous pouvez rencontrer des erreurs liées à un espace disque insuffisant, telles que :

```text
no space left on device
```

**Solution** : libérez de l'espace Docker :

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
[6]: https://github.com/DataDog/datadog-agent/tree/main/tools/build-ddot-byoc
[7]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/metricstransformprocessor/README.md
[8]: /fr/opentelemetry/setup/agent/collector/windows#installation