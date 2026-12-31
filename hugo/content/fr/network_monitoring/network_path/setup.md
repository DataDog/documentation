---
description: Configuration de Network Path
further_reading:
- link: https://www.datadoghq.com/blog/datadog-network-path-monitoring/
  tag: Blog
  text: Obtenez une visibilité réseau de bout en bout avec Network Path et la surveillance
    SD-WAN
- link: /network_monitoring/cloud_network_monitoring/guide/detecting_application_availability/
  tag: Guide
  text: Détection de la disponibilité des applications à l'aide de Network Insights
- link: /network_monitoring/network_path/guide/traceroute_variants/
  tag: Guide
  text: Variantes de traceroute de Network Path
is_beta: true
title: Implémentation
---
## Présentation {#overview}

La configuration de Network Path implique de configurer votre environnement pour surveiller et tracer les routes réseau entre vos services et vos endpoints. Cela permet d'identifier les goulots d'étranglement, les problèmes de latence et les points de défaillance potentiels de votre infrastructure réseau. Network Path vous permet de configurer manuellement des chemins réseau individuels, de les découvrir automatiquement ou d'utiliser les deux méthodes simultanément, selon vos besoins.

**Remarque** : Si votre configuration réseau restreint le trafic sortant, suivez les instructions de configuration dans la documentation [Agent proxy configuration][2].

## Configuration {#setup}

### Choisir un type de test {#choose-a-test-type}

| Type de test | Ce qu'il surveille | Idéal pour | Créer dans l'interface utilisateur (Préversion) |
|-----------|------------------|----------|----------------------------|
| **[Tests&nbsp;planifiés](#scheduled-tests)** | Destinations que vous définissez | Un ensemble connu de points de terminaison, tels que des API critiques ou des services partenaires | Oui |
| **[Tests&nbsp;dynamiques](#dynamic-tests)** | Destinations découvertes à partir du trafic observé par [Cloud Network Monitoring][1] | Visibilité étendue sans lister chaque destination | Filtres uniquement |
| **[Tests&nbsp;dynamiques&nbsp;pour&nbsp;NetFlow](#dynamic-tests-for-netflow-experimental)** (Expérimental) | Adresses IP de destination observées dans [NetFlow Monitoring][6] | Visibilité de la route saut par saut pour le trafic NetFlow | Non |

Ces types de tests s'exécutent sur vos Agents Datadog, et vous pouvez configurer chaque type dans les fichiers de configuration de l'Agent.

### Choisir une méthode de configuration {#choose-a-setup-method}

| Méthode | Tests exécutés depuis | Où configurer les tests |
|--------|----------------|---------------------------|
| **[UI](#create-tests-in-the-ui)** (Préversion) | Vos Agents Datadog | Dans l'interface utilisateur Network Path, après une configuration unique sur chaque Agent que vous souhaitez cibler |
| **[Fichiers de configuration de l'Agent](#configure-tests-in-the-agent-configuration)** | Vos Agents Datadog | Dans les fichiers de configuration sur chaque host |
| **[Synthetic Monitoring][15]** | Emplacements gérés par Datadog | Dans Synthetic Monitoring, en tant que tests Synthetic |

Vous pouvez utiliser l'interface utilisateur et les fichiers de configuration de l'Agent sur le même Agent. Pour Synthetic Monitoring, consultez [Network Path Testing in Synthetic Monitoring][15].

### Créer des tests dans l'interface utilisateur (Préversion) {#create-tests-in-the-ui}

Créez et gérez des tests planifiés depuis l'interface utilisateur [Network Path][4], et définissez les filtres qui contrôlent les connexions surveillées par les tests dynamiques. Vous activez les tests dynamiques eux-mêmes dans la configuration de l'Agent, comme indiqué à l'étape 3 ci-dessous. Datadog transmet ces configurations aux Agents ciblés via [Remote Configuration][16], de sorte que les modifications ultérieures dans l'interface utilisateur s'appliquent sans redémarrer l'Agent.

**Un Agent apparaît comme éligible dans le workflow de création de test uniquement après que vous avez effectué toutes les étapes de configuration suivantes.**

#### Prérequis {#prerequisites}

- L'Agent `v7.83.2+` est installé.
- [Remote Configuration][17] est activée pour votre organisation et pour la clé d'API de l'Agent.
- Votre rôle Datadog dispose de l'autorisation **Network Path Remote Configuration Write** (`network_path_config_settings_write`).
- Pour les tests dynamiques : [Cloud Network Monitoring][1] est activé.

#### Configurer l'Agent {#configure-the-agent}

{{< tabs >}}
{{% tab "Linux" %}}

1. Activez le module `system-probe` traceroute dans `/etc/datadog-agent/system-probe.yaml` en ajoutant ce qui suit :

   ```yaml
   traceroute:
     enabled: true
   ```

   Sur l'Agent `v7.84+`, ignorez cette étape si vous créez uniquement des tests dynamiques. L'Agent active automatiquement le module traceroute pour ces tests.

2. Activez Network Path Remote Configuration dans `/etc/datadog-agent/datadog.yaml` :

   ```yaml
   network_path:
     remote_config:
       enabled: true
   ```

3. Pour les tests dynamiques, activez également la surveillance des connexions dans `/etc/datadog-agent/datadog.yaml`. La section `network_path` complète ressemble à ceci :

   ```yaml
   network_path:
     remote_config:
       enabled: true
     connections_monitoring:
       enabled: true
   ```

4. Redémarrez l'Agent.

{{% /tab %}}
{{% tab "macOS" %}}

1. Activez le module `system-probe` traceroute dans `/opt/datadog-agent/etc/system-probe.yaml` en ajoutant ce qui suit :

   ```yaml
   traceroute:
     enabled: true
   ```

   Sur l'Agent `v7.84+`, ignorez cette étape si vous créez uniquement des tests dynamiques. L'Agent active automatiquement le module traceroute pour ces tests.

2. Activez Network Path Remote Configuration dans `/opt/datadog-agent/etc/datadog.yaml` :

   ```yaml
   network_path:
     remote_config:
       enabled: true
   ```

3. Pour les tests dynamiques, activez également la surveillance des connexions dans `/opt/datadog-agent/etc/datadog.yaml`. La section `network_path` complète ressemble à ceci :

   ```yaml
   network_path:
     remote_config:
       enabled: true
     connections_monitoring:
       enabled: true
   ```

4. Redémarrez l'Agent.

{{% /tab %}}
{{% tab "Windows" %}}

1. Activez le module `system-probe` traceroute dans `%ProgramData%\Datadog\system-probe.yaml` en ajoutant ce qui suit :

   ```yaml
   traceroute:
     enabled: true
   ```

   Sur l'Agent `v7.84+`, ignorez cette étape si vous créez uniquement des tests dynamiques. L'Agent active automatiquement le module traceroute pour ces tests.

2. Activez Network Path Remote Configuration dans `%ProgramData%\Datadog\datadog.yaml` :

   ```yaml
   network_path:
     remote_config:
       enabled: true
   ```

3. Pour les tests dynamiques, activez également la surveillance des connexions dans `%ProgramData%\Datadog\datadog.yaml`. La section `network_path` complète ressemble à ceci :

   ```yaml
   network_path:
     remote_config:
       enabled: true
     connections_monitoring:
       enabled: true
   ```

4. Redémarrez l'Agent.

{{% /tab %}}
{{< /tabs >}}

Une fois l'Agent redémarré, accédez à [Network Path][4] et créez un test. L'Agent apparaît comme éligible. Si ce n'est pas le cas, vérifiez la version de l'Agent, assurez-vous que Remote Configuration est activée pour la clé d'API de l'Agent et que `network_path.remote_config.enabled` est `true`.

### Configurer des tests dans la configuration de l'Agent {#configure-tests-in-the-agent-configuration}

Pour configurer les tests dans les fichiers de configuration de l'Agent à la place, configurez un ou plusieurs types de tests : [tests planifiés](#scheduled-tests), [tests dynamiques](#dynamic-tests) ou [tests dynamiques pour NetFlow](#dynamic-tests-for-netflow-experimental). Vous pouvez utiliser un type seul ou les combiner.

### Tests planifiés {#scheduled-tests}

Vous pouvez surveiller des chemins réseau spécifiques en les définissant dans le fichier de configuration de l'Agent situé à `/etc/datadog-agent/conf.d/network_path.d/conf.yaml`.

Pour commencer, copiez la [configuration exemple][5], supprimez l'extension `.example` et mettez-la à jour avec les paramètres souhaités, ou utilisez l'une des configurations spécifiques à l'environnement ci-dessous. Pour l'optimisation des performances dans les grands environnements, consultez [augmenter le nombre de workers](#increase-the-number-of-workers).

{{< tabs >}}
{{% tab "Linux" %}}

L'Agent `v7.59+` est requis.

1. Activez le module `system-probe` traceroute dans `/etc/datadog-agent/system-probe.yaml` en ajoutant ce qui suit :

   ```
   traceroute:
     enabled: true
   ```

2. Activez `network_path` pour surveiller de nouvelles destinations depuis cet Agent en créant ou en modifiant le fichier `/etc/datadog-agent/conf.d/network_path.d/conf.yaml` :

   ```yaml
   init_config:
     min_collection_interval: 60 # in seconds, default 60 seconds
   instances:
     # configure the endpoints you want to monitor, one check instance per endpoint
     # warning: Do not set the port when using UDP. Setting the port when using UDP can cause traceroute calls to fail and falsely report an unreachable destination.

     - hostname: api.datadoghq.eu # endpoint hostname or IP
       protocol: TCP
       port: 443
       tags:
         - "tag_key:tag_value"
         - "tag_key2:tag_value2"
       min_collection_interval: 120 # set min_collection_interval at the instance level
       ## optional configs:
       # max_ttl: 30 # max traceroute TTL, default is 30
       # timeout: 1000 # timeout in milliseconds per hop, default is 1s
       # tcp_method: syn # TCP probing method, default is syn, options: syn, sack, prefer_sack
       # traceroute_queries: 3 # number of traceroutes to send per check run, default is 3
       # e2e_queries: 50 # number of end-to-end probes to send per check run, default is 50

     # more endpoints
     - hostname: 1.1.1.1 # endpoint hostname or IP
       protocol: UDP
       tags:
         - "tag_key:tag_value"
         - "tag_key2:tag_value2"

    ```

3. Redémarrez l'Agent après avoir effectué ces modifications de configuration pour commencer à voir les chemins réseau.

{{% /tab %}}
{{% tab "macOS" %}}

L'Agent `v7.75+` est requis.

1. Activez le module `system-probe` traceroute dans `/opt/datadog-agent/etc/system-probe.yaml` en ajoutant ce qui suit :

   ```
   traceroute:
     enabled: true
   ```

2. Activez `network_path` pour surveiller de nouvelles destinations depuis cet Agent en créant ou en modifiant le fichier `/opt/datadog-agent/etc/conf.d/network_path.d/conf.yaml` :

   ```yaml
   init_config:
     min_collection_interval: 60 # in seconds, default 60 seconds
   instances:
     # configure the endpoints you want to monitor, one check instance per endpoint
     # warning: Do not set the port when using UDP. Setting the port when using UDP can cause traceroute calls to fail and falsely report an unreachable destination.

     - hostname: api.datadoghq.eu # endpoint hostname or IP
       protocol: TCP
       port: 443
       tags:
         - "tag_key:tag_value"
         - "tag_key2:tag_value2"
       min_collection_interval: 120 # set min_collection_interval at the instance level
       ## optional configs:
       # max_ttl: 30 # max traceroute TTL, default is 30
       # timeout: 1000 # timeout in milliseconds per hop, default is 1s
       # tcp_method: syn # TCP probing method, default is syn, options: syn, sack, prefer_sack
       # traceroute_queries: 3 # number of traceroutes to send per check run, default is 3
       # e2e_queries: 50 # number of end-to-end probes to send per check run, default is 50

     # more endpoints
     - hostname: 1.1.1.1 # endpoint hostname or IP
       protocol: UDP
       tags:
         - "tag_key:tag_value"
         - "tag_key2:tag_value2"

    ```

3. Redémarrez l'Agent après avoir effectué ces modifications de configuration pour commencer à voir les chemins réseau.

{{% /tab %}}
{{% tab "Windows" %}}

L'Agent `v7.72+` est requis.

1. Activez le module `system-probe` traceroute dans `%ProgramData%\Datadog\system-probe.yaml` en ajoutant ce qui suit :

   ```
   traceroute:
     enabled: true
   ```

2. Activez `network_path` pour surveiller de nouvelles destinations depuis cet Agent en créant ou en modifiant le fichier `%ProgramData%\Datadog\conf.d\network_path.d\conf.yaml` :

   ```yaml
   init_config:
     min_collection_interval: 60 # in seconds, default 60 seconds
   instances:
     # configure the endpoints you want to monitor, one check instance per endpoint
     # warning: Do not set the port when using UDP. Setting the port when using UDP can cause traceroute calls to fail and falsely report an unreachable destination.

     - hostname: api.datadoghq.eu # endpoint hostname or IP
       protocol: TCP
       port: 443
       tags:
         - "tag_key:tag_value"
         - "tag_key2:tag_value2"
       min_collection_interval: 120 # set min_collection_interval at the instance level
       ## optional configs:
       # max_ttl: 30 # max traceroute TTL, default is 30
       # timeout: 1000 # timeout in milliseconds per hop, default is 1s
       # tcp_method: syn # TCP probing method, default is syn, options: syn, sack, prefer_sack, syn_socket (Windows only)
       # traceroute_queries: 3 # number of traceroutes to send per check run, default is 3
       # e2e_queries: 50 # number of end-to-end probes to send per check run, default is 50

     # more endpoints
     - hostname: 1.1.1.1 # endpoint hostname or IP
       protocol: TCP
       tags:
         - "tag_key:tag_value"
         - "tag_key2:tag_value2"
    ```

3. Redémarrez l'Agent après avoir effectué ces modifications de configuration pour commencer à voir les chemins réseau.

{{% /tab %}}
{{% tab "Helm" %}}

L'Agent `v7.59+` est requis.

<div class="alert alert-info">Le chart Helm v3.109.1+ est requis. Pour plus d'informations, consultez la <a href="https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md">documentation du chart Helm Datadog</a> et la documentation <a href="https://docs.datadoghq.com/containers/kubernetes/integrations/?tab=helm#configuration">pour Kubernetes et Integrations.</a></div>

Pour activer Network Path sur les nœuds Kubernetes Linux via Helm, ajoutez ce qui suit à votre fichier `values.yaml`.

  ```yaml
  datadog:
    traceroute:
      enabled: true
    confd:
      network_path.yaml: |-
        init_config:
          min_collection_interval: 60 # in seconds, default 60 seconds
        instances:
          # configure the endpoints you want to monitor, one check instance per endpoint
          # warning: Do not set the port when using UDP. Setting the port when using UDP can cause traceroute calls to fail and falsely report an unreachable destination.

          - hostname: api.datadoghq.eu # endpoint hostname or IP
            protocol: TCP
            port: 443
            tags:
              - "tag_key:tag_value"
              - "tag_key2:tag_value2"
            min_collection_interval: 120 # set min_collection_interval at the instance level
            ## optional configs:
            # max_ttl: 30 # max traceroute TTL, default is 30
            # timeout: 1000 # timeout in milliseconds per hop, default is 1s
            # tcp_method: syn # TCP probing method, default is syn, options: syn, sack, prefer_sack
            # traceroute_queries: 3 # number of traceroutes to send per check run, default is 3
            # e2e_queries: 50 # number of end-to-end probes to send per check run, default is 50

          # more endpoints
          - hostname: 1.1.1.1 # endpoint hostname or IP
            protocol: UDP
            tags:
              - "tag_key:tag_value"
              - "tag_key2:tag_value2"

```

{{% /tab %}}
{{% tab "Autodiscovery (Kubernetes)" %}}
Datadog Autodiscovery allows you to enable Network Path on a per-service basis through Kubernetes annotations. 

<div class="alert alert-info">Helm chart v3.109.1+ is required. For more information, see the <a href="https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md">Datadog Helm Chart documentation</a>.</div>

1. Enable the traceroute module in the Datadog `values.yaml` file, which the Network Path integration depends on.

   ```yaml
   datadog:
     traceroute:
       enabled: true
   ```

2. After the module is enabled, Datadog automatically detects Network Path annotations added to your Kubernetes pod. For more information, see [Kubernetes and Integrations][2].

   ```yaml
   apiVersion: v1
   kind: Pod
   # (...)
   metadata:
     name: '<POD_NAME>'
     annotations:
       ad.datadoghq.com/<CONTAINER_NAME>.checks: |
         {
           "network_path": {
             "init_config": {
               "min_collection_interval": 300
             },
             "instances": [
               {
                 "protocol": "TCP",
                 "port": 443,
                 "source_service": "<CONTAINER_NAME>",
                 "tags": [
                   "tag_key:tag_value",
                   "tag_key2:tag_value2"
                 ],
                 "hostname": "api.datadoghq.eu"
               },
               {
                 "protocol": "UDP",
                 "source_service": "<CONTAINER_NAME>",
                 "tags": [
                   "tag_key:tag_value",
                   "tag_key2:tag_value2"
                 ],
                 "hostname": "1.1.1.1"
               }
             ]
           }
         }
       # (...)
   spec:
     containers:
       - name: '<CONTAINER_NAME>'
   # (...)
   ```
    If you define pods indirectly (with deployments, ReplicaSets, or ReplicationControllers), add pod annotations under `spec.template.metadata`.

[1]: https://github.com/DataDog/helm-charts/blob/master/charts/datadog/README.md#enabling-system-probe-collection
[2]: https://docs.datadoghq.com/fr/containers/kubernetes/integrations/?tab=annotations#configuration

{{% /tab %}}
{{< /tabs >}}

#### Increase the number of workers 

Network Path monitoring for individual paths runs as an Agent Integration. The number of concurrent workers is controlled by the `check_runners` setting in the `datadog.yaml` file.

To increase the number of workers, add the following configuration to your `datadog.yaml` file:

```yaml
## @param check_runners - integer - optional - default: 4
## @env DD_CHECK_RUNNERS - integer - optional - default: 4
## The `check_runners` refers to the number of concurrent check runners available for check instance execution.
## The scheduler attempts to spread the instances over the collection interval and will _at most_ be
## running the number of check runners instances concurrently.
##
## The level of concurrency has effects on the Agent's: RSS memory, CPU load, resource contention overhead, etc.
#
check_runners: <NUMBER_OF_WORKERS>
```

### Dynamic tests 

**Prerequisites**: [CNM][1] must be enabled.

Configure dynamic tests to allow the Agent to automatically discover and monitor network paths based on actual network traffic, eliminating the need to manually configure individual endpoints. See [filter syntax](#filter-syntax) to include/exclude domain or IPs.

{{< tabs >}}
{{% tab "Linux" %}}

L'Agent `v7.73+` est requis.

1. (Agent `v7.83` et versions antérieures) Activez le module `system-probe` traceroute dans `/etc/datadog-agent/system-probe.yaml` en ajoutant ce qui suit :

   ```yaml
   traceroute:
     enabled: true
   ```

2. Activez `network_path` pour surveiller les connexions CNM en créant ou en modifiant le fichier `/etc/datadog-agent/datadog.yaml` :

    ```yaml
    network_path:
      connections_monitoring:
        enabled: true
      # collector:
        # workers: <NUMBER OF WORKERS> # default 4
    ```

    For additional configuration options, see the [example config][3], or use the following:

    ```yaml
    network_path:
      connections_monitoring:
        ## @param enabled - boolean - optional - default: false
        ## Enable network path collection for CNM connections. Required for dynamic tests.
        #
        enabled: true
      collector:
        ## @param workers - integer - optional - default: 4
        ## Number of workers that can collect paths in parallel
        #
        # workers: <NUMBER OF WORKERS> # default 4

        # @param pathtest_interval - string - optional - default: "30m"
        # @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_INTERVAL - string - optional - default: "30m"
        # The `pathtest_interval` refers to the traceroute run interval for monitored connections.
        # pathtest_interval: "30m"

        # @param pathtest_ttl - string - optional - default: "70m"
        # @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_TTL - string - optional - default: "70m"
        # The `pathtest_ttl` refers to the duration (time-to-live) a connection will be monitored when it's not seen anymore.
        # The TTL is reset each time the connection is seen again.
        # pathtest_ttl: "70m"

        ## @param filters - list - optional
        ## Include or exclude specific domains or IP ranges from dynamic monitoring.
        ## Filters are applied sequentially, with later filters taking precedence.
        ## See the "Filter syntax" section for details and examples: https://docs.datadoghq.com/network_monitoring/network_path/setup/#filter-syntax
        #
        # filters:
        #   - match_domain: '*.example.com'
        #     type: exclude
        #   - match_ip: 10.0.0.0/8
        #     type: exclude
        #   - match_domain: 'api.datadoghq.com'
        #     type: include

    ```

3. Redémarrez l'Agent après avoir effectué ces modifications de configuration pour commencer à voir les chemins réseau.

[3]: https://github.com/DataDog/datadog-agent/blob/main/pkg/config/example/datadog-agent_linux.yaml.example

{{% /tab %}}
{{% tab "macOS" %}}

L'Agent `v7.79+` est requis.

1. (Agent `v7.83` et versions antérieures) Activez le module `system-probe` traceroute dans `/opt/datadog-agent/etc/system-probe.yaml` en ajoutant ce qui suit :

   ```yaml
   traceroute:
     enabled: true
   ```

2. Ajoutez des détails de configuration supplémentaires dans le fichier `/opt/datadog-agent/etc/datadog.yaml` ou consultez le [fichier de configuration exemple][3] :

   <div class="alert alert-info">Sur les <a href="/infrastructure/end_user_device_monitoring/setup/macos/#set-up-network-path">appareils des utilisateurs finaux</a>, les tests dynamiques de base sont déjà activés. Ignorez cette étape pour conserver les tests dynamiques de base. Effectuez cette étape uniquement si vous souhaitez des tests dynamiques complets, qui remplacent les tests dynamiques de base. </div> Remarque : les tests dynamiques complets peuvent entraîner des frais.

   ```yaml
   network_path:
     connections_monitoring:
       ## Enable network path collection for CNM connections. Required for dynamic tests.
       enabled: true
     collector:
       ## @param workers - integer - optional - default: 4
       ## Number of workers that can collect paths in parallel
       #
       # workers: <NUMBER OF WORKERS> # default 4

       # @param pathtest_interval - string - optional - default: "30m"
       # @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_INTERVAL - string - optional - default: "30m"
       # The `pathtest_interval` refers to the traceroute run interval for monitored connections.
       # pathtest_interval: "30m"

       # @param pathtest_ttl - string - optional - default: "70m"
       # @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_TTL - string - optional - default: "70m"
       # The `pathtest_ttl` refers to the duration (time-to-live) a connection will be monitored when it's not seen anymore.
       # The TTL is reset each time the connection is seen again.
       # pathtest_ttl: "70m"

       ## @param filters - list - optional
       ## Include or exclude specific domains or IP ranges from dynamic monitoring.
       ## Filters are applied sequentially, with later filters taking precedence.
       ## See the "Filter syntax" section for details and examples: https://docs.datadoghq.com/network_monitoring/network_path/setup/#filter-syntax
       #
       # filters:
       #   - match_domain: '*.example.com'
       #     type: exclude
       #   - match_ip: 10.0.0.0/8
       #     type: exclude
       #   - match_domain: 'api.datadoghq.com'
       #     type: include
   ```

3. Redémarrez l'Agent après avoir effectué ces modifications de configuration pour commencer à voir les chemins réseau.

[3]: https://github.com/DataDog/datadog-agent/blob/main/pkg/config/example/datadog-agent_darwin.yaml.example

{{% /tab %}}
{{% tab "Windows" %}}

L'Agent `v7.73+` est requis.

1. (Agent `v7.83` et versions antérieures) Activez le module `system-probe` traceroute dans `%ProgramData%\Datadog\system-probe.yaml` en ajoutant ce qui suit :

   ```yaml
   traceroute:
     enabled: true
   ```

2. Activez `network_path` pour surveiller les connexions CNM en créant ou en modifiant le fichier `%ProgramData%\Datadog\datadog.yaml` :

   <div class="alert alert-info">Sur les <a href="/infrastructure/end_user_device_monitoring/setup/windows/#set-up-network-path">appareils des utilisateurs finaux</a>, les tests dynamiques de base sont déjà activés. Ignorez cette étape pour conserver les tests dynamiques de base. Effectuez cette étape uniquement si vous souhaitez des tests dynamiques complets, qui remplacent les tests dynamiques de base.</div>
   
    Note: Full dynamic tests may incur charges.

   ```yaml
   network_path:
     connections_monitoring:
       enabled: true
     # collector:
       # workers: <NUMBER OF WORKERS> # default 4
   ```

   Pour des options de configuration supplémentaires, consultez le [fichier de configuration exemple][3] ou utilisez ce qui suit :

   ```yaml
   network_path:
     connections_monitoring:
       ## @param enabled - boolean - optional - default: false
       ## Enable network path collection for CNM connections. Required for dynamic tests.
       #
       enabled: true
     collector:
       ## @param workers - integer - optional - default: 4
       ## Number of workers that can collect paths in parallel
       #
       # workers: <NUMBER OF WORKERS> # default 4

       # @param pathtest_interval - string - optional - default: "30m"
       # @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_INTERVAL - string - optional - default: "30m"
       # The `pathtest_interval` refers to the traceroute run interval for monitored connections.
       # pathtest_interval: "30m"

       # @param pathtest_ttl - string - optional - default: "70m"
       # @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_TTL - string - optional - default: "70m"
       # The `pathtest_ttl` refers to the duration (time-to-live) a connection will be monitored when it's not seen anymore.
       # The TTL is reset each time the connection is seen again.
       # pathtest_ttl: "70m"

       ## @param filters - list - optional
       ## Include or exclude specific domains or IP ranges from dynamic monitoring.
       ## Filters are applied sequentially, with later filters taking precedence.
       ## See the "Filter syntax" section for details and examples: https://docs.datadoghq.com/network_monitoring/network_path/setup/#filter-syntax
       #
       # filters:
       #   - match_domain: '*.example.com'
       #     type: exclude
       #   - match_ip: 10.0.0.0/8
       #     type: exclude
       #   - match_domain: 'api.datadoghq.com'
       #     type: include
   ```

3. Redémarrez l'Agent après avoir effectué ces modifications de configuration pour commencer à voir les chemins réseau.

[3]: https://github.com/DataDog/datadog-agent/blob/main/pkg/config/example/datadog-agent_windows.yaml.example

{{% /tab %}}
{{% tab "Helm" %}}

L'Agent `v7.73+` et le chart Helm `v3.124.0+` sont requis. La configuration de filtres nécessite en outre l'Agent `v7.83.2+` et le chart Helm `v3.249.0+`.

Pour activer Network Path sur les nœuds Kubernetes Linux via Helm, ajoutez ce qui suit à votre fichier `values.yaml`.
Pour plus d'informations, consultez la [documentation du chart Helm Datadog][1] et la documentation pour [Kubernetes et Integrations][2].

```yaml
# Network Path filters require Agent v7.83.2+.
# agents:
#   image:
#     tag: "<AGENT_VERSION>"

datadog:
  ## Required with Agent versions earlier than v7.84, which don't enable the traceroute module automatically,
  ## and with Helm chart versions earlier than v3.263.0, which set this option to false by default.
  traceroute:
    enabled: true

  ## Enable Cloud Network Monitoring, which is required for dynamic tests.
  networkMonitoring:
    enabled: true

  networkPath:
    connectionsMonitoring:
      enabled: true

    ## @param collector - custom object - optional
    ## Configuration related to Network Path Collector.
    #
    # collector:
      ## @param workers - integer - optional - default: 4
      ## @env DD_NETWORK_PATH_COLLECTOR_WORKERS - integer - optional - default: 4
      ## The `workers` refers to the number of concurrent workers available for network path execution.
      #
      # workers: 4

      ## @param pathtestInterval - string - optional - default: 30m
      ## @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_INTERVAL - string - optional - default: 30m
      ## The `pathtestInterval` refers to the traceroute run interval for monitored connections.
      #
      # pathtestInterval: 30m

      ## @param pathtestTTL - string - optional - default: 70m
      ## @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_TTL - string - optional - default: 70m
      ## The `pathtestTTL` refers to the duration (time-to-live) a connection will be monitored when it's not seen anymore.
      ## The TTL is reset each time the connection is seen again.
      #
      # pathtestTTL: 70m

      ## @param filters - list - optional
      ## Include or exclude specific domains or IP ranges from dynamic monitoring.
      ## Filters are applied sequentially, with later filters taking precedence.
      ## See the "Filter syntax" section for details and examples: https://docs.datadoghq.com/network_monitoring/network_path/setup/#filter-syntax
      #
      # filters:
      #   - match_domain: '*.example.com'
      #     type: exclude
      #   - match_ip: 10.0.0.0/8
      #     type: exclude
      #   - match_domain: 'api.datadoghq.com'
      #     type: include
```
[1]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md
[2]: https://docs.datadoghq.com/fr/containers/kubernetes/integrations/?tab=helm#configuration


{{% /tab %}}
{{< /tabs >}}

#### Tests dynamiques de base {#basic-dynamic-tests}

##### Prérequis {#prerequisites-basic-dynamic-tests}
 - [CNM][1] est activé.
 - L'Agent `v7.84+` est installé.

Les tests dynamiques de base offrent une visibilité [Network Path][7] saut par saut sur vos connexions à fort trafic, sans configuration de destinations individuelles. Les tests dynamiques de base sont inclus avec CNM sans coût supplémentaire.

À partir de l'Agent `v7.86`, les tests dynamiques de base sont activés par défaut sur les hosts avec CNM. Sur l'Agent `v7.84` et `v7.85`, ou avec des versions de chart Helm antérieures à `v3.263.0`, activez les tests dynamiques de base comme décrit dans [Configuration](#setup-basic-dynamic-tests).

Chaque heure, chaque Agent sélectionne jusqu'à cinq de ses chemins à plus fort trafic et exécute un test Network Path sur chacun d'eux.

Les tests dynamiques de base offrent une couverture représentative de vos chemins les plus fréquentés, mais ne garantissent pas qu'une connexion spécifique soit testée. Pour une couverture plus large des chemins observés par CNM, utilisez les [tests dynamiques](#dynamic-tests).

##### Configuration {#setup-basic-dynamic-tests}

Sur l'Agent `v7.86+`, les tests dynamiques de base s'exécutent par défaut lorsque CNM est activé, sauf avec les versions du chart Helm antérieures à `v3.263.0` (voir l'onglet **Helm**). Sur l'Agent `v7.84` et `v7.85`, activez-les comme suit :

{{< tabs >}}
{{% tab "Linux" %}}

1. Ajoutez ce qui suit à `/etc/datadog-agent/datadog.yaml` :

   ```yaml
   network_path:
     connections_monitoring:
       basic_tests_enabled: true
   ```

1. Redémarrez l'Agent.

{{% /tab %}}
{{% tab "macOS" %}}

1. Ajoutez ce qui suit à `/opt/datadog-agent/etc/datadog.yaml` :

   ```yaml
   network_path:
     connections_monitoring:
       basic_tests_enabled: true
   ```

1. Redémarrez l'Agent.

{{% /tab %}}
{{% tab "Windows" %}}

1. Ajoutez ce qui suit à `%ProgramData%\Datadog\datadog.yaml` :

   ```yaml
   network_path:
     connections_monitoring:
       basic_tests_enabled: true
   ```

1. Redémarrez l'Agent.

{{% /tab %}}
{{% tab "Helm" %}}

L'Agent `v7.84+` et le chart Helm `v3.124.0+` sont requis. Avec l'Agent `v7.86+` et le chart Helm `v3.263.0+`, il vous suffit d'activer CNM.

Ajoutez ce qui suit à votre fichier `values.yaml`, puis mettez à niveau votre release Helm :

```yaml
datadog:
  ## Enable Cloud Network Monitoring, which is required for basic dynamic tests.
  networkMonitoring:
    enabled: true

  ## Required with Helm chart versions earlier than v3.263.0, which set this option to false
  ## by default and prevent the Agent from enabling the traceroute module automatically.
  traceroute:
    enabled: true

  ## Required with Agent v7.84 and v7.85 only. Agent v7.86+ enables basic dynamic tests by default.
  env:
    - name: DD_NETWORK_PATH_CONNECTIONS_MONITORING_BASIC_TESTS_ENABLED
      value: "true"
```

{{% /tab %}}
{{< /tabs >}}

##### Désactiver les tests dynamiques de base {#disable-basic-dynamic-tests}

Définissez `basic_tests_enabled` sur `false` dans `datadog.yaml`, puis redémarrez l'Agent :

```yaml
network_path:
  connections_monitoring:
    basic_tests_enabled: false
```

Pour Helm ou d'autres Agents conteneurisés, définissez la variable d'environnement `DD_NETWORK_PATH_CONNECTIONS_MONITORING_BASIC_TESTS_ENABLED` sur `"false"`. Par exemple, avec Helm, ajoutez ce qui suit à votre fichier `values.yaml`, puis mettez à niveau votre release Helm :

```yaml
datadog:
  env:
    - name: DD_NETWORK_PATH_CONNECTIONS_MONITORING_BASIC_TESTS_ENABLED
      value: "false"
```

##### Voir les résultats {#view-results}

Environ cinq minutes après le redémarrage de l'Agent, ouvrez [Network Path][4] et filtrez par `test_run_type:dynamic`. Ce filtre affiche les chemins de tous les tests dynamiques, y compris les tests dynamiques standard et Dynamic Tests for NetFlow.

Les tests dynamiques de base sélectionnent uniquement les destinations autorisées par vos [filtres][8].

##### Dépannage {#troubleshooting-basic-dynamic-tests}

Si aucun chemin avec `test_run_type:dynamic` n'apparaît dans [Network Path][4], vérifiez les points suivants :

 - Les [prérequis](#prerequisites-basic-dynamic-tests) sont remplis et au moins cinq minutes se sont écoulées depuis le redémarrage de l'Agent.
 - `basic_tests_enabled` est défini sur `true`. Il est défini par défaut sur `true` sur l'Agent `v7.86+`. Sur l'Agent `v7.84` et `v7.85`, définissez-le explicitement.
 - CNM affiche les connexions depuis le host sur la page [CNM Analytics][9].
 - `traceroute.enabled` n'est pas défini sur `false` dans `system-probe.yaml`. Sur l'Agent `v7.86+`, les tests dynamiques de base ne s'exécutent pas lorsque `traceroute.enabled` est défini sur `false`, et l'Agent journalise `Network Path basic dynamic tests are disabled because system-probe traceroute is explicitly disabled`. Pour les versions de chart Helm antérieures à `v3.263.0`, définissez `datadog.traceroute.enabled` sur `true`.
 - Le host a des connexions sortantes vers des destinations avec un nom de domaine. Par défaut, les tests dynamiques ignorent les destinations sans nom de domaine. Pour inclure ces destinations, définissez `network_path.collector.monitor_ip_without_domain` sur `true`.
 - Vos [filtres][8] n'excluent pas les destinations que vous vous attendez à voir.

### Tests dynamiques pour NetFlow (expérimental) {#dynamic-tests-for-netflow-experimental}

<div class="alert alert-info">Les tests dynamiques pour NetFlow sont expérimentaux et nécessitent l'Agent <code>v7.81+</code>. Pour activer cette fonctionnalité, contactez le support Datadog ou votre équipe de compte.</div>

Configurez les tests dynamiques pour NetFlow afin d'exécuter des tests Network Path depuis le host de l'Agent vers les adresses IP de destination observées dans les enregistrements NetFlow. Les tests dynamiques pour NetFlow ne nécessitent pas [Cloud Network Monitoring][1] ou `network_path.connections_monitoring.enabled`.

Les tests dynamiques pour NetFlow s'exécutent depuis le Datadog Agent qui collecte le trafic NetFlow. Ils ne s'exécutent pas depuis l'exportateur NetFlow, le routeur ou la source de flux d'origine. Déployez l'Agent suffisamment près des sources de flux observées pour que les traceroutes depuis cet Agent représentent les chemins que vous souhaitez étudier.

**Prérequis** :

- [NetFlow Monitoring][6] doit être configuré et recevoir des flux.
- L'Agent `v7.81+` est requis.

{{< tabs >}}
{{% tab "Linux" %}}

1. Activez le module `system-probe` traceroute dans `/etc/datadog-agent/system-probe.yaml` en ajoutant ce qui suit :

   ```yaml
   traceroute:
     enabled: true
   ```

2. Activez les tests dynamiques pour NetFlow dans `/etc/datadog-agent/datadog.yaml` :

   ```yaml
   network_path:
     netflow_monitoring:
       enabled: true
     collector:
       monitor_ip_without_domain: true
   ```

   `monitor_ip_without_domain: true` est requis car les tests dynamiques pour NetFlow ciblent les adresses IP de destination observées et le collecteur de Network Path ignore les cibles IP uniquement par défaut.

3. Redémarrez l'Agent après avoir effectué ces modifications de configuration.

{{% /tab %}}
{{% tab "Windows" %}}

1. Activez le module `system-probe` traceroute dans `%ProgramData%\Datadog\system-probe.yaml` en ajoutant ce qui suit :

   ```yaml
   traceroute:
     enabled: true
   ```

2. Activez les tests dynamiques pour NetFlow dans `%ProgramData%\Datadog\datadog.yaml` :

   ```yaml
   network_path:
     netflow_monitoring:
       enabled: true
     collector:
       monitor_ip_without_domain: true
   ```

   `monitor_ip_without_domain: true` est requis car les tests dynamiques pour NetFlow ciblent les adresses IP de destination observées et le collecteur de Network Path ignore les cibles IP uniquement par défaut.

3. Redémarrez l'Agent après avoir effectué ces modifications de configuration.

{{% /tab %}}
{{< /tabs >}}

Une fois que l'Agent a rapporté les chemins, ouvrez l'interface utilisateur [Network Path][4] et filtrez par `origin:netflow` pour afficher les chemins générés à partir du trafic NetFlow.

### Syntaxe de filtre {#filter-syntax}

Configurez des filtres pour inclure ou exclure des domaines et des adresses IP, vous permettant de :

- Réduire la surcharge de surveillance pour les réseaux internes
- Se concentrer sur les modèles de trafic externe
- Exclure les plages d'infrastructure connues qui ne nécessitent pas de surveillance

La même liste `network_path.collector.filters` s'applique aux tests dynamiques et aux tests dynamiques pour NetFlow. Pour les tests dynamiques pour NetFlow, utilisez les filtres `match_ip` car les tests dynamiques pour NetFlow ciblent les adresses IP de destination observées.

Pour la configuration Helm, ajoutez la même liste de filtres à `datadog.networkPath.collector.filters` dans `values.yaml`.

Pour inclure ou exclure des domaines ou des plages IP spécifiques des tests dynamiques, ajoutez ce qui suit à votre fichier `/etc/datadog-agent/datadog.yaml` :

```yaml
network_path:
  collector:
    filters:
      # exclude single domain
      - match_domain: 'api.slack.com'
        type: exclude

      # exclude domain using `*` wildcard
      - match_domain: '*.datadoghq.com'
        type: exclude
      - match_domain: '*.zoom.us'
        match_domain_strategy: wildcard      # use simple wildcard matching (wildcard matching is the default)
        type: exclude

      # exclude single IP or using CIDR notation
      - match_ip: 10.10.10.10
        type: exclude
      - match_ip: 10.20.0.0/24
        type: exclude

      # exclude using regex
      - match_domain: '.*\.zoom\.us'
        match_domain_strategy: regex         # use regex matching strategy
        type: exclude

      # include
      - match_domain: 'api.datadoghq.com'
        type: include
```

**Note** :
Les filtres sont appliqués séquentiellement, les filtres ultérieurs ayant priorité sur les précédents.

Par exemple, tous les domaines correspondant à `*.datadoghq.com` sont ignorés, à l'exception de `api.datadoghq.com`.

```yaml
network_path:
  collector:
    filters:
      - match_domain: '*.datadoghq.com'
        type: exclude
      - match_domain: 'api.datadoghq.com'
        type: include
```

### Résolution de l'adresse IP publique source {#source-public-ip-resolution}

<div class="alert alert-info">La résolution de l'adresse IP publique source est disponible dans l'Agent v7.75+.</div>

Network Path résout l'adresse IP publique du host source pour fournir une visualisation précise du chemin pour le trafic à destination d'Internet. L'Agent contacte des services externes de check d'IP via HTTPS pour déterminer l'adresse IP publique du host.

Cette fonctionnalité **n'est pas requise** pour le fonctionnement de Network Path. Si ces services sont inaccessibles, Network Path continue de fonctionner normalement, mais l'adresse IP publique source n'est pas résolue et les visualisations de chemin n'affichent pas les métadonnées de l'IP source.

Si votre réseau restreint le trafic sortant et que vous souhaitez une résolution de l'adresse IP publique source, ajoutez les URL suivantes à la liste d'autorisation de votre pare-feu (Agent `v7.86+`) :

| URL | Fournisseur |
|-----|----------|
| `https://checkip.amazonaws.com` | Amazon |
| `https://whatismyip.akamai.com` | Akamai |
| `https://icanhazip.com` | Cloudflare |

L'Agent essaie chaque service dans l'ordre et utilise la première réponse réussie. Toutes les requêtes sont effectuées via HTTPS (port 443).

Les versions de l'Agent `v7.75` à `v7.85` utilisent une liste différente, dans cet ordre : `https://icanhazip.com`, `https://ipinfo.io/ip`, `https://checkip.amazonaws.com`, `https://api.ipify.org`, `https://whatismyip.akamai.com`.

Dans l'Agent `v7.82+`, vous pouvez désactiver la résolution de l'adresse IP publique source. Les tests continuent de s'exécuter et les chemins sont toujours collectés, sans l'adresse IP publique source ni les détails de l'emplacement et du fournisseur réseau de la source.

- Pour les [tests dynamiques](#dynamic-tests) (standard et de base) et les [Dynamic Tests for NetFlow](#dynamic-tests-for-netflow-experimental), définissez ce qui suit dans `datadog.yaml`, ou définissez la variable d'environnement `DD_NETWORK_PATH_COLLECTOR_DISABLE_SOURCE_PUBLIC_IP_COLLECTION` sur `"true"` :

  ```yaml
  network_path:
    collector:
      disable_source_public_ip_collection: true
  ```

- Pour les [tests planifiés](#scheduled-tests), définissez `disable_source_public_ip_collection: true` dans la section `init_config` de `conf.d/network_path.d/conf.yaml` pour l'appliquer à toutes les instances, ou dans une instance individuelle.

## Dépannage {#troubleshooting}

Utilisez les directives suivantes pour résoudre les problèmes liés à Network Path. Si vous avez besoin d'aide supplémentaire, contactez le [support Datadog][3].

### Aucune donnée Network Path dans l'interface utilisateur {#no-network-path-data-in-the-ui}

Si aucune donnée n'apparaît dans l'interface utilisateur [Network Path][4], il est possible que la fonctionnalité ne soit pas entièrement activée. Network Path nécessite les éléments suivants :

1. Le module traceroute doit être activé. Sur l'Agent `v7.84+`, l'Agent l'active automatiquement pour les tests dynamiques et les tests dynamiques de base, sauf si `traceroute.enabled` est défini sur `false`. Sinon, ajoutez ce qui suit à votre fichier `system-probe.yaml` (pour Helm, définissez `datadog.traceroute.enabled: true`) :

   ```yaml
   traceroute:
     enabled: true
   ```

2. Au moins une fonctionnalité Network Path doit être active, telle que :

   - [Tests planifiés](#scheduled-tests) configurés via le fichier `conf.d/network_path.d`.
   - [Tests dynamiques](#dynamic-tests) configurés en activant à la fois `network_path.connections_monitoring.enabled` et [Cloud Network Monitoring][1].
   - [Tests dynamiques pour NetFlow](#dynamic-tests-for-netflow-experimental) configurés en activant `network_path.netflow_monitoring.enabled` et [NetFlow Monitoring][6].

### Aucune donnée de tests dynamiques pour NetFlow dans l'interface utilisateur {#no-dynamic-tests-for-netflow-data-in-the-ui}

Si aucun chemin avec `origin:netflow` n'apparaît dans l'interface utilisateur [Network Path][4], vérifiez les points suivants :

1. L'Agent est en version `7.81+`.
2. [NetFlow Monitoring][6] est activé et reçoit des flux.
3. Le module traceroute est activé dans `system-probe.yaml`.
4. `network_path.netflow_monitoring.enabled` et `network_path.collector.monitor_ip_without_domain` sont définis sur `true` dans `datadog.yaml`.
5. Votre configuration `network_path.collector.filters` n'exclut pas les adresses IP de destination que vous prévoyez de surveiller.

Les tests dynamiques pour NetFlow ignorent automatiquement les enregistrements NetFlow dont l'adresse IP source est attribuée au host de l'Agent avant que les filtres de destination ne soient évalués. Cela empêche les boucles d'auto-planification et constitue un comportement attendu. Pour les cas de NAT ou d'alias où le trafic provenant de l'Agent apparaît à partir d'une autre adresse IP source, utilisez `network_path.collector.source_excludes` pour exclure ces adresses IP sources.

Filtrez ensuite l'interface utilisateur Network Path pour `origin:netflow`.

### Erreur : code d'état : 404 {#error-status-code-404}

Si vous rencontrez une erreur telle que la suivante :

   ```text
   Error: failed to trace path: traceroute request failed: Probe Path <path>, url: <url>, status code: 404
   ```

   - Ceci indique que le module traceroute n'est pas activé. Assurez-vous que le module traceroute est activé dans votre fichier `system-probe.yaml`.



## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/network_monitoring/cloud_network_monitoring/setup/
[2]: /fr/agent/configuration/proxy/?tab=linux
[3]: /fr/help
[4]: https://app.datadoghq.com/network/path
[5]: https://github.com/DataDog/datadog-agent/blob/main/cmd/agent/dist/conf.d/network_path.d/conf.yaml.example
[6]: /fr/network_monitoring/netflow/
[7]: /fr/network_monitoring/network_path/
[8]: /fr/network_monitoring/network_path/setup/#filter-syntax
[9]: https://app.datadoghq.com/network
[15]: /fr/synthetics/network_path_tests/
[16]: /fr/remote_configuration/
[17]: /fr/remote_configuration/#enable-remote-configuration