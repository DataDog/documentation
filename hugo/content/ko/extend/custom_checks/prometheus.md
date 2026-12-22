---
aliases:
- /ko/developers/openmetrics/
- /ko/developers/prometheus/
- /ko/developers/custom_checks/prometheus/
further_reading:
- link: /agent/kubernetes/prometheus
  tag: Documentation
  text: OpenMetrics 검사 구성
- link: /extend/custom_checks/write_agent_check/
  tag: Documentation
  text: 사용자 지정 검사 작성
- link: /extend/integrations/
  tag: Documentation
  text: Agent 기반 통합 소개
title: 사용자 지정 OpenMetrics 검사
---
## Overview {#overview}

이 페이지에서는 [Kong][1]에서 타이밍 메트릭과 상태 이벤트를 수집하는 간단한 검사 예시를 포함하여 더 고급 사용법을 위한 `OpenMetricsBaseCheckV2` 인터페이스를 자세히 살펴봅니다. 기본 OpenMetrics 검사 구성에 대한 자세한 내용은 [Kubernetes Prometheus 및 OpenMetrics 메트릭 수집][2]을 참조하세요.

**참고**: `OpenMetricsBaseCheckV2`은 Agent v`7.26.x`+에서 사용할 수 있으며 Python 3이 필요합니다.

<div class="alert alert-info">
레거시 구현을 찾고 있거나 <code>OpenMetricsBaseCheck</code> 인터페이스 사용자 지정 검사 가이드를 찾으려면 <a href="https://docs.datadoghq.com/extend/faq/legacy-openmetrics/">사용자 지정 레거시 OpenMetrics 검사</a>를 참조하세요.
</div>

## 고급 사용법: OpenMetrics 검사 인터페이스 {#advanced-usage-openmetrics-check-interface}

메트릭 전처리 등 일반적인 검사보다 더 고급 기능이 필요한 경우 사용자 지정 `OpenMetricsBaseCheckV2`을 작성할 수 있습니다. 이는 일반 검사의 [기본 클래스][3]이며, Prometheus로 노출된 메트릭, 이벤트 및 서비스 검사를 수집하기 위한 구조와 몇 가지 도우미를 제공합니다. 이 클래스를 기반으로 하는 검사의 최소 구성은 다음과 같습니다.

- `namespace` 및 `metrics` 매핑을 사용하여 기본 인스턴스 생성.
- `check()` 메서드 구현 및/또는:
- 처리하는 OpenMetric 메트릭의 이름을 딴 메서드 생성(`self.prometheus_metric_name` 참조).

Prometheus 메트릭 `kong_upstream_target_health` 값이 서비스 검사로 사용되는 [Kong 통합 예시][4]를 참조하세요.

## 사용자 지정 OpenMetrics 검사 작성 {#writing-a-custom-openmetrics-check}

다음은 `OpenMetricsBaseCheckV2` 클래스의 사용법을 설명하기 위해 Kong 검사를 작성하는 간단한 예시입니다. 아래 예시는 다음 일반 OpenMetrics 검사의 기능을 복제합니다.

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

### 구성 {#configuration}

<div class="alert alert-danger">
구성 파일 이름과 검사 파일 이름은 일치해야 합니다. 검사 이름이 <code>mycheck.py</code> 구성 파일의 이름은 <em>반드시</em> 지정해야 합니다 <code>mycheck.yaml</code>환경 변수를 사용해 비활성화할 수 있습니다.
</div>

OpenMetrics 검사의 구성은 일반 [Agent 검사][5]와 거의 동일합니다. 주요 차이점은 `check.yaml` 파일에 `openmetrics_endpoint` 변수를 포함하는 것입니다. 이 내용은 `conf.d/kong.yaml`에 들어갑니다.

```yaml
init_config:

instances:
    # URL of the Prometheus metrics endpoint
  - openmetrics_endpoint: http://localhost:8001/status/
```

### 검사 작성{#writing-the-check}

모든 OpenMetrics 검사는 [`OpenMetricsBaseCheckV2` 클래스][6]를 상속합니다.

```python
from datadog_checks.base import OpenMetricsBaseCheckV2

class KongCheck(OpenMetricsBaseCheckV2):
```

## 통합 네임스페이스 정의{#define-the-integration-namespace}

`__NAMESPACE__` 값은 이 통합에 의해 수집된 모든 메트릭 및 서비스 검사의 접두사로 사용됩니다.

```python
from datadog_checks.base import OpenMetricsBaseCheckV2

class KongCheck(OpenMetricsBaseCheckV2):
    __NAMESPACE__ = "kong"

```

#### 메트릭 매핑 정의{#define-a-metrics-mapping}

[메트릭][7] 매핑을 사용하면 메트릭 이름을 바꾸고 기본 메트릭 유형을 재정의할 수 있습니다.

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

#### 기본 인스턴스 정의{#define-a-default-instance}

기본 인스턴스는 검사에 사용되는 기본 구성입니다. 기본 인스턴스는 `metrics` 및 `openmetrics_endpoint`를 재정의해야 합니다.
기본 인스턴스로 OpenMetricsBaseCheckV2의 `get_default_config`를 [재정의][8]합니다.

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


#### 검사 메서드 구현{#implementing-the-check-method}

추가 기능을 구현하려면 `check()` 함수를 재정의합니다.

`instance`에서 메트릭을 폴링할 Prometheus 또는 OpenMetrics 메트릭 엔드포인트인 `endpoint`를 사용합니다.

```python
def check(self, instance):
    endpoint = instance.get('openmetrics_endpoint')
```


##### 예외 {#exceptions}

잘못된 구성, 프로그래밍 오류 또는 메트릭을 수집할 수 없는 이유로 검사를 실행할 수 없는 경우, 의미 있는 예외를 발생시켜야 합니다. 이 예외는 로그에 기록되며 디버깅을 위해 Agent [상태 명령어][9]에 표시됩니다. 예를 들면 다음과 같습니다.

    $ sudo /etc/init.d/datadog-agent info

      Checks
      ======

        my_custom_check
        ---------------
          - instance #0 [ERROR]: Unable to find openmetrics_endpoint in config file.
          - Collected 0 metrics & 0 events

`ConfigurationError`를 사용하여 `check()` 메서드를 개선합니다.

```python
from datadog_checks.base import ConfigurationError

def check(self, instance):
    endpoint = instance.get('openmetrics_endpoint')
    if endpoint is None:
        raise ConfigurationError("Unable to find openmetrics_endpoint in config file.")
```

데이터를 사용할 수 있게 되는 즉시 플러시합니다.

```python

def check(self, instance):
    endpoint = instance.get('openmetrics_endpoint')
    if endpoint is None:
        raise ConfigurationError("Unable to find openmetrics_endpoint in config file.")

    super().check(instance)
```

### 모두 합치기{#putting-it-all-together}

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

## 더 알아보기{#going-further}

Prometheus 및 OpenMetrics 기본 통합에 대해 자세히 알아보려면 통합 [개발자 문서][10]를 참조하세요.

Openmetrics에서 사용 가능한 모든 구성 옵션을 보려면 [conf.yaml.example][11]을 참조하세요.
추가 구성 옵션에 대한 기본값을 포함하여 OpenMetrics 검사를 개선할 수 있습니다.

`exclude_metrics`
: 일부 메트릭은 중복되거나 높은 카디널리티를 유발하므로 무시됩니다. 이 목록에 포함된 메트릭은 로그에 `Unable to handle metric` 디버그 라인 없이 자동으로 건너뜁니다.
특정 필터와 일치하는 메트릭만 포함하려면 다음과 같은 부정 전방 탐색 정규식을 사용할 수 있습니다.: ` - ^(?!foo).*$`

`share_labels`
: `share_labels` 매핑이 제공되면 이 매핑을 통해 여러 메트릭 간에 레이블을 공유할 수 있습니다. 키는 레이블을 공유할
노출된 메트릭을 나타내고, 값은 공유 동작을 구성하는 매핑입니다. 각 매핑에는 `labels`, `match` 또는 `values` 키 중 하나 이상이 포함되어야 합니다.

`exclude_labels`
: `exclude_labels`는 제외할 레이블의 배열입니다. 해당 레이블은 메트릭을 제출할 때 태그로 추가되지 않습니다.

  레이블을 제외하면 고유한 태그 조합의 수가 줄어들지만, 검사는 샘플을 결합하지 않습니다. 제외 후 메트릭의 샘플 두 개 이상이 동일한 태그를 가지면 Agent는 이를 하나의 시계열로 처리합니다. 게이지의 경우 Agent는 마지막 값만 유지합니다. 카운터의 경우 보고된 값이 잘못될 수 있습니다. 구분해야 할 샘플을 분리하지 않는 레이블만 제외하세요.

  레이블을 제외해도 `max_returned_metrics` 제한(기본값 2000)에 대한 카운트가 줄어들지는 않습니다. 이 검사는 태그가 반복되는 경우에도 제출하는 모든 게이지 및 카운터 샘플을 계산합니다.

## Further Reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/integrations-core/blob/master/kube_dns/datadog_checks/kube_dns/kube_dns.py
[2]: /ko/agent/kubernetes/prometheus/
[3]: https://github.com/DataDog/integrations-core/tree/master/datadog_checks_base/datadog_checks/base/checks/openmetrics/v2
[4]: https://github.com/DataDog/integrations-core/blob/459e8c12a9c828a0b3faff59df69c2e1f083309c/kong/datadog_checks/kong/check.py#L22-L45
[5]: /ko/extend/integrations/
[6]: https://github.com/DataDog/integrations-core/tree/master/datadog_checks_base/datadog_checks/base/checks/openmetrics/v2/base.py
[7]: https://github.com/DataDog/integrations-core/blob/459e8c12a9c828a0b3faff59df69c2e1f083309c/openmetrics/datadog_checks/openmetrics/data/conf.yaml.example#L65-L104
[8]: https://github.com/DataDog/integrations-core/blob/459e8c12a9c828a0b3faff59df69c2e1f083309c/datadog_checks_base/datadog_checks/base/checks/openmetrics/v2/base.py#L86-L87
[9]: /ko/agent/configuration/agent-commands/?tab=agentv6v7#agent-status-and-information
[10]: https://datadoghq.dev/integrations-core/base/openmetrics/
[11]: https://github.com/DataDog/integrations-core/blob/master/openmetrics/datadog_checks/openmetrics/data/conf.yaml.example