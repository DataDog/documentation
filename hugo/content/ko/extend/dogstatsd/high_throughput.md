---
aliases:
- /ko/developers/dogstatsd/high_throughput/
description: 높은 처리량을 위한 DogStatsD 최적화
further_reading:
- link: extend/dogstatsd
  tag: 설명서
  text: DogStatsD 소개
- link: extend/libraries
  tag: 설명서
  text: 공식 및 커뮤니티에서 생성한 API 및 DogStatsD 클라이언트 라이브러리
title: 대량의 메트릭 전송
---
DogStatsD는 애플리케이션에서 생성된 메트릭을 전송 프로토콜을 통해 [Agent][1]로 전송하는 방식으로 작동합니다. 이 프로토콜은 UDP(User Datagram Protocol) 또는 [UDS(Unix Domain Socket)][2]일 수 있습니다.

DogStatsD를 사용하여 단일 Agent로 대량의 메트릭을 보낼 때 적절한 조치를 취하지 않으면 다음과 같은 증상이 나타나는 것이 일반적입니다.

- 높은 Agent CPU 사용량
- 데이터그램/메트릭 손실
- DogStatsD 클라이언트 라이브러리(UDS) 오류 반환

대부분의 경우 아래에 설명된 몇 가지 구성 옵션을 조정하여 이러한 증상을 완화할 수 있습니다.

<div class="alert alert-info">
<a href="/agent/configuration/agent-data-plane/">Agent Data Plane</a>은 향상된 CPU 및 메모리 효율성으로 대용량 커스텀 메트릭 워크로드를 처리하기 위한 미리 보기 기능입니다. <a href="/agent/configuration/agent-data-plane/#enable-the-agent-data-plane">Agent 구성</a>에서 이 미리 보기 기능을 활성화할 수 있습니다.
</div>

## 일반적인 팁 {#general-tips}

### Datadog 공식 클라이언트 사용 {#use-datadog-official-clients}

Datadog은 모든 주요 프로그래밍 언어에 대해 최신 버전의 [공식 DogStatsD 클라이언트][3]를 사용할 것을 권장합니다.

### 클라이언트에서 버퍼링 활성화 {#enable-buffering-on-your-client}

일부 StatsD 및 DogStatsD 클라이언트는 기본적으로 데이터그램당 하나의 메트릭을 보냅니다. 이는 클라이언트, 운영 체제 및 Agent에 상당한 오버헤드를 추가합니다. 클라이언트가 하나의 데이터그램에 여러 메트릭을 버퍼링하는 것을 지원하는 경우, 이 옵션을 활성화하면 눈에 띄는 개선 효과를 얻을 수 있습니다.

<div class="alert alert-info">
  버퍼링을 지원하는 커뮤니티 지원 DogStatsD 클라이언트를 사용하는 경우, Agent 측 데이터그램당 버퍼 크기(기본값 8KB, Agent에서 구성 가능 <code>dogstatsd_buffer_size</code>)와 네트워크/OS의 최대 데이터그램 크기를 초과하지 않도록 최대 데이터그램 크기를 설정하세요.
</div>

[공식 DogStatsD 지원 클라이언트][3]에 대한 몇 가지 예시는 다음과 같습니다.

{{< programming-lang-wrapper langs="go,python,ruby,java,.NET,PHP" >}}
{{< programming-lang lang="go" >}}

기본적으로 Datadog의 공식 Golang 라이브러리 [DataDog/datadog-go][1]는 버퍼링을 사용합니다. 각 패킷의 크기와 메시지 수는 `UDS` 및 `UDP`에 대해 서로 다른 기본값을 사용합니다. 클라이언트 구성에 대한 자세한 내용은 [DataDog/datadog-go][1]를 참조하세요.

```go
package main

import (
        "log"
        "github.com/DataDog/datadog-go/v5/statsd"
)

func main() {
  // In this example, metrics are buffered by default with the correct default configuration for UDP.
  statsd, err := statsd.New("127.0.0.1:8125")
  if err != nil {
    log.Fatal(err)
  }

  statsd.Gauge("example_metric.gauge", 1, []string{"env:dev"}, 1)
}
```

[1]: https://github.com/DataDog/datadog-go
{{< /programming-lang >}}
{{< programming-lang lang="python" >}}

Datadog의 공식 Python 라이브러리 [datadogpy][1]를 사용하여 아래 예제는 최소한의 패킷으로 메트릭을 전송하는 버퍼링된 DogStatsD 클라이언트를 사용합니다. 버퍼링을 사용하면 패킷 크기 제한에 도달할 때와 300ms마다(구성 가능) 자동으로 플러시가 수행됩니다.

```python
from datadog import DogStatsd


# If using client v0.43.0+
dsd = DogStatsd(host="127.0.0.1", port=8125, disable_buffering=False)
dsd.gauge('example_metric.gauge_1', 123, tags=["environment:dev"])
dsd.gauge('example_metric.gauge_2', 1001, tags=["environment:dev"])
dsd.flush()  # Optional manual flush

# If using client before v0.43.0, context manager is needed to use buffering
dsd = DogStatsd(host="127.0.0.1", port=8125)
with dsd:
    dsd.gauge('example_metric.gauge_1', 123, tags=["environment:dev"])
    dsd.gauge('example_metric.gauge_2', 1001, tags=["environment:dev"])
```

<div class="alert alert-danger">
  기본적으로 Python DogStatsD 클라이언트 인스턴스(글로벌 <code>statsd</code> 인스턴스 포함)는 프로세스 전체에서 공유할 수 없지만, 스레드 안전(thread-safe)합니다. 이 때문에, 상위 프로세스와 각 하위 프로세스가 클라이언트의 자체 인스턴스를 생성하거나 명시적으로 버퍼링을 비활성화해야 합니다( <code>disable_buffering</code> 에서 <code>True</code>로 설정). 자세한 내용은 <a href="https://datadogpy.readthedocs.io/en/latest/#datadog-dogstatsd">datadog.dogstatsd</a> 설명서를 참조하세요.
</div>


[1]: https://github.com/DataDog/datadogpy
{{< /programming-lang >}}
{{< programming-lang lang="ruby" >}}

Datadog의 공식 Ruby 라이브러리 [dogstatsd-ruby][1]를 사용하여 아래 예제는 플러시가 트리거될 때 메트릭을 하나의 패킷으로 전송하는 버퍼링된 DogStatsD 클라이언트 인스턴스를 생성합니다.

```ruby
require 'datadog/statsd'

statsd = Datadog::Statsd.new('127.0.0.1', 8125)

statsd.increment('example_metric.increment', tags: ['environment:dev'])
statsd.gauge('example_metric.gauge', 123, tags: ['environment:dev'])

# synchronous flush
statsd.flush(sync: true)
```

{{< /programming-lang >}}
{{< programming-lang lang="java" >}}


Datadog의 공식 Java 라이브러리 [java-dogstatsd-client][1]를 사용하여 아래 예제는 최대 패킷 크기가 1500바이트인 버퍼링된 DogStatsD 클라이언트 인스턴스를 생성하며, 이는 이 클라이언트 인스턴스에서 전송되는 모든 메트릭이 버퍼링되어 길이가 최대 `1500`인 패킷으로 전송된다는 뜻입니다.

```java
import com.timgroup.statsd.NonBlockingStatsDClient;
import com.timgroup.statsd.StatsDClient;
import java.util.Random;

public class DogStatsdClient {

    public static void main(String[] args) throws Exception {

        StatsDClient Statsd = new NonBlockingStatsDClientBuilder()
            .prefix("namespace").
            .hostname("127.0.0.1")
            .port(8125)
            .maxPacketSizeBytes(1500)
            .build();

        Statsd.incrementCounter("example_metric.increment", ["environment:dev"]);
        Statsd.recordGaugeValue("example_metric.gauge", 100, ["environment:dev"]);
    }
}
```


[1]: https://github.com/DataDog/java-dogstatsd-client
{{< /programming-lang >}}
{{< programming-lang lang=".NET" >}}
Datadog의 공식 C# 라이브러리 [dogstatsd-csharp-client][1]를 사용하여 아래 예제는 전송 방식으로 UDP를 사용하는 DogStatsD 클라이언트를 생성합니다.

```csharp
using StatsdClient;

public class DogStatsdClient
{
    public static void Main()
    {
        var dogstatsdConfig = new StatsdConfig
        {
            StatsdServerName = "127.0.0.1",
            StatsdPort = 8125,
        };

        using (var dogStatsdService = new DogStatsdService())
        {
            if (!dogStatsdService.Configure(dogstatsdConfig))
                throw new InvalidOperationException("Cannot initialize DogstatsD. Set optionalExceptionHandler argument in the `Configure` method for more information.");

            // Counter and Gauge are sent in the same datagram
            dogStatsdService.Counter("example_metric.count", 2, tags: new[] { "environment:dev" });
            dogStatsdService.Gauge("example_metric.gauge", 100, tags: new[] { "environment:dev" });
        }
    }
}
```


[1]: https://github.com/DataDog/dogstatsd-csharp-client
{{< /programming-lang >}}
{{< programming-lang lang="PHP" >}}

Datadog의 공식 PHP 라이브러리 [php-datadogstatsd][1]를 사용하여 아래 예제는 블록이 완료될 때 메트릭을 하나의 패킷으로 전송하는 버퍼링된 DogStatsD 클라이언트 인스턴스를 생성합니다.

```php
<?php

require __DIR__ . '/vendor/autoload.php';

  use DataDog\BatchedDogStatsd;

$client = new BatchedDogStatsd(
  array('host' => '127.0.0.1',
          'port' => 8125,
     )
);

$client->increment('example_metric.increment', array('environment'=>'dev'));
$client->increment('example_metric.increment', $sampleRate->0.5 , array('environment'=>'dev'));
```


[1]: https://github.com/DataDog/php-datadogstatsd
{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}

### 메트릭 샘플링{#sample-your-metrics}

클라이언트에 샘플링 비율 값을 설정하여 DogStatsD 클라이언트에서 Agent로의 트래픽을 줄일 수 있습니다. 예를 들어, `0.5`의 샘플링 비율은 전송되는 UDP 패킷 수를 절반으로 줄입니다. 이 솔루션은 트래픽을 줄이는 대신 정확도와 세분성이 약간 떨어지는 트레이드오프가 있습니다.

자세한 정보와 코드 예제는 [DogStatsD '샘플링 비율' 매개변수 설명][4]을 참조하세요.

### UDS(Unix Domain Socket)를 통한 DogStatsD 사용{#use-dogstatsd-over-uds-unix-domain-socket}

UDS는 [DogStatsD 페이로드 전송][2]에 사용되는 프로세스 간 통신 프로토콜입니다. UDP와 비교했을 때 오버헤드가 적고 시스템에서 DogStatsD의 전반적인 풋프린트를 낮춥니다.

### 클라이언트 측 집계{#client-side-aggregation}

클라이언트 라이브러리는 클라이언트 측에서 메트릭을 집계하여 Datadog Agent에 제출해야 하는 메시지 수를 줄이고 IO 성능과 처리량을 향상시킬 수 있습니다.

{{< programming-lang-wrapper langs="go,java,.NET" >}}
{{< programming-lang lang="go" >}}

클라이언트 측 집계는 Go 클라이언트 v5.0.0부터 사용할 수 있습니다.

자세한 내용은 [클라이언트 측 집계][1]를 참조하세요.

[1]: https://github.com/DataDog/datadog-go#client-side-aggregation
{{< /programming-lang >}}
{{< programming-lang lang="java" >}}

클라이언트 측 집계는 java-dogstatsd-client 버전 2.11.0 이상에서 사용할 수 있으며, 버전 3.0.0부터는 기본적으로 활성화됩니다.

```java
StatsDClient Statsd = new NonBlockingStatsDClientBuilder()
    // regular setup
    .enableAggregation(true)
    .build();
```

클라이언트 측 집계는 게이지, 카운터 및 세트에 사용할 수 있습니다.

자세한 내용은 [클라이언트 측 집계][1]를 참조하세요.

[1]: https://github.com/DataDog/java-dogstatsd-client#aggregation
{{< /programming-lang >}}

{{< programming-lang lang=".NET" >}}

클라이언트 측 집계는 DogStatsD C# 클라이언트 v7.0.0 이상에서 사용할 수 있으며 기본적으로 활성화되어 있습니다. 클라이언트 측 집계는 게이지, 카운터 및 세트에 사용할 수 있습니다.

```csharp
var dogstatsdConfig = new StatsdConfig
{
    StatsdServerName = "127.0.0.1",
    StatsdPort = 8125,
    ClientSideAggregation = new ClientSideAggregationConfig()
};
```


자세한 내용은 [DogStatsD for C# 저장소][1]를 참조하세요.

[1]: https://github.com/DataDog/dogstatsd-csharp-client#client-side-aggregation
{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

### 패킷 손실을 제한하기 위한 여러 메트릭 처리 파이프라인 실행 {#run-multiple-metrics-processing-pipelines-to-limit-packet-drops}

DogStatsD 서버가 UDS를 사용하고 높은 처리량에서 패킷을 삭제하는 경우, 서버가 더 많은 CPU를 사용하도록 구성하면 처리 속도가 향상되고 패킷 손실이 감소할 수 있습니다.

클라이언트 텔레메트리에 패킷 손실이 나타나고 서버가 사용 가능한 자원이 더 있더라도 CPU 2개 또는 코어 2개를 초과하여 사용하지 않는 경우, DogStatsD 서버를 구성할 수도 있습니다.

패킷 손실을 줄이려면 다음을 수행하세요.

1. 클라이언트 큐 크기를 `8192`로 늘리세요. 자세한 내용은 클라이언트 라이브러리 구성을 참조하세요. 손실량이 감소할 수 있으며 애플리케이션이 더 많은 RAM을 사용할 수 있습니다.
2. 또한 Datadog Agent 구성에서 `dogstatsd_pipeline_autoadjust: true` 기능을 활성화할 수 있습니다. Agent는 여러 코어를 사용하여 커스텀 메트릭을 처리하므로 CPU 사용량은 높아질 수 있지만 패킷 손실은 줄어듭니다.

## 운영 체제 커널 버퍼 {#operating-system-kernel-buffers}

대부분의 운영 체제는 메트릭이 포함된 수신 UDP 및 UDS 데이터그램을 최대 크기가 정해진 버퍼에 추가합니다. 최대치에 도달하면 메트릭이 포함된 데이터그램이 삭제되기 시작합니다. 값을 조정하여 Agent가 수신 메트릭을 처리할 시간을 더 확보할 수 있습니다.

### UDP (User Datagram Protocol)를 통한 전송 {#over-udp-user-datagram-protocol}

#### Linux {#linux}

대부분의 Linux 배포판에서 커널 버퍼의 최대 크기는 기본적으로 `212992` (208 KiB)으로 설정되어 있습니다. 이는 다음 명령어를 사용하여 확인할 수 있습니다.

```bash
$ sysctl net.core.rmem_max
net.core.rmem_max = 212992
```

DogStatsD 소켓 버퍼의 최대 크기를 25MiB로 설정하려면 다음을 실행하세요.

```bash
sysctl -w net.core.rmem_max=26214400
```

이 변경 사항을 영구적으로 적용하려면 `/etc/sysctl.conf`에 다음 구성을 추가하세요.

```conf
net.core.rmem_max = 26214400
```

그런 다음 `datadog.yaml`에서 Agent `dogstatsd_so_rcvbuf` 구성 옵션을 동일한 숫자로 설정하세요.

```yaml
dogstatsd_so_rcvbuf: 26214400
```

Kubernetes에 Agent 또는 DogStatsD를 배포하는 경우 [Kubernetes의 sysctl 관련 참고 사항][5] 섹션을 참조하세요.

### UDS (Unix Domain Socket)를 통한 전송 {#over-uds-unix-domain-socket}

#### Linux {#linux-1}

UDS 소켓의 경우, 읽기 속도가 쓰기 속도보다 느리면 Linux는 내부적으로 데이터그램을 큐에 버퍼링합니다. 이 큐의 크기는 Linux가 소켓당 버퍼링하는 최대 데이터그램 수를 나타냅니다. 이 값은 다음 명령어로 조회할 수 있습니다.

```bash
sysctl net.unix.max_dgram_qlen
```

값이 < 512인 경우, 다음 명령어를 사용하여 512 이상으로 늘릴 수 있습니다.

```bash
sysctl -w net.unix.max_dgram_qlen=512
```

이 변경 사항을 영구적으로 적용하려면 `/etc/sysctl.conf`에 다음 구성을 추가합니다.

```conf
net.unix.max_dgram_qlen = 512
```

마찬가지로 `net.core.wmem_max`을 4MiB로 늘려 다음 성능을 개선할 수 있습니다.
클라이언트 쓰기 성능:

```conf
net.core.wmem_max = 4194304
```

그런 다음 `datadog.yaml`에서 Agent `dogstatsd_so_rcvbuf` 구성 옵션을 동일한 숫자로 설정합니다.

```yaml
dogstatsd_so_rcvbuf: 4194304
```

#### Kubernetes의 sysctl 관련 참고 사항 {#note-on-sysctl-in-kubernetes}

Kubernetes를 사용하여 Agent 및/또는 DogStatsD를 배포하고 위에서 언급한 sysctl을 구성하려는 경우, 컨테이너별로 값을 설정합니다. `net.*` sysctl이 네임스페이스화된 경우, 포드별로 설정할 수 있습니다. [Kubernetes 클러스터에서 sysctl 사용하기][6]에 대한 Kubernetes 문서를 참조하세요.

## 적절한 패킷 크기 보장 {#ensure-proper-packet-sizes}

Datadog Agent의 DogStatsD 서버로 적절한 크기의 패킷을 전송하여 추가적인 CPU 사용을 방지하세요. 공식 DogStatsD 클라이언트의 최신 버전은 성능에 최적화된 크기의 패킷을 전송합니다.

최신 Datadog DogStatsD 클라이언트 중 하나를 사용 중이라면 이 섹션을 건너뛸 수 있습니다.

전송된 패킷이 너무 작으면 Datadog Agent가 여러 패킷을 함께 묶어 나중에 파이프라인에서 일괄 처리합니다. 공식 DogStatsD 클라이언트는 메트릭을 그룹화하여 패킷당 메트릭 수의 최적 비율을 유지할 수 있습니다.

Datadog Agent는 DogStatsD 클라이언트가 `dogstatsd_buffer_size` 크기의 패킷을 전송할 때 최적의 성능을 발휘합니다. 패킷이 버퍼 크기보다 크면 Agent가 메트릭을 손상시키지 않고 패킷을 버퍼에 완전히 로드할 수 없으므로, 패킷 크기는 버퍼 크기를 초과해서는 안 됩니다. DogStatsD 클라이언트에서 해당 구성 필드를 사용합니다.

<div class="alert alert-info">
  <strong>UDP 참고</strong>: UDP 패킷은 일반적으로 이더넷 및 IP 계층을 통과하므로, 네트워크의 단일 이더넷 프레임보다 작은 값으로 패킷 크기를 제한하여 IP 패킷 조각화를 방지할 수 있습니다. 대부분의 경우 IPv4 네트워크는 MTU가 1500바이트로 구성되므로, 이 상황에서는 전송되는 패킷의 크기를 1472로 제한해야 합니다.
</div>

<div class="alert alert-info">
  <strong>UDS 참고</strong>: 최상의 성능을 위해 UDS 패킷 크기는 8192바이트여야 합니다.
</div>

## Agent의 최대 메모리 사용량 제한 {#limit-the-maximum-memory-usage-of-the-agent}

Agent는 DogStatsD 클라이언트가 전송하는 메트릭 버스트를 흡수하려고 시도하지만, 이를 위해서는 메모리를 사용해야 합니다. 짧은 시간 동안이라도, 그리고 이 메모리가 OS에 빠르게 반환되더라도 메모리 사용량이 급증하며, 이는 메모리 사용량 제한으로 인해 포드나 컨테이너가 제거될 수 있는 컨테이너화된 환경에서 문제가 될 수 있습니다.

애플리케이션에서 메트릭을 버스트로 전송하지 마세요. 이렇게 하면 Datadog Agent가 최대 메모리 사용량에 도달하는 것을 방지할 수 있습니다.

최대 메모리 사용량을 제한하기 위해 살펴볼 또 다른 사항은 버퍼링을 줄이는 것입니다. Agent 내 DogStatsD 서버의 주요 버퍼는 `dogstatsd_queue_size` 필드로 구성할 수 있으며(Datadog Agent 6.1.0부터), 기본값인 `1024`는 약 768MB의 최대 메모리 사용량을 유발합니다.

<div class="alert alert-danger">
  <strong>참고</strong>: 버퍼 크기를 줄이면 패킷 손실 수가 증가할 수 있습니다.
</div>

이 예제는 DogStatsD의 최대 메모리 사용량을 약 384MB로 줄입니다.

```yaml
dogstatsd_queue_size: 512
```

애플리케이션에서 발생하는 메트릭 버스트를 감지하는 데 도움이 되는 버스트 감지에 대한 다음 섹션을 참조하세요.

## 메트릭 처리 통계 및 버스트 감지 활성화 {#enable-metrics-processing-stats-and-burst-detection}

DogStatsD에는 가장 많이 처리되는 메트릭을 확인할 수 있는 통계 모드가 있습니다.

<div class="alert alert-danger">
  <strong>참고</strong>: 메트릭 통계 모드를 활성화하면 DogStatsD 성능이 저하될 수 있습니다.
</div>

통계 모드를 활성화하려면 다음 중 하나를 수행할 수 있습니다.

- 구성 파일에서 `dogstatsd_metrics_stats_enable`를 `true`로 설정합니다.
- `DD_DOGSTATSD_METRICS_STATS_ENABLE` 환경 변수를 `true`으로 설정합니다.
- 런타임에 활성화하려면 `datadog-agent config set dogstatsd_stats true` 명령을 사용합니다. `datadog-agent config set dogstatsd_stats false` 명령을 사용하여 런타임에 비활성화할 수 있습니다.

이 모드가 활성화되면 `datadog-agent dogstatsd-stats` 명령을 실행합니다. 처리된 메트릭 목록이 수신된 메트릭 기준 내림차순으로 반환됩니다.

**참고**: [Agent Data Plane][7]이 활성화된 경우, 통계 모드는 항상 사용 가능하며 별도로 활성화할 필요가 없습니다. 대신 `agent-data-plane dogstatsd stats` 명령을 실행하세요.

이 모드에서 실행되는 동안 DogStatsD 서버는 버스트 감지 메커니즘을 작동시킵니다. 버스트가 감지되면 경고 로그가 출력됩니다. 예를 들면 다음과 같습니다.

```text
A burst of metrics has been detected by DogStatSd: here is the last 5 seconds count of metrics: [250 230 93899 233 218]
```

## 클라이언트 측 텔레메트리 {#client-side-telemetry}

DogStatsD 클라이언트는 기본적으로 텔레메트리 메트릭을 Agent로 전송합니다. 이를 통해 병목 현상이 어디에서 발생하는지 더 쉽게 파악하고 해결할 수 있습니다. 각 메트릭에 클라이언트 언어와 클라이언트 버전의 태그를 지정합니다. 이러한 메트릭은 사용자 지정 메트릭으로 계산되지 않습니다.

각 클라이언트는 공통 태그 세트를 공유합니다.

| 태그                | 설명                                       | 예시                |
| ------------------ | ------------------------------------------------- | ---------------------- |
| `client`           | 클라이언트의 언어                        | `client:py`            |
| `client_version`   | 클라이언트의 버전                         | `client_version:1.2.3` |
| `client_transport` | 클라이언트가 사용하는 전송 방식(`udp` 또는 `uds`) | `client_transport:uds` |

**참고**: UDP를 사용하는 경우 클라이언트가 네트워크 오류를 감지할 수 없으며 해당 메트릭은 바이트 또는 패킷 손실을 반영하지 않습니다.

{{< programming-lang-wrapper langs="python,ruby,go,java,PHP,.NET" >}}
{{< programming-lang lang="python" >}}

Python 클라이언트 버전 `0.34.0`부터.

`datadog.dogstatsd.client.metrics`
: **메트릭 유형**: 개수<br>
애플리케이션이 DogStatsD 클라이언트로 보낸 `metrics` 수입니다(샘플링 전).

`datadog.dogstatsd.client.events`
: **메트릭 유형**: 개수<br>
애플리케이션이 DogStatsD 클라이언트로 보낸 `events` 수입니다.

`datadog.dogstatsd.client.service_checks`
: **메트릭 유형**: 개수<br>
애플리케이션이 DogStatsD 클라이언트로 보낸 `service_checks` 수입니다.

`datadog.dogstatsd.client.bytes_sent`
: **메트릭 유형**: 개수<br>
Agent로 성공적으로 전송된 바이트 수입니다.

`datadog.dogstatsd.client.bytes_dropped`
: **메트릭 유형**: 개수<br>
DogStatsD 클라이언트에서 폐기된 바이트 수입니다.

`datadog.dogstatsd.client.packets_sent`
: **메트릭 유형**: 개수<br>
Agent로 성공적으로 전송된 데이터그램 수입니다.

`datadog.dogstatsd.client.packets_dropped` 
: **메트릭 유형**: 개수<br>
DogStatsD 클라이언트에서 폐기된 데이터그램 수입니다.

텔레메트리를 비활성화하려면 `disable_telemetry` 메서드를 사용합니다.

```python
statsd.disable_telemetry()
```

클라이언트 구성에 대한 자세한 내용은 [DataDog/datadogpy][1]를 참조하세요.


[1]: https://github.com/DataDog/datadogpy
{{< /programming-lang >}}
{{< programming-lang lang="ruby" >}}

Ruby 클라이언트 버전 `4.6.0`부터 시작합니다.

`datadog.dogstatsd.client.metrics`
: **메트릭 유형**: 카운트<br>
애플리케이션이 DogStatsD 클라이언트로 보낸 `metrics` 수입니다(샘플링 전).

`datadog.dogstatsd.client.events`
: **메트릭 유형**: 카운트<br>
애플리케이션이 DogStatsD 클라이언트로 보낸 `events` 수입니다.

`datadog.dogstatsd.client.service_checks`
: **메트릭 유형**: 카운트<br>
애플리케이션이 DogStatsD 클라이언트로 보낸 `service_checks` 수입니다.

`datadog.dogstatsd.client.bytes_sent`
: **메트릭 유형**: 카운트<br>
Agent로 성공적으로 전송된 바이트 수입니다.

`datadog.dogstatsd.client.bytes_dropped`
: **메트릭 유형**: 카운트<br>
DogStatsD 클라이언트에서 폐기된 바이트 수입니다.

`datadog.dogstatsd.client.packets_sent`
: **메트릭 유형**: 카운트<br>
Agent로 성공적으로 전송된 데이터그램 수입니다.

`datadog.dogstatsd.client.packets_dropped` 
: **메트릭 유형**: 카운트<br>
DogStatsD 클라이언트에서 폐기된 데이터그램 수입니다.

텔레메트리를 비활성화하려면 `disable_telemetry` 매개변수를 `true`로 설정합니다.

```ruby
Datadog::Statsd.new('localhost', 8125, disable_telemetry: true)
```

클라이언트 구성에 대한 자세한 내용은 [DataDog/dogstatsd-ruby][1]를 참조하세요.


[1]: https://github.com/DataDog/dogstatsd-ruby
{{< /programming-lang >}}
{{< programming-lang lang="go" >}}

Go 클라이언트 버전 `3.4.0`부터 시작합니다.

`datadog.dogstatsd.client.metrics`
: **메트릭 유형**: 카운트<br>
애플리케이션이 DogStatsD 클라이언트로 보낸 `metrics` 수입니다(샘플링 및 집계 전).

`datadog.dogstatsd.client.metrics_by_type`
: **메트릭 유형**: 카운트<br>
DogStatsD 클라이언트가 샘플링 및 집계 전에 보낸 `metrics` 수이며, 메트릭 유형(`gauge`,
`set`, `count`, `timing`, `histogram` 또는 `distribution`). Go 클라이언트 v5.0.0부터 시작합니다.

`datadog.dogstatsd.client.events`
: **메트릭 유형**: 카운트<br>
애플리케이션이 DogStatsD 클라이언트로 보낸 `events` 수입니다.

`datadog.dogstatsd.client.service_checks`
: **메트릭 유형**: 카운트<br>
애플리케이션이 DogStatsD 클라이언트로 보낸 `service_checks` 수입니다.

`datadog.dogstatsd.client.bytes_sent`
: **메트릭 유형**: 카운트<br>
Agent로 성공적으로 전송된 바이트 수입니다.

`datadog.dogstatsd.client.bytes_dropped`
: **메트릭 유형**: 카운트<br>
DogStatsD 클라이언트가 폐기한 바이트 수(여기에는 `datadog.dogstatsd.client.bytes_dropped_queue` 및
`datadog.dogstatsd.client.bytes_dropped_writer`).

`datadog.dogstatsd.client.bytes_dropped_queue`
: **메트릭 유형**: 카운트<br>
DogStatsD 클라이언트 큐가 가득 차서 폐기된 바이트 수입니다.

`datadog.dogstatsd.client.bytes_dropped_writer`
: **메트릭 유형**: 카운트<br>
네트워크 시간 초과 또는 오류로 인해 Datadog에 쓰는 동안 오류가 발생하여 폐기된 바이트 수입니다.

`datadog.dogstatsd.client.packets_sent`
: **메트릭 유형**: 카운트<br>
Agent로 성공적으로 전송된 데이터그램 수입니다.

`datadog.dogstatsd.client.packets_dropped`
: **메트릭 유형**: 카운트<br>
DogStatsD 클라이언트가 폐기한 데이터그램 수(다음 항목 포함: `datadog.dogstatsd.client.packets_dropped_queue`
및 `datadog.dogstatsd.client.packets_dropped_writer`).

`datadog.dogstatsd.client.packets_dropped_queue`
: **메트릭 유형**: 카운트<br>
DogStatsD 클라이언트 큐가 가득 차서 폐기된 데이터그램 수입니다.

`datadog.dogstatsd.client.packets_dropped_writer`
: **메트릭 유형**: 카운트<br>
네트워크 시간 초과 또는 오류로 인해 Datadog에 쓰는 동안 오류가 발생하여 폐기된 데이터그램 수입니다.

`datadog.dogstatsd.client.metric_dropped_on_receive` 
: **메트릭 유형**: 카운트<br>
내부 수신 채널이 가득 차서 폐기된 메트릭 수입니다(`WithChannelMode()` 사용 시). 시작
`WithChannelMode()`가 활성화된 Go 클라이언트 v3.6.0부터.

`datadog.dogstatsd.client.aggregated_context`
: **메트릭 유형**: 카운트<br>
클라이언트 측 집계가 활성화되었을 때 클라이언트가 플러시한 총 컨텍스트 수입니다. Go v5.0.0부터
클라이언트. 이 메트릭은 집계가 활성화된 경우에만 보고됩니다(기본값).

`datadog.dogstatsd.client.aggregated_context_by_type`
: **메트릭 유형**: 카운트<br>
클라이언트 측 집계가 활성화되었을 때 메트릭 유형별로 태그가 지정되어 클라이언트가 플러시한 총 컨텍스트 수
(`gauge`, `set`, `count`, `timing`, `histogram` 또는 `distribution`). Go 클라이언트 버전 5.0.0부터. 이 메트릭은
집계가 활성화된 경우에만 보고됩니다(기본값).

텔레메트리를 비활성화하려면 `WithoutTelemetry` 설정을 사용합니다.

```go
statsd, err: = statsd.New("127.0.0.1:8125", statsd.WithoutTelemetry())
```

클라이언트 구성에 대한 자세한 내용은 [DataDog/datadog-go][1]를 참조하세요.


[1]: https://github.com/DataDog/datadog-go
{{< /programming-lang >}}
{{< programming-lang lang="java" >}}

Java 클라이언트 버전 `2.10.0`부터.

`datadog.dogstatsd.client.metrics`
: **메트릭 유형**: 카운트<br>
애플리케이션이 DogStatsD 클라이언트로 보낸 `metrics` 수입니다(샘플링 전).

`datadog.dogstatsd.client.events`
: **메트릭 유형**: 카운트<br>
애플리케이션이 DogStatsD 클라이언트로 보낸 `events` 수입니다.

`datadog.dogstatsd.client.service_checks`
: **메트릭 유형**: 카운트<br>
애플리케이션이 DogStatsD 클라이언트로 보낸 `service_checks` 수입니다.

`datadog.dogstatsd.client.bytes_sent`
: **메트릭 유형**: 카운트<br>
Agent로 성공적으로 전송된 바이트 수입니다.

`datadog.dogstatsd.client.bytes_dropped`
: **메트릭 유형**: 카운트<br>
DogStatsD 클라이언트에서 폐기된 바이트 수입니다.

`datadog.dogstatsd.client.packets_sent`
: **메트릭 유형**: 카운트<br>
Agent로 성공적으로 전송된 데이터그램 수입니다.

`datadog.dogstatsd.client.packets_dropped`
: **메트릭 유형**: 카운트<br>
DogStatsD 클라이언트에서 폐기된 데이터그램 수입니다.

`datadog.dogstatsd.client.packets_dropped_queue` 
: **메트릭 유형**: 카운트<br>
DogStatsD 클라이언트 큐가 가득 차서 폐기된 데이터그램 수입니다.

`datadog.dogstatsd.client.aggregated_context`
: **메트릭 유형**: 카운트<br>
클라이언트 측 집계가 활성화된 경우 집계된 컨텍스트 수입니다. 버전 `v2.11.0`부터.

`datadog.dogstatsd.client.aggregated_context_by_type`
: **메트릭 유형**: 카운트<br>
클라이언트 측 집계가 활성화된 경우 유형별로 집계된 컨텍스트 수입니다. 버전 `v2.13.0`부터. 이 메트릭은 `v3.0.0`부터 기본적으로 활성화되지만, `v2.13.0`에는 `enableDevMode(true)`이 필요합니다. 이 메트릭에는 `metrics_type`을 기준으로 태그가 지정됩니다.

`datadog.dogstatsd.client.metrics_by_type`
: **메트릭 유형**: 카운트<br>
유형별로 태그가 지정되어(샘플링 전) 애플리케이션에서 DogStatsD 클라이언트로 전송된 메트릭 수입니다. `enableDevMode(true)`을 사용하는 경우 버전 `v2.13.0`부터, 기본적으로는 `v3.0.0`부터 적용됩니다. 이 메트릭에는 `metrics_type`을 기준으로 태그가 지정됩니다.

텔레메트리를 비활성화하려면 `enableTelemetry(false)` 빌더 옵션을 사용합니다.

```java
StatsDClient client = new NonBlockingStatsDClientBuilder()
.hostname("localhost")
.port(8125)
.enableTelemetry(false)
.build();
```

클라이언트 구성에 대한 자세한 내용은 [DataDog/java-dogstatsd-client][1]을 참조하세요.


[1]: https://github.com/DataDog/java-dogstatsd-client
{{< /programming-lang >}}
{{< programming-lang lang="PHP" >}}

PHP 클라이언트 버전 `1.5.0`부터 텔레메트리는
`BatchedDogStatsd` 클라이언트에서는 기본적으로 활성화되고, 다음 클라이언트에서는 기본적으로 비활성화됩니다.
`DogStatsd` 클라이언트.

`datadog.dogstatsd.client.metrics`
: **메트릭 유형**: 카운트<br>
애플리케이션이 DogStatsD 클라이언트로 보낸 `metrics`의 수입니다(샘플링 전).

`datadog.dogstatsd.client.events`
: **메트릭 유형**: 카운트<br>
애플리케이션이 DogStatsD 클라이언트로 보낸 `events`의 수입니다.

`datadog.dogstatsd.client.service_checks`
: **메트릭 유형**: 카운트<br>
애플리케이션이 DogStatsD 클라이언트로 보낸 `service_checks`의 수입니다.

`datadog.dogstatsd.client.bytes_sent`
: **메트릭 유형**: 카운트<br>
Agent로 성공적으로 전송된 바이트 수입니다.

`datadog.dogstatsd.client.bytes_dropped`
: **메트릭 유형**: 카운트<br>
DogStatsD 클라이언트에서 버려진 바이트 수입니다.

`datadog.dogstatsd.client.packets_sent`
: **메트릭 유형**: 카운트<br>
Agent로 성공적으로 전송된 데이터그램 수입니다.

`datadog.dogstatsd.client.packets_dropped` 
: **메트릭 유형**: 카운트<br>
DogStatsD 클라이언트에서 버려진 데이터그램 수입니다.

텔레메트리를 활성화하거나 비활성화하려면 `disable_telemetry` 인수를 사용하세요. 주의하세요.
`DogStatsd` 클라이언트에서 텔레메트리를 사용하면 네트워크 사용량이
상당히 증가합니다. 텔레메트리를 사용할 때는 `BatchedDogStatsd`을 사용하세요.

`DogStatsd` 클라이언트에서 활성화하는 방법:

```php
use DataDog\DogStatsd;

$statsd = new DogStatsd(
array('host' => '127.0.0.1',
'port' => 8125,
'disable_telemetry' => false,
)
);
```

`BatchedDogStatsd` 클라이언트에서 텔레메트리를 비활성화하는 방법:

```php
use DataDog\BatchedDogStatsd;

$statsd = new BatchedDogStatsd(
array('host' => '127.0.0.1',
'port' => 8125,
'disable_telemetry' => true,
)
);
```

클라이언트 구성에 대한 자세한 내용은 [DataDog/php-datadogstatsd][1]을 참조하세요.

[1]: https://github.com/DataDog/php-datadogstatsd
{{< /programming-lang >}}
{{< programming-lang lang=".NET" >}}

.NET 클라이언트 버전 `5.0.0`부터.

`datadog.dogstatsd.client.metrics`
: **메트릭 유형**: 카운트<br>
애플리케이션이 DogStatsD 클라이언트로 보낸 `metrics`의 수입니다(샘플링 전).

`datadog.dogstatsd.client.events`
: **메트릭 유형**: 카운트<br>
애플리케이션이 DogStatsD 클라이언트로 보낸 `events`의 수입니다.

`datadog.dogstatsd.client.service_checks`
: **메트릭 유형**: 카운트<br>
애플리케이션이 DogStatsD 클라이언트로 보낸 `service_checks`의 수입니다.

`datadog.dogstatsd.client.bytes_sent`
: **메트릭 유형**: 카운트<br>
Agent로 성공적으로 전송된 바이트 수입니다.

`datadog.dogstatsd.client.bytes_dropped`
: **메트릭 유형**: 카운트<br>
DogStatsD 클라이언트가 버린 바이트 수입니다.

`datadog.dogstatsd.client.packets_sent`
: **메트릭 유형**: 카운트<br>
Agent로 성공적으로 전송된 데이터그램 수입니다.

`datadog.dogstatsd.client.packets_dropped`
: **메트릭 유형**: 카운트<br>
DogStatsD 클라이언트가 버린 데이터그램 수입니다.

`datadog.dogstatsd.client.packets_dropped_queue`
: **메트릭 유형**: 카운트<br>
DogStatsD 클라이언트 큐가 가득 차서 버려진 데이터그램 수입니다.

`datadog.dogstatsd.client.aggregated_context_by_type`
: **메트릭 유형**: 카운트<br>
클라이언트 측 집계가 활성화되었을 때 유형별로 집계된 컨텍스트 수입니다. 버전 `7.0.0`부터입니다.

텔레메트리를 비활성화하려면 `null`에서 `TelemetryFlushInterval`을 설정합니다.

```csharp
var dogstatsdConfig = new StatsdConfig
{
    StatsdServerName = "127.0.0.1",
    StatsdPort = 8125,
};

// Disable Telemetry
dogstatsdConfig.Advanced.TelemetryFlushInterval = null;
```

클라이언트 구성에 대한 자세한 내용은 [DataDog/dogstatsd-csharp-client][1]을 참조하세요.



[1]: https://github.com/DataDog/dogstatsd-csharp-client
{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/agent/
[2]: /ko/extend/dogstatsd/unix_socket/
[3]: /ko/extend/dogstatsd/#code
[4]: /ko/metrics/custom_metrics/dogstatsd_metrics_submission/#sample-rates
[5]: /ko/extend/dogstatsd/high_throughput/#note-on-sysctl-in-kubernetes
[6]: https://kubernetes.io/docs/tasks/administer-cluster/sysctl-cluster/
[7]: /ko/agent/configuration/agent-data-plane/#run-dogstatsd-debug-commands