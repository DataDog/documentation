---
description: Network Path 설정
further_reading:
- link: https://www.datadoghq.com/blog/datadog-network-path-monitoring/
  tag: 블로그
  text: Network Path 및 SD-WAN 모니터링을 통해 종단 간 네트워크 가시성 확보하기
- link: /network_monitoring/cloud_network_monitoring/guide/detecting_application_availability/
  tag: 가이드
  text: Network Insights를 사용해 애플리케이션 가용성 탐지하기
- link: /network_monitoring/network_path/guide/traceroute_variants/
  tag: 가이드
  text: Network Path 트레이스라우트 변형
is_beta: true
title: 설정
---
## 개요 {#overview}

Network Path 설정은 서비스와 엔드포인트 간의 네트워크 경로를 모니터링하고 추적하기 위해 환경을 구성하는 것을 포함합니다. 네트워크 인프라의 병목 현상, 지연 문제 및 잠재적인 실패 지점을 식별하는 데 도움이 됩니다. Network Path를 사용하면 필요에 따라 개별 Network Path를 수동으로 구성하거나 자동으로 발견하거나 두 가지 방법을 동시에 사용할 수 있습니다.

**참고**: 네트워크 구성에서 아웃바운드 트래픽이 제한되는 경우, [Agent 프록시 구성][2] 문서의 설정 지침을 따르세요.

## 설정 {#setup}

### 테스트 유형 선택 {#choose-a-test-type}

| 테스트 유형 | 모니터링 대상 | 최적의 용도 | UI에서 생성 (미리 보기) |
|-----------|------------------|----------|----------------------------|
| **[예약된&nbsp;테스트](#scheduled-tests)** | 사용자가 정의한 대상 | 중요 API나 파트너 서비스와 같은 알려진 엔드포인트 세트 | 예 |
| **[동적&nbsp;테스트](#dynamic-tests)** | [Cloud Network Monitoring][1]에서 관찰된 트래픽으로부터 발견된 대상 | 모든 대상을 나열하지 않고도 광범위한 가시성 확보 | 필터만 |
| **[NetFlow용&nbsp;동적&nbsp;테스트&nbsp;유형](#dynamic-tests-for-netflow-experimental)** (실험적) | [NetFlow Monitoring][6]에서 관찰된 대상 IP | NetFlow 트래픽에 대한 홉별 경로 가시성 | 아니요 |

이러한 테스트 유형은 Datadog Agent에서 실행되며, Agent 구성 파일에서 모든 유형을 구성할 수 있습니다.

### 설정 방법 선택 {#choose-a-setup-method}

| 방법 | 테스트 실행 위치 | 테스트 구성 위치 |
|--------|----------------|---------------------------|
| **[UI](#create-tests-in-the-ui)** (미리 보기) | 사용자의 Datadog Agent | 대상으로 지정하려는 각 Agent에서 일회성 설정을 완료한 후, Network Path UI에서 |
| **[Agent 구성 파일](#configure-tests-in-the-agent-configuration)** | 사용자의 Datadog Agent| 각 호스트의 구성 파일에서 |
| **[Synthetic Monitoring][15]** | Datadog 관리 위치 | Synthetic Monitoring에서 Synthetic 테스트로 |

동일한 Agent에서 UI와 Agent 구성 파일을 모두 사용할 수 있습니다. Synthetic Monitoring에 대한 자세한 내용은 [Network Path Testing in Synthetic Monitoring][15]을 참조하세요.

### UI에서 테스트 생성 (미리 보기) {#create-tests-in-the-ui}

[Network Path][4] UI에서 예약된 테스트를 생성 및 관리하고, 동적 테스트가 모니터링할 연결을 제어하는 필터를 설정하세요. 아래 3단계에 표시된 대로 Agent 구성에서 동적 테스트 자체를 활성화합니다. Datadog은 [Remote Configuration][16]을 통해 이러한 구성을 대상 Agent에 전달하므로, 나중에 UI에서 변경한 사항은 Agent를 다시 시작하지 않아도 적용됩니다.

**Agent는 다음 설정을 모두 완료한 후에만 테스트 생성 워크플로에서 적격으로 표시됩니다.**

#### 전제 조건 {#prerequisites}

- Agent `v7.83.2+`이 설치되어 있습니다.
- 조직과 Agent의 API 키에 대해 [Remote Configuration][17]이 활성화되어 있습니다.
- 사용자의 Datadog 역할에 **Network Path Remote Configuration Write** (`network_path_config_settings_write`) 권한이 있습니다.
- 동적 테스트의 경우: [Cloud Network Monitoring][1]이 활성화되어 있습니다.

#### Agent 구성 {#configure-the-agent}

{{< tabs >}}
{{% tab "Linux" %}}

1. `system-probe` 트레이스라우트 모듈을 `/etc/datadog-agent/system-probe.yaml`에서 활성화하려면 다음을 추가합니다.

   ```yaml
   traceroute:
     enabled: true
   ```

   Agent `v7.84+`에서 동적 테스트만 생성하는 경우 이 단계를 건너뜁니다. Agent가 동적 테스트용 트레이스라우트 모듈을 자동으로 활성화합니다.

2. Network Path Remote Configuration을 `/etc/datadog-agent/datadog.yaml`에서 활성화합니다.

   ```yaml
   network_path:
     remote_config:
       enabled: true
   ```

3. 동적 테스트의 경우 `/etc/datadog-agent/datadog.yaml`에서 연결 모니터링도 활성화합니다. 완성된 `network_path` 섹션은 다음과 같습니다.

   ```yaml
   network_path:
     remote_config:
       enabled: true
     connections_monitoring:
       enabled: true
   ```

4. Agent를 다시 시작합니다.

{{% /tab %}}
{{% tab "macOS" %}}

1. `system-probe` 트레이스라우트 모듈을 `/opt/datadog-agent/etc/system-probe.yaml`에서 활성화하려면 다음을 추가합니다.

   ```yaml
   traceroute:
     enabled: true
   ```

   Agent `v7.84+`에서 동적 테스트만 생성하는 경우 이 단계를 건너뜁니다. Agent가 동적 테스트용 트레이스라우트 모듈을 자동으로 활성화합니다.

2. Network Path Remote Configuration을 `/opt/datadog-agent/etc/datadog.yaml`에서 활성화합니다.

   ```yaml
   network_path:
     remote_config:
       enabled: true
   ```

3. 동적 테스트의 경우 `/opt/datadog-agent/etc/datadog.yaml`에서 연결 모니터링도 활성화합니다. 완성된 `network_path` 섹션은 다음과 같습니다.

   ```yaml
   network_path:
     remote_config:
       enabled: true
     connections_monitoring:
       enabled: true
   ```

4. Agent를 다시 시작합니다.

{{% /tab %}}
{{% tab "Windows" %}}

1. 다음 내용을 추가하여 `%ProgramData%\Datadog\system-probe.yaml`에서 `system-probe` 트레이스라우트 모듈을 활성화합니다.

   ```yaml
   traceroute:
     enabled: true
   ```

   Agent `v7.84+`에서 동적 테스트만 생성하는 경우 이 단계를 건너뜁니다. Agent가 동적 테스트용 트레이스라우트 모듈을 자동으로 활성화합니다.

2. Network Path Remote Configuration을 `%ProgramData%\Datadog\datadog.yaml`에서 활성화합니다.

   ```yaml
   network_path:
     remote_config:
       enabled: true
   ```

3. 동적 테스트의 경우 `%ProgramData%\Datadog\datadog.yaml`에서 연결 모니터링도 활성화합니다. 완성된 `network_path` 섹션은 다음과 같습니다.

   ```yaml
   network_path:
     remote_config:
       enabled: true
     connections_monitoring:
       enabled: true
   ```

4. Agent를 다시 시작합니다.

{{% /tab %}}
{{< /tabs >}}

Agent가 다시 시작되면 [Network Path][4]로 이동하여 테스트를 생성합니다. Agent가 적격으로 표시됩니다. 그렇지 않은 경우 Agent 버전, Agent의 API 키에 Remote Configuration이 활성화되어 있는지, `network_path.remote_config.enabled` 값이 `true`인지 확인합니다.

### Agent 구성에서 테스트 구성 {#configure-tests-in-the-agent-configuration}

대신 Agent 구성 파일에서 테스트를 구성하려면 [예약된 테스트](#scheduled-tests), [동적 테스트](#dynamic-tests) 또는 [NetFlow용 동적 테스트](#dynamic-tests-for-netflow-experimental) 중 하나 이상을 설정합니다. 한 가지 유형을 단독으로 사용하거나 조합하여 사용할 수 있습니다.

### 예약된 테스트 {#scheduled-tests}

Agent 구성 파일에 정의하여 특정 네트워크 경로를 모니터링할 수 있습니다. 파일은 `/etc/datadog-agent/conf.d/network_path.d/conf.yaml`에 위치합니다.

시작하려면 [예제 구성][5]을 복사하고 `.example` 확장자를 제거한 후 원하는 설정으로 업데이트하거나 아래의 환경별 구성 중 하나를 사용하세요. 대규모 환경에서 성능 최적화를 위해 [워커 수 늘리기](#increase-the-number-of-workers)를 참조하세요.

{{< tabs >}}
{{% tab "Linux" %}}

Agent `v7.59+`가 필요합니다.

1. `system-probe` 트레이스라우트 모듈을 `/etc/datadog-agent/system-probe.yaml`에서 활성화하려면 다음을 추가합니다.

   ```
   traceroute:
     enabled: true
   ```

2. 이 Agent에서 새로운 대상을 모니터링하도록 `network_path`를 활성화하려면 `/etc/datadog-agent/conf.d/network_path.d/conf.yaml` 파일을 생성하거나 편집합니다.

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

3. 구성을 변경한 후 네트워크 경로가 확인되도록 Agent를 재시작합니다.

{{% /tab %}}
{{% tab "macOS" %}}

Agent `v7.75+`가 필요합니다.

1. `system-probe` 트레이스라우트 모듈을 `/opt/datadog-agent/etc/system-probe.yaml`에서 활성화하려면 다음을 추가합니다.

   ```
   traceroute:
     enabled: true
   ```

2. 이 Agent에서 새로운 대상을 모니터링하도록 `network_path`를 활성화하려면 `/opt/datadog-agent/etc/conf.d/network_path.d/conf.yaml` 파일을 생성하거나 편집합니다.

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

3. 구성을 변경한 후 네트워크 경로가 확인되도록 Agent를 재시작합니다.

{{% /tab %}}
{{% tab "Windows" %}}

Agent `v7.72+`가 필요합니다.

1. 다음 내용을 추가하여 `%ProgramData%\Datadog\system-probe.yaml`에서 `system-probe` 트레이스라우트 모듈을 활성화합니다.

   ```
   traceroute:
     enabled: true
   ```

2. `network_path`를 활성화하여 이 Agent에서 새로운 목적지를 모니터링하려면 `%ProgramData%\Datadog\conf.d\network_path.d\conf.yaml` 파일을 생성하거나 편집하세요.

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

3. 구성을 변경한 후 네트워크 경로가 확인되도록 Agent를 재시작합니다.

{{% /tab %}}
{{% tab "Helm" %}}

Agent `v7.59+`가 필요합니다.

<div class="alert alert-info">Helm chart v3.109.1+가 필요합니다. <a href="https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md">Datadog Helm Chart 문서</a>와 <a href="https://docs.datadoghq.com/containers/kubernetes/integrations/?tab=helm#configuration">Kubernetes 및 Integrations</a>에 대한 문서를 참조하세요.</div>

Helm을 사용하여 Linux Kubernetes 노드에서 Network Path를 활성화하려면 `values.yaml` 파일에 다음 내용을 추가합니다.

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
[2]: https://docs.datadoghq.com/ko/containers/kubernetes/integrations/?tab=annotations#configuration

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

Agent `v7.73+`가 필요합니다.

1. (Agent `v7.83` 이하) `system-probe` 트레이스라우트 모듈을 `/etc/datadog-agent/system-probe.yaml`에서 활성화하려면 다음을 추가합니다.

   ```yaml
   traceroute:
     enabled: true
   ```

2. `network_path`를 활성화하여 CNM 연결을 모니터링하려면 `/etc/datadog-agent/datadog.yaml` 파일을 생성하거나 편집하세요.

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

3. 구성을 변경한 후 네트워크 경로가 확인되도록 Agent를 재시작합니다.

[3]: https://github.com/DataDog/datadog-agent/blob/main/pkg/config/example/datadog-agent_linux.yaml.example

{{% /tab %}}
{{% tab "macOS" %}}

Agent `v7.79+`가 필요합니다.

1. (Agent `v7.83` 이하) `system-probe` 트레이스라우트 모듈을 `/opt/datadog-agent/etc/system-probe.yaml`에서 활성화하려면 다음을 추가합니다.

   ```yaml
   traceroute:
     enabled: true
   ```

2. `/opt/datadog-agent/etc/datadog.yaml` 파일에 추가 구성 세부 정보를 입력하거나 [예제 구성 파일][3]을 참조합니다.

   <div class="alert alert-info"><a href="/infrastructure/end_user_device_monitoring/setup/macos/#set-up-network-path">최종 사용자 장치</a>에서는 기본 동적 테스트가 이미 활성화되어 있습니다. 기본 동적 테스트를 유지하려면 이 단계를 건너뜁니다. 기본 동적 테스트를 대체하는 전체 동적 테스트를 원하는 경우에만 이 단계를 완료합니다. </div> 참고: 전체 동적 테스트에는 요금이 부과될 수 있습니다.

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

3. 구성을 변경한 후 네트워크 경로가 확인되도록 Agent를 재시작합니다.

[3]: https://github.com/DataDog/datadog-agent/blob/main/pkg/config/example/datadog-agent_darwin.yaml.example

{{% /tab %}}
{{% tab "Windows" %}}

Agent `v7.73+`가 필요합니다.

1. (Agent `v7.83` 이하) `system-probe` 트레이스라우트 모듈을 `%ProgramData%\Datadog\system-probe.yaml`에서 활성화하려면 다음을 추가합니다.

   ```yaml
   traceroute:
     enabled: true
   ```

2. CNM 연결을 모니터링하도록 `network_path`를 활성화하려면 `%ProgramData%\Datadog\datadog.yaml` 파일을 생성하거나 편집합니다.

   <div class="alert alert-info"><a href="/infrastructure/end_user_device_monitoring/setup/windows/#set-up-network-path">최종 사용자 장치</a>에서는 기본 동적 테스트가 이미 활성화되어 있습니다. 기본 동적 테스트를 유지하려면 이 단계를 건너뜁니다. 기본 동적 테스트를 대체하는 전체 동적 테스트를 원하는 경우에만 이 단계를 완료합니다.</div>
   
    Note: Full dynamic tests may incur charges.

   ```yaml
   network_path:
     connections_monitoring:
       enabled: true
     # collector:
       # workers: <NUMBER OF WORKERS> # default 4
   ```

   추가 구성 옵션은 [예제 구성][3]을 참조하거나 다음을 사용합니다.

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

3. 구성을 변경한 후 네트워크 경로가 확인되도록 Agent를 재시작합니다.

[3]: https://github.com/DataDog/datadog-agent/blob/main/pkg/config/example/datadog-agent_windows.yaml.example

{{% /tab %}}
{{% tab "Helm" %}}

Agent `v7.73+` 및 Helm 차트 `v3.124.0+`가 필요합니다. 필터를 구성하려면 추가로 Agent `v7.83.2+` 및 Helm 차트 `v3.249.0+`가 필요합니다.

Helm을 사용하여 Linux Kubernetes 노드에서 Network Path를 활성화하려면 `values.yaml` 파일에 다음 내용을 추가합니다.
자세한 정보는 [Datadog Helm Chart 문서][1]와 [Kubernetes 및 Integrations][2]에 대한 문서를 참조하세요.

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
[2]: https://docs.datadoghq.com/ko/containers/kubernetes/integrations/?tab=helm#configuration


{{% /tab %}}
{{< /tabs >}}

#### 기본 동적 테스트 {#basic-dynamic-tests}

##### 필수 구성 요소 {#prerequisites-basic-dynamic-tests}
 - [CNM][1]이 활성화되었습니다.
 - Agent `v7.84+`가 설치되었습니다.

기본 동적 테스트는 개별 대상을 구성하지 않고도 가장 트래픽이 많은 연결에 대한 홉별 [Network Path][7] 가시성을 제공합니다. 기본 동적 테스트는 추가 비용 없이 CNM에 포함되어 있습니다.

Agent `v7.86`부터는 CNM이 있는 호스트에서 기본 동적 테스트가 기본적으로 활성화됩니다. Agent `v7.84` 및 `v7.85`를 사용하거나 `v3.263.0` 이전의 Helm 차트 버전을 사용하는 경우 [설정](#setup-basic-dynamic-tests)에 설명된 대로 기본 동적 테스트를 활성화합니다.

매시간 각 Agent는 트래픽이 가장 많은 경로를 최대 5개까지 선택하고 각 경로에서 하나의 Network Path 테스트를 실행합니다.

기본 동적 테스트는 트래픽이 가장 많은 경로를 대표적으로 포괄하지만, 특정 연결이 테스트된다는 보장은 없습니다. CNM이 관찰하는 경로에 대한 더 넓은 커버리지를 원하면 [동적 테스트](#dynamic-tests)를 사용하세요.

##### 설정 {#setup-basic-dynamic-tests}

Agent `v7.86+`에서 기본 동적 테스트는 `v3.263.0` 이전의 Helm 차트 버전을 사용하는 경우를 제외하고 CNM이 활성화되면 기본적으로 실행됩니다(**Helm** 탭 참조). Agent `v7.84` 및 `v7.85`에서는 다음과 같이 활성화합니다.

{{< tabs >}}
{{% tab "Linux" %}}

1. 다음 내용을 `/etc/datadog-agent/datadog.yaml`에 추가합니다.

   ```yaml
   network_path:
     connections_monitoring:
       basic_tests_enabled: true
   ```

1. Agent를 재시작합니다.

{{% /tab %}}
{{% tab "macOS" %}}

1. `/opt/datadog-agent/etc/datadog.yaml`에 다음 내용을 추가합니다.

   ```yaml
   network_path:
     connections_monitoring:
       basic_tests_enabled: true
   ```

1. Agent를 재시작합니다.

{{% /tab %}}
{{% tab "Windows" %}}

1. `%ProgramData%\Datadog\datadog.yaml`에 다음 내용을 추가합니다.

   ```yaml
   network_path:
     connections_monitoring:
       basic_tests_enabled: true
   ```

1. Agent를 재시작합니다.

{{% /tab %}}
{{% tab "Helm" %}}

Agent `v7.84+` 및 Helm 차트 `v3.124.0+`가 필요합니다. Agent `v7.86+` 및 Helm 차트 `v3.263.0+`를 사용하는 경우 CNM만 활성화하면 됩니다.

`values.yaml` 파일에 다음 내용을 추가한 다음 Helm 릴리스를 업그레이드합니다.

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

##### 기본 동적 테스트 비활성화 {#disable-basic-dynamic-tests}

`datadog.yaml`에서 `basic_tests_enabled`을 `false`로 설정한 다음 Agent를 다시 시작합니다.

```yaml
network_path:
  connections_monitoring:
    basic_tests_enabled: false
```

Helm 또는 기타 컨테이너화된 Agent의 경우 환경 변수 `DD_NETWORK_PATH_CONNECTIONS_MONITORING_BASIC_TESTS_ENABLED`을 `"false"`로 설정합니다. 예를 들어 Helm의 경우 `values.yaml` 파일에 다음 내용을 추가한 다음 Helm 릴리스를 업그레이드합니다.

```yaml
datadog:
  env:
    - name: DD_NETWORK_PATH_CONNECTIONS_MONITORING_BASIC_TESTS_ENABLED
      value: "false"
```

##### 결과 보기 {#view-results}

Agent를 다시 시작한 후 약 5분이 지나면 [Network Path][4]를 열고 `test_run_type:dynamic`으로 필터링합니다. 이 필터는 표준 동적 테스트 및 Dynamic Tests for NetFlow를 포함하여 모든 동적 테스트의 경로를 보여줍니다.

기본 동적 테스트는 [필터][8]에서 허용하는 대상만 선택합니다.

##### 문제 해결 {#troubleshooting-basic-dynamic-tests}

`test_run_type:dynamic`를 포함하는 경로가 [Network Path][4]에 나타나지 않으면 다음을 확인합니다.

 - [필수 구성 요소](#prerequisites-basic-dynamic-tests)가 충족되었으며 Agent가 다시 시작된 후 최소 5분이 지났습니다.
 - `basic_tests_enabled`는 `true`으로 설정되어 있습니다. 기본값은 Agent `v7.86+`에서 `true`입니다. Agent `v7.84` 및 `v7.85`에서는 이를 명시적으로 설정합니다.
 - CNM은 [CNM Analytics][9] 페이지에서 호스트의 연결을 보여줍니다.
 - `traceroute.enabled`이 `system-probe.yaml`에서 `false`로 설정되지 않았습니다. Agent `v7.86+`에서 `traceroute.enabled`이 `false`로 설정되면 기본 동적 테스트가 실행되지 않으며 Agent가 `Network Path basic dynamic tests are disabled because system-probe traceroute is explicitly disabled`를 기록합니다. `v3.263.0` 이전의 Helm 차트 버전의 경우 `datadog.traceroute.enabled`를 `true`로 설정합니다.
 - 호스트는 도메인 이름이 있는 대상으로 나가는 연결을 가집니다. 기본적으로 동적 테스트는 도메인 이름이 없는 대상을 건너뜁니다. 이러한 대상을 포함하려면 `network_path.collector.monitor_ip_without_domain`을 `true`로 설정합니다.
 - [필터][8]가 확인하려는 대상을 제외하지 않습니다.

### NetFlow용 동적 테스트(실험적) {#dynamic-tests-for-netflow-experimental}

<div class="alert alert-info">NetFlow용 동적 테스트는 실험적 기능이며 Agent가 필요합니다. <code>v7.81+</code>이 기능을 활성화하려면 Datadog 지원팀이나 계정팀에 문의하세요.</div>

NetFlow 레코드에서 관찰된 대상 IP로 Agent 호스트에서 Network Path 테스트를 실행하도록 NetFlow용 동적 테스트를 구성하세요. NetFlow용 동적 테스트는 [Cloud Network Monitoring][1] 또는 `network_path.connections_monitoring.enabled`가 필요하지 않습니다.

NetFlow용 동적 테스트는 NetFlow 트래픽을 수집하는 Datadog Agent에서 실행됩니다. 이 테스트는 NetFlow 익스포터, 라우터 또는 원래 흐름 소스에서 실행되지 않습니다. 해당 Agent에서 수행하는 트레이스라우트가 조사하려는 경로를 나타낼 수 있도록 관찰된 흐름 소스와 충분히 가까운 곳에 Agent를 배포하세요.

**전제 조건**:

- [NetFlow Monitoring][6]이 구성되어 있고 흐름을 수신하고 있어야 합니다.
- Agent `v7.81+`가 필요합니다.

{{< tabs >}}
{{% tab "Linux" %}}

1. 다음 내용을 추가하여 `/etc/datadog-agent/system-probe.yaml`에서 `system-probe` 트레이스라우트 모듈을 활성화합니다.

   ```yaml
   traceroute:
     enabled: true
   ```

2. `/etc/datadog-agent/datadog.yaml`에서 NetFlow용 동적 테스트를 활성화합니다.

   ```yaml
   network_path:
     netflow_monitoring:
       enabled: true
     collector:
       monitor_ip_without_domain: true
   ```

   `monitor_ip_without_domain: true`는 필수 사항입니다. NetFlow용 동적 테스트가 관찰된 대상 IP 주소를 대상으로 하고 Network Path 컬렉터가 기본적으로 IP 전용 대상을 건너뛰기 때문입니다.

3. 이 구성 변경을 수행한 후 Agent를 재시작합니다.

{{% /tab %}}
{{% tab "Windows" %}}

1. 다음 내용을 추가하여 `%ProgramData%\Datadog\system-probe.yaml`에서 `system-probe` 트레이스라우트 모듈을 활성화합니다.

   ```yaml
   traceroute:
     enabled: true
   ```

2. `%ProgramData%\Datadog\datadog.yaml`에서 NetFlow용 동적 테스트를 활성화합니다.

   ```yaml
   network_path:
     netflow_monitoring:
       enabled: true
     collector:
       monitor_ip_without_domain: true
   ```

   `monitor_ip_without_domain: true`는 필수 사항입니다. NetFlow용 동적 테스트가 관찰된 대상 IP 주소를 대상으로 하고 Network Path 컬렉터가 기본적으로 IP 전용 대상을 건너뛰기 때문입니다.

3. 이 구성 변경을 수행한 후 Agent를 재시작합니다.

{{% /tab %}}
{{< /tabs >}}

Agent가 경로를 보고한 후, [Network Path][4] UI를 열고 `origin:netflow`로 필터링하여 NetFlow 트래픽에서 생성된 경로를 조회하세요.

### 필터 구문 {#filter-syntax}

도메인 및 IP를 포함하거나 제외하도록 필터를 구성하여 다음을 수행할 수 있습니다.

- 내부 네트워크의 모니터링 오버헤드를 줄입니다.
- 외부 트래픽 패턴에 집중합니다.
- 모니터링이 필요하지 않은 알려진 인프라 범위를 제외합니다.

동일한 `network_path.collector.filters` 목록이 동적 테스트 및 NetFlow용 동적 테스트에 적용됩니다. NetFlow용 동적 테스트의 경우, 관찰된 대상 IP 주소를 대상으로 하므로 `match_ip` 필터를 사용해야 합니다.

Helm 구성의 경우 `values.yaml`의 `datadog.networkPath.collector.filters`에 동일한 필터 목록을 추가합니다.

동적 테스트에서 특정 도메인이나 IP 범위를 포함하거나 제외하려면 `/etc/datadog-agent/datadog.yaml` 파일에 다음 내용을 추가하세요.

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

**참고**:
필터는 순차적으로 적용되며, 나중의 필터가 이전의 필터보다 우선합니다.

예를 들어, `*.datadoghq.com`과 일치하는 모든 도메인은 무시되며, `api.datadoghq.com`은 제외됩니다.

```yaml
network_path:
  collector:
    filters:
      - match_domain: '*.datadoghq.com'
        type: exclude
      - match_domain: 'api.datadoghq.com'
        type: include
```

### 소스 공용 IP 해상도 {#source-public-ip-resolution}

<div class="alert alert-info">소스 공용 IP 해상도는 Agent v7.75+에서 사용할 수 있습니다.</div>

Network Path는 소스 호스트의 공용 IP 주소를 확인하여 인터넷으로 향하는 트래픽에 대한 정확한 경로 시각화를 제공합니다. Agent는 호스트의 공용 IP를 확인하기 위해 HTTPS를 통해 외부 IP 확인 서비스에 연락합니다.

이 기능은 Network Path가 작동하는 데 **필요하지 않습니다**. 이 서비스에 접근할 수 없는 경우에도 Network Path는 정상적으로 작동하지만, 소스 공용 IP가 확인되지 않으며 경로 시각화에 소스 IP 메타데이터가 표시되지 않습니다.

네트워크가 아웃바운드 트래픽을 제한하고 소스 공인 IP 확인이 필요한 경우 다음 URL을 방화벽 허용 목록에 추가합니다(Agent `v7.86+`).

| URL | 공급자 |
|-----|----------|
| `https://checkip.amazonaws.com` | Amazon |
| `https://whatismyip.akamai.com` | Akamai |
| `https://icanhazip.com` | Cloudflare |

Agent는 각 서비스를 순서대로 시도하고 첫 번째 성공적인 응답을 사용합니다. 모든 요청은 HTTPS(포트 443)를 통해 이루어집니다.

Agent 버전 `v7.75`부터 `v7.85`까지는 다음 순서로 다른 목록을 사용합니다: `https://icanhazip.com`, `https://ipinfo.io/ip`, `https://checkip.amazonaws.com`, `https://api.ipify.org`, `https://whatismyip.akamai.com`.

Agent `v7.82+`에서는 소스 공인 IP 확인을 끌 수 있습니다. 소스 공인 IP와 소스의 위치 및 네트워크 공급자 세부 정보 없이도 테스트는 계속 실행되며 경로는 계속 수집됩니다.

- [동적 테스트](#dynamic-tests)(표준 및 기본)와 [Dynamic Tests for NetFlow](#dynamic-tests-for-netflow-experimental)의 경우 `datadog.yaml`에서 다음을 설정하거나 환경 변수 `DD_NETWORK_PATH_COLLECTOR_DISABLE_SOURCE_PUBLIC_IP_COLLECTION`을 `"true"`로 설정합니다.

  ```yaml
  network_path:
    collector:
      disable_source_public_ip_collection: true
  ```

- [예약된 테스트](#scheduled-tests)의 경우 모든 인스턴스에 적용하려면 `conf.d/network_path.d/conf.yaml`의 `init_config` 섹션에서 `disable_source_public_ip_collection: true`를 설정하거나 개별 인스턴스에서 설정합니다.

## 문제 해결 {#troubleshooting}

Network Path 문제를 해결하기 위해 다음 지침을 사용하세요. 추가 지원이 필요하면 [Datadog 지원][3]에 문의하세요.

### UI에 Network Path 데이터가 없음 {#no-network-path-data-in-the-ui}

[Network Path][4] UI에 데이터가 나타나지 않으면 기능이 완전히 활성화되지 않았을 수 있습니다. Network Path는 다음을 요구합니다.

1. 트레이스라우트 모듈은 활성화되어야 합니다. Agent `v7.84+`에서는 `traceroute.enabled`이 `false`로 설정되지 않은 경우 동적 테스트 및 기본 동적 테스트를 위해 Agent가 이를 자동으로 활성화합니다. 그렇지 않으면 `system-probe.yaml` 파일에 다음을 추가합니다(Helm의 경우 `datadog.traceroute.enabled: true`을 설정합니다).

   ```yaml
   traceroute:
     enabled: true
   ```

2. 다음과 같은 최소 하나의 Network Path 기능이 활성화되어야 합니다.

   - [예약된 테스트](#scheduled-tests)는 `conf.d/network_path.d` 파일을 통해 구성됩니다.
   - [동적 테스트](#dynamic-tests)는 `network_path.connections_monitoring.enabled` 및 [Cloud Network Monitoring][1]을 모두 활성화하여 구성됩니다.
   - [NetFlow용 동적 테스트](#dynamic-tests-for-netflow-experimental)는 `network_path.netflow_monitoring.enabled` 및 [NetFlow Monitoring][6]을 활성화하여 구성됩니다.

### UI에 NetFlow용 동적 테스트 데이터가 없음 {#no-dynamic-tests-for-netflow-data-in-the-ui}

`origin:netflow`를 포함하는 경로가 [Network Path][4] UI에 나타나지 않으면 다음을 확인하세요.

1. Agent 버전이 `7.81+`입니다.
2. [NetFlow Monitoring][6]이 활성화되어 있고 흐름을 수신하고 있습니다.
3. 트레이스라우트 모듈이 `system-probe.yaml`에서 활성화되어 있습니다.
4. `network_path.netflow_monitoring.enabled` 및 `network_path.collector.monitor_ip_without_domain`이 `datadog.yaml`에서 `true`로 설정되어 있습니다.
5. `network_path.collector.filters` 구성이 모니터링하려는 대상 IP를 제외하고 있지 않습니다.

NetFlow용 동적 테스트는 대상 필터가 평가되기 전에 소스 IP가 Agent 호스트에 할당된 NetFlow 레코드를 자동으로 건너뜁니다. 이는 자체 예약 루프를 방지하기 위한 것이며 예상되는 동작입니다. Agent 소스 트래픽이 다른 소스 IP에서 나타나는 NAT 또는 별칭 사례의 경우, `network_path.collector.source_excludes`를 사용하여 해당 소스 IP를 제외하세요.

그런 다음 Network Path UI를 `origin:netflow`로 필터링하세요.

### 오류: 상태 코드: 404 {#error-status-code-404}

다음과 같은 오류가 발생하는 경우

   ```text
   Error: failed to trace path: traceroute request failed: Probe Path <path>, url: <url>, status code: 404
   ```

   - 이는 트레이스라우트 모듈이 활성화되지 않았음을 나타냅니다. `system-probe.yaml` 파일에서 트레이스라우트 모듈이 활성화되어 있는지 확인하세요.



## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/network_monitoring/cloud_network_monitoring/setup/
[2]: /ko/agent/configuration/proxy/?tab=linux
[3]: /ko/help
[4]: https://app.datadoghq.com/network/path
[5]: https://github.com/DataDog/datadog-agent/blob/main/cmd/agent/dist/conf.d/network_path.d/conf.yaml.example
[6]: /ko/network_monitoring/netflow/
[7]: /ko/network_monitoring/network_path/
[8]: /ko/network_monitoring/network_path/setup/#filter-syntax
[9]: https://app.datadoghq.com/network
[15]: /ko/synthetics/network_path_tests/
[16]: /ko/remote_configuration/
[17]: /ko/remote_configuration/#enable-remote-configuration