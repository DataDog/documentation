---
description: 송신(egress) 허용 및 차단 목록을 사용하여 Synthetic Monitoring 프라이빗 위치의 네트워크 액세스를 제한하세요.
further_reading:
- link: synthetics/platform/private_locations/configuration
  tag: 설명서
  text: 프라이빗 위치 구성
- link: synthetics/platform/private_locations/dimensioning
  tag: 설명서
  text: 프라이빗 위치 규모 산정
title: 프라이빗 위치 네트워크 보안 강화
---
## 개요 {#overview}

<div class="alert alert-warning"><strong>작업 필요</strong>: 명시적으로 설정하지 않고 Worker 버전 1.76.0 이상으로 업그레이드할 때 <code>enableDefaultBlockedIpRanges</code>옵션을 명시적으로 설정하지 않으면 프라이빗 또는 예약된 IP 주소를 대상으로 하는 테스트가 실패합니다. 이러한 테스트가 실패하지 않도록 하려면 다음 허용 목록 <code>allowedIPRanges</code>에 해당 주소를 추가하세요. 중요 인프라를 대상으로 하는 테스트는 <a href="#critical-infrastructure-blocking">중요 인프라 차단</a>을 참조하세요.</div>

프라이빗 위치 Worker는 구성에서 아웃바운드(송신) 네트워크 액세스를 제한하지 않는 한, 기본 호스트가 도달할 수 있는 모든 엔드포인트에 도달할 수 있습니다. 제한이 없으면 프라이빗 위치에서 테스트를 생성할 수 있는 모든 사용자가 해당 테스트의 대상을 도달 가능한 모든 주소로 지정할 수 있습니다.

이 위험을 줄이려면 다음 조치를 취하세요.

Worker 구성에서 - [허용 및 차단 목록으로 송신 제한](#restrict-egress-with-allow-and-block-lists)을 설정하세요. 이 목록은 프라이빗 위치에서 실행되는 모든 테스트 유형에 적용됩니다.
- [중요 인프라 차단](#critical-infrastructure-blocking)을 켜진 상태로 유지하세요.
- [권장 기본값](#recommended-defaults)을 적용하세요.
- [프록시 설정](#proxy-settings)을 구성하세요.

## 허용 및 차단 목록으로 송신 제한 {#restrict-egress-with-allow-and-block-lists}

Worker는 테스트가 도달할 수 있는 주소와 호스트 이름을 제어하기 위한 5가지 옵션을 지원합니다. 전체 참조는 [모든 구성 옵션][1]을 확인하세요.

| 옵션 | 유형 | 기본값 | 효과 |
|--------|------|---------|--------|
| [`enableDefaultBlockedIpRanges`][1] | 불리언 | `true` (Worker 버전 1.76.0 이상에서, 이전 버전에서는 `false`) | 예약된 IP 대역과 프라이빗 IP 대역을 차단합니다([기본 차단 범위](#default-blocked-ranges) 참조). |
| [`blockedIPRanges`][1] | IP 계열별 문자열 배열 | 없음 | 추가 IP 주소 또는 CIDR 대역을 차단합니다. |
| [`allowedIPRanges`][1] | IP 계열별 문자열 배열 | 없음 | 차단 목록에 의해 차단되는 IP 주소 또는 CIDR 대역을 허용합니다. |
| [`blockedDomainNames`][1] | 문자열 배열 | 없음 | 호스트 이름을 차단합니다. `*.example.com`과 같은 와일드카드를 허용합니다. |
| [`allowedDomainNames`][1] | 문자열 배열 | 없음 | 차단 목록에서 차단된 호스트 이름을 허용합니다. 와일드카드를 허용합니다. |

Worker는 다음 순서로 목록을 평가합니다.

1. DNS 조회 전에 Worker가 호스트 이름을 확인합니다. `allowedDomainNames`와 일치하는 호스트 이름은 허용되며, Worker는 해당 요청에 대한 IP 검사를 건너뜁니다. `blockedDomainNames`와 일치하는 호스트 이름은 차단됩니다.
2. DNS 조회 후에 Worker가 조회된 IP 주소를 확인합니다. `allowedIPRanges`에 포함된 주소는 허용됩니다. `blockedIPRanges`에 포함된 주소나 `enableDefaultBlockedIpRanges`가 `true`일 때 기본 차단 범위에 포함된 주소는 차단됩니다.

허용 목록이 차단 목록보다 우선합니다. 차단된 IP 범위가 없으면 `allowedIPRanges`는 아무런 효과가 없습니다. 이 경우 Worker는 시작 시 경고를 기록합니다.

<div class="alert alert-warning">다음 <code>allowedDomainNames</code> 목록에 포함된 호스트 이름은 모든 IP 검사를 우회합니다. 허용된 호스트 이름이 프라이빗 또는 메타데이터 주소로 해석되면 테스트에서 해당 주소에 도달할 수 있습니다.</div>

### 기본 차단 범위 {#default-blocked-ranges}

`enableDefaultBlockedIpRanges` 옵션은 예약된 IP 범위와 프라이빗 IP 범위를 차단합니다. 기본값은 Worker 버전에 따라 다릅니다.

- **1.76.0 이상**: 직접 옵션을 설정하지 않은 경우 `true`(기본값)
- **1.76.0 미만**: `false`

<div class="alert alert-info">다음 세 가지 방법 중 하나로 <code>enableDefaultBlockedIpRanges</code> 옵션을 설정할 수 있습니다. 구성 파일에서 직접 설정하거나 <code>DATADOG_ENABLE_DEFAULT_BLOCKED_IP_RANGES</code> 환경 변수 또는 <code>--enableDefaultBlockedIpRanges</code> 명령줄 옵션을 사용하세요. 이 위치 중 하나에서 이를 <code>false</code> 로 설정하면 새로운 기본값이 적용되지 않으며 Worker는 이러한 범위를 차단하지 않습니다.</div>

`enableDefaultBlockedIpRanges`가 `true`인 경우, Worker는 다음 IPv4 범위를 차단합니다.

- `0.0.0.0/8`, `10.0.0.0/8`, `100.64.0.0/10`, `127.0.0.0/8`, `169.254.0.0/16`, `172.16.0.0/12`, `192.168.0.0/16`
- `192.0.0.0/24`, `192.0.2.0/24`, `192.31.196.0/24`, `192.52.193.0/24`, `192.88.99.0/24`, `192.175.48.0/24`, `198.18.0.0/15`, `198.51.100.0/24`, `203.0.113.0/24`
- `224.0.0.0/4`, `240.0.0.0/4`, `255.255.255.255/32`

또한 `::1/128`, `fc00::/7`, `fe80::/10`, `::ffff:0:0/96`, `2002::/16`을 포함한 IPv6 특수 목적 범위도 차단합니다. 이 범위는 IANA [IPv4][2] 및 [IPv6][3] 특수 목적 주소 레지스트리에서 가져온 것입니다.

**참고**: 기본 목록에는 `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`과 같은 프라이빗 범위가 포함되어 있습니다. 프라이빗 위치에서 내부 애플리케이션을 테스트하는 경우 해당 주소 범위를 `allowedIPRanges`에 추가하세요.

## 중요 인프라 차단 {#critical-infrastructure-blocking}

Worker 버전 1.76.0 이상에서는 Worker가 기본적으로 중요 인프라에 대한 요청을 차단합니다. 이 차단은 다음 서비스에 적용됩니다.

- HashiCorp Vault
- HashiCorp Consul
- HashiCorp Nomad
- Kubernetes API
- kubelet
- etcd
- Docker Engine

Worker는 다음 두 가지 방법으로 이러한 요청을 식별합니다.

- **요청 경로 및 헤더**: HTTP, 다단계, WebSocket 및 브라우저 테스트에서 Worker는 서비스의 식별 패턴과 일치하는 요청을 차단합니다. 예를 들어, `X-Vault-Token` 헤더나 `/v1/kv/data/` 경로를 차단합니다.
- **Kubernetes API 주소**: 프라이빗 위치가 Kubernetes에서 실행될 때, Worker는 클러스터의 Kubernetes API 주소도 차단합니다. 이 차단은 모든 테스트 유형과 `kubernetes.default` 호스트 이름에 적용됩니다.

이 차단은 `allowedIPRanges` 및 `allowedDomainNames`보다 우선하므로, 허용 목록 항목을 사용해도 테스트가 이러한 서비스에 도달할 수 없습니다. 차단된 요청이 있으면 서비스 이름을 명시한 오류와 함께 테스트가 실패합니다.

```text
Request denied because it matches a <SERVICE_NAME> signature (<SIGNATURE>). A private location administrator can allow it with the allowCriticalInfraRequests option.
```

테스트가 이러한 서비스에 도달하도록 허용하려면 다음 위치 중 한 곳에서 [`allowCriticalInfraRequests`][1]의 값을 `true`로 설정하세요.

- 구성 파일: `"allowCriticalInfraRequests": true`
- 명령줄: `--allowCriticalInfraRequests`
- 환경: `DATADOG_ALLOW_CRITICAL_INFRA_REQUESTS=true`

## 권장 기본값 {#recommended-defaults}

Datadog은 다음 구성을 권장합니다.

- `enableDefaultBlockedIpRanges`의 설정을 `true`로 유지하세요. Worker 버전 1.76.0 이상에서는 구성 파일, 환경 변수 또는 명령줄 옵션에서 해당 값을 설정하지 않으면 Worker가 `true`를 사용합니다. 이전 Worker 버전에서는 해당 값을 `true`로 설정하세요.
- 테스트가 [중요 인프라 차단](#critical-infrastructure-blocking)에 나열된 서비스에 도달해야 하는 경우를 제외하고 `allowCriticalInfraRequests`의 설정을 `false`로 유지하세요.
- 테스트에 필요한 범위만 `allowedIPRanges`에 추가하세요. 가능한 가장 작은 범위를 사용하고, 단일 호스트의 경우 `/32`(IPv4) 또는 `/128`(IPv6)를 사용하세요.
- DNS 레코드를 제어하는 호스트 이름에만 `allowedDomainNames`을 사용하세요.
- 필요시, 테스트를 알려진 호스트 이름 세트로 제한하려면 `blockedDomainNames`의 값을 `*`로 설정하고 테스트에 필요한 호스트 이름을 `allowedDomainNames`에 나열하세요. `*` 항목은 모든 호스트 이름과 일치하므로, Worker는 명시적으로 허용되지 않은 모든 호스트 이름을 차단합니다.

다음 예시는 기본 범위를 차단하고 하나의 내부 애플리케이션 서브넷과 하나의 호스트 이름을 허용합니다.

{{< tabs >}}
{{% tab "JSON 구성" %}}

```json
{
  "enableDefaultBlockedIpRanges": true,
  "allowedIPRanges": {
    "4": ["10.20.30.0/24"]
  },
  "allowedDomainNames": ["app.internal.example.com"]
}
```

{{% /tab %}}
{{% tab "Docker" %}}

```shell
docker run --rm --cap-add=NET_ADMIN -v $PWD/worker-config.json:/etc/datadog/synthetics-check-runner.json \
  datadog/synthetics-private-location-worker \
  --enableDefaultBlockedIpRanges \
  --allowedIPRanges.4="10.20.30.0/24" \
  --allowedDomainNames="app.internal.example.com"
```

{{% /tab %}}
{{% tab "Helm" %}}

`configFile`에 전달하는 JSON 구성에 옵션을 병합하세요.

```yaml
configFile: |-
  {
    "enableDefaultBlockedIpRanges": true,
    "allowedIPRanges": {
      "4": ["10.20.30.0/24"]
    },
    "allowedDomainNames": ["app.internal.example.com"]
  }
```

`configSecret`을 사용하여 자체 시크릿에서 구성을 관리하는 경우, 해당 시크릿에 동일한 옵션을 추가하세요.

{{% /tab %}}
{{< /tabs >}}

## 프록시 설정 {#proxy-settings}

허용 및 차단 목록은 테스트 트래픽에 적용됩니다. 다음 표는 각 프록시 설정에 적용되는 검사를 보여줍니다.

| 프록시 | 트래픽 | 적용되는 검사 |
|-------|---------|-------------------|
| [`proxyDatadog`][4] | Worker에서 Datadog으로의 요청 | 허용 및 차단 목록은 이 트래픽에 적용되지 않습니다. |
| {{< ui >}}Proxy URL{{< /ui >}}을 사용하는 HTTP 테스트(`request.proxy.url`) | 테스트 요청 | 프록시 URL 및 대상 URL |
| [`proxyTestRequests`][4]를 사용하는 HTTP 테스트 | {{< ui >}}Proxy URL{{< /ui >}}을 설정하지 않은 HTTP 테스트의 테스트 요청 | 프록시 URL 및 대상 URL |

### Datadog으로 향하는 Worker 트래픽 {#worker-traffic-to-datadog}

`blockedIPRanges`, `allowedIPRanges`, `blockedDomainNames`, `allowedDomainNames` 및 [기본 차단 범위](#default-blocked-ranges)가 테스트 트래픽에 적용됩니다. 이는 [`proxyDatadog`][4]에 설정한 프록시를 통해 전송된 요청을 포함하여, Worker가 Datadog으로 보내는 요청에는 적용되지 않습니다. 이 트래픽을 제어하려면 네트워크 또는 프록시에서 송신 규칙을 사용하세요.

### 프록시를 통한 테스트 요청 {#test-requests-through-a-proxy}

HTTP 테스트는 [{{< ui >}}Proxy URL{{< /ui >}}][5] 고급 옵션(`request.proxy.url`)을 사용하여 프록시를 통해 요청을 보낼 수 있습니다. {{< ui >}}Proxy URL{{< /ui >}}을 설정하지 않는 HTTP 테스트는 대상이 `proxyTestRequestsBypassList`와 일치하지 않는 한 [`proxyTestRequests`][4]에 설정된 프록시를 사용합니다. 두 프록시 소스 모두에 대해 Worker는 요청 전에 허용 및 차단 목록을 대상 URL과 프록시 URL에 적용합니다. HTTP 또는 HTTPS 프록시를 사용하면 프록시가 대상 호스트 이름을 해석합니다. 도메인 목록은 대상 호스트 이름에 적용됩니다. IP 목록은 프록시 주소에 적용되며, 프록시가 대상에 대해 해석한 주소에는 적용되지 않습니다.

`http://203.0.113.10:3128`과 같이 IP 주소를 사용하는 프록시 URL의 경우 Worker는 IP 목록을 적용합니다. `blockedDomainNames`의 `*` 항목을 포함한 도메인 목록은 호스트 이름에만 적용됩니다. IP 주소를 사용하는 `proxyTestRequests` URL의 경우, Worker 버전 1.76.0 이상에서 IP 목록이 적용됩니다. 이전 버전은 DNS 조회를 통해 HTTP 및 HTTPS `proxyTestRequests` 호스트 이름에만 목록을 적용합니다.

HTTP 또는 HTTPS 프록시가 `10.0.0.0/8`과 같은 기본 차단 범위에 있는 경우, 해당 주소를 `allowedIPRanges`에 추가하거나 호스트 이름을 `allowedDomainNames`에 추가하세요. 프록시된 HTTP 테스트가 프록시에 연결하려면 이 항목이 필요합니다.

### 권장 프록시 설정 {#recommended-proxy-settings}

{{< ui >}}Proxy URL{{< /ui >}} 옵션의 경우:

- 프라이빗 위치의 테스트가 프록시를 사용하지 않게 하려면 프록시 호스트 이름을 `blockedDomainNames`에 추가하세요. IP 주소를 사용하는 프록시 URL의 경우 해당 주소를 `blockedIPRanges`에 추가하세요.
- 테스트를 알려진 호스트 이름 세트로 제한하려면 `blockedDomainNames`를 `*`로 설정하고 [권장 기본값](#recommended-defaults)에 설명된 대로 테스트에 필요한 호스트 이름을 `allowedDomainNames`에 나열하세요. 테스트가 사용하는 프록시의 호스트 이름을 포함하세요.
- 프록시가 허용하는 목적지를 제한하세요.

`proxyTestRequests`의 경우:

- 프록시가 허용하는 목적지를 테스트에 필요한 호스트로 제한하세요. {{< ui >}}Proxy URL{{< /ui >}}을 설정하지 않는 모든 HTTP 테스트는 이 프록시를 사용하므로 프록시 규칙이 이 트래픽을 제어합니다.
- 테스트가 도달해서는 안 되는 호스트 이름을 `blockedDomainNames`에 추가하세요. Worker는 요청을 프록시에 보내기 전에 대상 호스트 이름에 도메인 목록을 적용합니다.
- `blockedDomainNames`를 `*`로 설정하는 경우 `proxyTestRequests` 호스트 이름을 `allowedDomainNames`에 추가하세요. 도메인 목록은 프록시 호스트 이름에도 적용되므로 프록시를 사용하는 테스트에는 이 항목이 필요합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/synthetics/platform/private_locations/configuration/#all-configuration-options
[2]: https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml
[3]: https://www.iana.org/assignments/iana-ipv6-special-registry/iana-ipv6-special-registry.xhtml
[4]: /ko/synthetics/platform/private_locations/configuration/#proxy-configuration
[5]: /ko/synthetics/api_tests/http_tests/#advanced-options