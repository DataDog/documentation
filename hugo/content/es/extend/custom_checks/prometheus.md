---
aliases:
- /es/developers/openmetrics/
- /es/developers/prometheus/
- /es/developers/custom_checks/prometheus/
further_reading:
- link: /agent/kubernetes/prometheus
  tag: Documentación
  text: Configuración de una verificación de OpenMetrics
- link: /extend/custom_checks/write_agent_check/
  tag: Documentación
  text: Escribir una verificación personalizada
- link: /extend/integrations/
  tag: Documentación
  text: Introducción a Integrations basadas en el Agent
title: Verificación personalizada de OpenMetrics
---
## Descripción general {#overview}

Esta página profundiza en la interfaz `OpenMetricsBaseCheckV2` para un uso más avanzado, incluyendo un ejemplo de una verificación simple que recopila métricas de tiempo y eventos de estado de [Kong][1]. Para obtener detalles sobre la configuración de una verificación de OpenMetrics básica, consulte [Recopilación de métricas de Kubernetes Prometheus y OpenMetrics][2].

**Nota**: `OpenMetricsBaseCheckV2` está disponible en el Agent v`7.26.x`+ y requiere Python 3.

<div class="alert alert-info">
Si busca la implementación heredada o <code>OpenMetricsBaseCheck</code> la guía de verificación personalizada de la interfaz, consulte <a href="https://docs.datadoghq.com/extend/faq/legacy-openmetrics/">Verificación personalizada heredada de OpenMetrics</a>.
</div>

## Uso avanzado: interfaz de verificación de OpenMetrics {#advanced-usage-openmetrics-check-interface}

Si tiene necesidades más avanzadas que la verificación genérica, como el preprocesamiento de métricas, puede escribir una `OpenMetricsBaseCheckV2` personalizada. Es la [clase base][3] de la verificación genérica y proporciona una estructura y algunas funciones auxiliares para recopilar métricas, eventos y verificaciones de servicio expuestos con Prometheus. La configuración mínima para las verificaciones basadas en esta clase incluye:

- Creación de una instancia predeterminada con mapeo de `namespace` y `metrics`.
- Implementación del método `check()` y/o:
- Creación de un método con el nombre de la métrica de OpenMetric gestionada (consulte `self.prometheus_metric_name`).

Consulte este [ejemplo en la integración de Kong][4] donde el valor de la métrica de Prometheus `kong_upstream_target_health` se utiliza como verificación de servicio.

## Cómo escribir una verificación personalizada de OpenMetrics {#writing-a-custom-openmetrics-check}

Este es un ejemplo sencillo de cómo escribir una verificación de Kong para ilustrar el uso de la clase `OpenMetricsBaseCheckV2`. El siguiente ejemplo replica la funcionalidad de la siguiente verificación genérica de OpenMetrics:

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

### Configuración {#configuration}

<div class="alert alert-danger">
Los nombres de los archivos de configuración y de verificación deben coincidir. Si su verificación se llama <code>mycheck.py</code> su archivo de configuración <em>debe</em> llamarse <code>mycheck.yaml</code>.
</div>

La configuración para una verificación de OpenMetrics es casi igual a la de una [verificación del Agent][5] normal. La diferencia principal es incluir la variable `openmetrics_endpoint` en su archivo `check.yaml`. Esto va en `conf.d/kong.yaml`:

```yaml
init_config:

instances:
    # URL of the Prometheus metrics endpoint
  - openmetrics_endpoint: http://localhost:8001/status/
```

### Escribir la verificación {#writing-the-check}

Todas las verificaciones de OpenMetrics heredan de la clase [`OpenMetricsBaseCheckV2`][6]:

```python
from datadog_checks.base import OpenMetricsBaseCheckV2

class KongCheck(OpenMetricsBaseCheckV2):
```

## Definir el espacio de nombres de la integración {#define-the-integration-namespace}

El valor de `__NAMESPACE__` se antepondrá a todas las métricas y verificaciones de servicio recopiladas por esta integración.

```python
from datadog_checks.base import OpenMetricsBaseCheckV2

class KongCheck(OpenMetricsBaseCheckV2):
    __NAMESPACE__ = "kong"

```

#### Definir un mapeo de métricas {#define-a-metrics-mapping}

El mapeo de [métricas][7] le permite cambiar el nombre de la métrica y reemplazar el tipo de métrica nativo.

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

#### Definir una instancia predeterminada {#define-a-default-instance}

Una instancia predeterminada es la configuración básica utilizada para la verificación. La instancia predeterminada debe sobrescribir `metrics` y `openmetrics_endpoint`.
[Sobrescriba][8] el `get_default_config` en OpenMetricsBaseCheckV2 con su instancia predeterminada.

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


#### Implementar el método de verificación {#implementing-the-check-method}

Si desea implementar funciones adicionales, sobrescriba la función `check()`.

Desde `instance`, use `endpoint`, que es el punto de conexión de métricas de Prometheus u OpenMetrics desde el que se consultan las métricas:

```python
def check(self, instance):
    endpoint = instance.get('openmetrics_endpoint')
```


##### Excepciones {#exceptions}

Si una verificación no puede ejecutarse debido a una configuración incorrecta, un error de programación o porque no pudo recopilar ninguna métrica, debe generar una excepción con un mensaje claro. Esta excepción se registra y se muestra en el [comando de estado][9] del Agent para la depuración. Por ejemplo:

    $ sudo /etc/init.d/datadog-agent info

      Checks
      ======

        my_custom_check
        ---------------
          - instance #0 [ERROR]: Unable to find openmetrics_endpoint in config file.
          - Collected 0 metrics & 0 events

Mejore su método `check()` con `ConfigurationError`:

```python
from datadog_checks.base import ConfigurationError

def check(self, instance):
    endpoint = instance.get('openmetrics_endpoint')
    if endpoint is None:
        raise ConfigurationError("Unable to find openmetrics_endpoint in config file.")
```

Luego, tan pronto como tenga datos disponibles, vacíe:

```python

def check(self, instance):
    endpoint = instance.get('openmetrics_endpoint')
    if endpoint is None:
        raise ConfigurationError("Unable to find openmetrics_endpoint in config file.")

    super().check(instance)
```

### Cómo reunir todo {#putting-it-all-together}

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

## Para profundizar {#going-further}

Para leer más sobre las integraciones base de Prometheus y OpenMetrics, consulte la [documentación para desarrolladores][10] de integraciones.

Para ver todas las opciones de configuración disponibles en OpenMetrics, consulte el [conf.yaml.example][11].
Puede mejorar su verificación de OpenMetrics incluyendo valores predeterminados para opciones de configuración adicionales:

`exclude_metrics`
: Algunas métricas se ignoran porque están duplicadas o introducen una cardinalidad alta. Las métricas incluidas en esta lista se omiten sin generar una línea de depuración `Unable to handle metric` en los registros.
Para excluir todas las métricas excepto las que coinciden con un filtro específico, puede usar una expresión regular con anticipación negativa como: ` - ^(?!foo).*$`

`share_labels`
: Si se proporciona el mapeo `share_labels`, el mapeo permite compartir etiquetas entre múltiples métricas. Las claves representan las
métricas expuestas desde las cuales compartir etiquetas, y los valores son mapeos que configuran el comportamiento de uso compartido. Cada mapeo debe tener al menos una de las siguientes claves: `labels`, `match` o `values`.

`exclude_labels`
: `exclude_labels` es un arreglo de etiquetas para excluir. Esas etiquetas no se agregan como etiquetas al enviar la métrica.

  Excluir una etiqueta reduce la cantidad de combinaciones de etiquetas distintas, pero la verificación no combina las muestras. Si dos o más muestras de una métrica tienen las mismas etiquetas después de la exclusión, el Agent las trata como una serie temporal. Para un gauge, el Agent solo conserva el último valor. Para un contador, el valor reportado puede ser incorrecto. Excluya solo las etiquetas que no separan las muestras que necesita mantener separadas.

  Excluir etiquetas no reduce la cantidad de muestras contabilizadas para el límite de `max_returned_metrics` (2000 de forma predeterminada). La verificación cuenta cada muestra de gauge y de contador que envía, incluso cuando las etiquetas se repiten.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/integrations-core/blob/master/kube_dns/datadog_checks/kube_dns/kube_dns.py
[2]: /es/agent/kubernetes/prometheus/
[3]: https://github.com/DataDog/integrations-core/tree/master/datadog_checks_base/datadog_checks/base/checks/openmetrics/v2
[4]: https://github.com/DataDog/integrations-core/blob/459e8c12a9c828a0b3faff59df69c2e1f083309c/kong/datadog_checks/kong/check.py#L22-L45
[5]: /es/extend/integrations/
[6]: https://github.com/DataDog/integrations-core/tree/master/datadog_checks_base/datadog_checks/base/checks/openmetrics/v2/base.py
[7]: https://github.com/DataDog/integrations-core/blob/459e8c12a9c828a0b3faff59df69c2e1f083309c/openmetrics/datadog_checks/openmetrics/data/conf.yaml.example#L65-L104
[8]: https://github.com/DataDog/integrations-core/blob/459e8c12a9c828a0b3faff59df69c2e1f083309c/datadog_checks_base/datadog_checks/base/checks/openmetrics/v2/base.py#L86-L87
[9]: /es/agent/configuration/agent-commands/?tab=agentv6v7#agent-status-and-information
[10]: https://datadoghq.dev/integrations-core/base/openmetrics/
[11]: https://github.com/DataDog/integrations-core/blob/master/openmetrics/datadog_checks/openmetrics/data/conf.yaml.example