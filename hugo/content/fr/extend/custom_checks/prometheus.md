---
aliases:
- /fr/developers/openmetrics/
- /fr/developers/prometheus/
- /fr/developers/custom_checks/prometheus/
further_reading:
- link: /agent/kubernetes/prometheus
  tag: Documentation
  text: Configurer un check OpenMetrics
- link: /extend/custom_checks/write_agent_check/
  tag: Documentation
  text: Écrire un check personnalisé
- link: /extend/integrations/
  tag: Documentation
  text: Introduction aux Integrations basées sur l'Agent
title: Check personnalisé OpenMetrics
---
## Présentation {#overview}

Cette page approfondit l'interface `OpenMetricsBaseCheckV2` pour une utilisation plus avancée, notamment avec un exemple de check simple qui collecte des métriques de durée et des événements de statut depuis [Kong][1]. Pour plus de détails sur la configuration d'un check OpenMetrics de base, consultez [Collecte des métriques Kubernetes Prometheus et OpenMetrics][2].

**Remarque** : `OpenMetricsBaseCheckV2` est disponible dans l'Agent v`7.26.x`+ et nécessite Python 3.

<div class="alert alert-info">
Si vous recherchez l'implémentation héritée ou <code>OpenMetricsBaseCheck</code> le guide du check personnalisé de l'interface, consultez <a href="https://docs.datadoghq.com/extend/faq/legacy-openmetrics/">Check OpenMetrics personnalisé hérité</a>.
</div>

## Utilisation avancée : interface du check OpenMetrics {#advanced-usage-openmetrics-check-interface}

Si vous avez des besoins plus avancés que ceux couverts par le check générique, comme le prétraitement des métriques, vous pouvez écrire un `OpenMetricsBaseCheckV2` personnalisé. Il s'agit de la [classe de base][3] du check générique, qui fournit une structure et des outils d'aide pour collecter des métriques, des événements et des checks de service exposés via Prometheus. La configuration minimale des checks basés sur cette classe comprend :

- La création d'une instance par défaut avec le mappage `namespace` et `metrics`.
- L'implémentation de la méthode `check()` ET/OU :
- La création d'une méthode nommée d'après la métrique OpenMetric traitée (voir `self.prometheus_metric_name`).

Consultez cet [exemple dans l'intégration Kong][4] où la valeur de la métrique Prometheus `kong_upstream_target_health` est utilisée comme check de service.

## Écrire un check OpenMetrics personnalisé {#writing-a-custom-openmetrics-check}

Voici un exemple simple d'écriture d'un check Kong pour illustrer l'utilisation de la classe `OpenMetricsBaseCheckV2`. L'exemple ci-dessous reproduit la fonctionnalité du check OpenMetrics générique suivant :

```yaml
instances:
  - openmetrics_endpoint: http://localhost:8001/status/
    namespace: "kong"
    metrics:
      - kong_bandwidth: bandwidth
      - kong_http_consumer_status: http.consumer.status
      - kong_http_status: http.status
      - kong_latency:
          name: latency
          type: counter
      - kong_memory_lua_shared_dict_bytes: memory.lua.shared_dict.bytes
      - kong_memory_lua_shared_dict_total_bytes: memory.lua.shared_dict.total_bytes
      - kong_nginx_http_current_connections: nginx.http.current_connections
      - kong_nginx_stream_current_connections: nginx.stream.current_connections
      - kong_stream_status: stream.status
```

### Configuration {#configuration}

<div class="alert alert-danger">
Les noms des fichiers de configuration et de check doivent correspondre. Si votre check s'appelle <code>mycheck.py</code> votre fichier de configuration <em>doit</em> être nommé <code>mycheck.yaml</code>.
</div>

La configuration d'un check OpenMetrics est presque identique à celle d'un [check de l'Agent][5] classique. La principale différence consiste à inclure la variable `openmetrics_endpoint` dans votre fichier `check.yaml`. Ceci va dans `conf.d/kong.yaml` :

```yaml
init_config:

instances:
    # URL of the Prometheus metrics endpoint
  - openmetrics_endpoint: http://localhost:8001/status/
```

### Écrire le check {#writing-the-check}

Tous les checks OpenMetrics héritent de la [classe `OpenMetricsBaseCheckV2`][6] :

```python
from datadog_checks.base import OpenMetricsBaseCheckV2

class KongCheck(OpenMetricsBaseCheckV2):
```

## Définir l'espace de noms de l'intégration {#define-the-integration-namespace}

La valeur de `__NAMESPACE__` servira de préfixe à toutes les métriques et à tous les checks de service collectés par cette intégration.

```python
from datadog_checks.base import OpenMetricsBaseCheckV2

class KongCheck(OpenMetricsBaseCheckV2):
    __NAMESPACE__ = "kong"

```

#### Définir un mappage de métriques {#define-a-metrics-mapping}

Le mappage [metrics][7] vous permet de renommer la métrique et de remplacer son type natif.

```python
from datadog_checks.base import OpenMetricsBaseCheckV2

class KongCheck(OpenMetricsBaseCheckV2):
    __NAMESPACE__ = "kong"

    def __init__(self, name, init_config, instances):
        super(KongCheck, self).__init__(name, init_config, instances)

        self.metrics_map =  {
            'kong_bandwidth': 'bandwidth',
            'kong_http_consumer_status': 'http.consumer.status',
            'kong_http_status': 'http.status',
            'kong_latency': {
                'name': 'latency',
                'type': 'counter',
            },
            'kong_memory_lua_shared_dict_bytes': 'memory.lua.shared_dict.bytes',
            'kong_memory_lua_shared_dict_total_bytes': 'memory.lua.shared_dict.total_bytes',
            'kong_nginx_http_current_connections': 'nginx.http.current_connections',
            'kong_nginx_stream_current_connections': 'nginx.stream.current_connections',
            'kong_stream_status': 'stream.status',
        }
```

#### Définir une instance par défaut {#define-a-default-instance}

Une instance par défaut est la configuration de base utilisée pour le check. L'instance par défaut doit remplacer `metrics` et `openmetrics_endpoint`.
[Remplacez][8] le `get_default_config` dans OpenMetricsBaseCheckV2 par votre instance par défaut.

```python
from datadog_checks.base import OpenMetricsBaseCheckV2

class KongCheck(OpenMetricsBaseCheckV2):
    __NAMESPACE__ = "kong"

    def __init__(self, name, init_config, instances):
        super(KongCheck, self).__init__(name, init_config, instances)

        self.metrics_map = {
            'kong_bandwidth': 'bandwidth',
            'kong_http_consumer_status': 'http.consumer.status',
            'kong_http_status': 'http.status',
            'kong_latency': {
                'name': 'latency',
                'type': 'counter',
            },
            'kong_memory_lua_shared_dict_bytes': 'memory.lua.shared_dict.bytes',
            'kong_memory_lua_shared_dict_total_bytes': 'memory.lua.shared_dict.total_bytes',
            'kong_nginx_http_current_connections': 'nginx.http.current_connections',
            'kong_nginx_stream_current_connections': 'nginx.stream.current_connections',
            'kong_stream_status': 'stream.status',
        }

      def get_default_config(self):
            return {'metrics': self.metrics_map}
```


#### Implémenter la méthode du check {#implementing-the-check-method}

Si vous souhaitez implémenter des fonctionnalités supplémentaires, remplacez la fonction `check()`.

Depuis `instance`, utilisez `endpoint`, l'endpoint de métriques Prometheus ou OpenMetrics à interroger pour collecter les métriques :

```python
def check(self, instance):
    endpoint = instance.get('openmetrics_endpoint')
```


##### Exceptions {#exceptions}

Si un check ne peut pas s'exécuter en raison d'une configuration incorrecte, d'une erreur de programmation ou parce qu'il n'a pas pu collecter de métriques, il doit lever une exception explicite. Cette exception est consignée et affichée dans la [commande status][9] de l'Agent pour le débogage. Par exemple :

    $ sudo /etc/init.d/datadog-agent info

      Checks
      ======

        my_custom_check
        ---------------
          - instance #0 [ERROR]: Unable to find openmetrics_endpoint in config file.
          - Collected 0 metrics & 0 events

Améliorez votre méthode `check()` avec `ConfigurationError` :

```python
from datadog_checks.base import ConfigurationError

def check(self, instance):
    endpoint = instance.get('openmetrics_endpoint')
    if endpoint is None:
        raise ConfigurationError("Unable to find openmetrics_endpoint in config file.")
```

Ensuite, dès que vous disposez de données, videz-les :

```python

def check(self, instance):
    endpoint = instance.get('openmetrics_endpoint')
    if endpoint is None:
        raise ConfigurationError("Unable to find openmetrics_endpoint in config file.")

    super().check(instance)
```

### Assembler le tout {#putting-it-all-together}

```python
from datadog_checks.base import OpenMetricsBaseCheckV2
from datadog_checks.base import ConfigurationError

class KongCheck(OpenMetricsBaseCheckV2):
    __NAMESPACE__ = "kong"

    def __init__(self, name, init_config, instances):
        super(KongCheck, self).__init__(name, init_config, instances)

        self.metrics_map = {
            'kong_bandwidth': 'bandwidth',
            'kong_http_consumer_status': 'http.consumer.status',
            'kong_http_status': 'http.status',
            'kong_latency': {
                'name': 'latency',
                'type': 'counter',
            },
            'kong_memory_lua_shared_dict_bytes': 'memory.lua.shared_dict.bytes',
            'kong_memory_lua_shared_dict_total_bytes': 'memory.lua.shared_dict.total_bytes',
            'kong_nginx_http_current_connections': 'nginx.http.current_connections',
            'kong_nginx_stream_current_connections': 'nginx.stream.current_connections',
            'kong_stream_status': 'stream.status',
        }

      def get_default_config(self):
            return {'metrics': self.metrics_map}

      def check(self, instance):
          endpoint = instance.get('openmetrics_endpoint')
          if endpoint is None:
              raise ConfigurationError("Unable to find openmetrics_endpoint in config file.")

          super().check(instance)

```

## Aller plus loin {#going-further}

Pour en savoir plus sur les intégrations de base Prometheus et OpenMetrics, consultez la [documentation développeur][10] des intégrations.

Pour voir toutes les options de configuration disponibles dans OpenMetrics, consultez le [conf.yaml.example][11].
Vous pouvez améliorer votre check OpenMetrics en incluant des valeurs par défaut pour des options de configuration supplémentaires :

`exclude_metrics`
: Certaines métriques sont ignorées car elles sont en double ou introduisent une cardinalité élevée. Les métriques incluses dans cette liste sont ignorées silencieusement, sans ligne de débogage `Unable to handle metric` dans les logs.
Afin d'exclure toutes les métriques sauf celles correspondant à un filtre spécifique, vous pouvez utiliser une expression régulière avec anticipation négative comme: ` - ^(?!foo).*$`

`share_labels`
: Si le mappage `share_labels` est fourni, le mappage permet le partage d'étiquettes entre plusieurs métriques. Les clés représentent les
métriques exposées à partir desquelles partager des étiquettes, et les valeurs sont des mappages qui configurent le comportement de partage. Chaque mappage doit avoir au moins l'une des clés suivantes : `labels`, `match` ou `values`.

`exclude_labels`
: `exclude_labels` est un tableau d'étiquettes à exclure. Ces étiquettes ne sont pas ajoutées en tant que tags lors de la soumission de la métrique.

  L'exclusion d'une étiquette réduit le nombre de combinaisons de tags distinctes, mais le check ne combine pas les échantillons. Si au moins deux échantillons d'une métrique possèdent les mêmes tags après exclusion, l'Agent les traite comme une seule série temporelle. Pour une jauge, l'Agent ne conserve que la dernière valeur. Pour un compteur, la valeur rapportée peut être erronée. Excluez uniquement les étiquettes qui ne séparent pas les échantillons que vous devez conserver séparément.

  L'exclusion d'étiquettes ne réduit pas le nombre total par rapport à la limite de `max_returned_metrics` (2 000 par défaut). Le check compte chaque échantillon de jauge et de compteur qu'il soumet, même lorsque les tags se répètent.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/integrations-core/blob/master/kube_dns/datadog_checks/kube_dns/kube_dns.py
[2]: /fr/agent/kubernetes/prometheus/
[3]: https://github.com/DataDog/integrations-core/tree/master/datadog_checks_base/datadog_checks/base/checks/openmetrics/v2
[4]: https://github.com/DataDog/integrations-core/blob/459e8c12a9c828a0b3faff59df69c2e1f083309c/kong/datadog_checks/kong/check.py#L22-L45
[5]: /fr/extend/integrations/
[6]: https://github.com/DataDog/integrations-core/tree/master/datadog_checks_base/datadog_checks/base/checks/openmetrics/v2/base.py
[7]: https://github.com/DataDog/integrations-core/blob/459e8c12a9c828a0b3faff59df69c2e1f083309c/openmetrics/datadog_checks/openmetrics/data/conf.yaml.example#L65-L104
[8]: https://github.com/DataDog/integrations-core/blob/459e8c12a9c828a0b3faff59df69c2e1f083309c/datadog_checks_base/datadog_checks/base/checks/openmetrics/v2/base.py#L86-L87
[9]: /fr/agent/configuration/agent-commands/?tab=agentv6v7#agent-status-and-information
[10]: https://datadoghq.dev/integrations-core/base/openmetrics/
[11]: https://github.com/DataDog/integrations-core/blob/master/openmetrics/datadog_checks/openmetrics/data/conf.yaml.example