---
aliases:
- /ko/tests/network/
further_reading:
- link: /tests/setup/
  tag: 설명서
  text: 사용 중인 언어에 맞는 Test Optimization 설정
- link: /tests/containers/
  tag: 설명서
  text: 컨테이너 내 테스트를 위한 환경 변수 전달하기
- link: /tests/troubleshooting/
  tag: 설명서
  text: Test Optimization 문제 해결
title: 네트워크 설정
---
<div class="alert alert-danger">
트레이서는 항상 Datadog으로 향하는 트래픽을 시작합니다. Datadog에서 SDK 방향으로 시작되는 세션은 없습니다.
</div>

## 대상 {#destinations}

트레이서가 액세스하는 네트워크 엔드포인트는 Datadog 사이트에 따라 다릅니다.
[Datadog 사이트][1]에 따른 대상을 보려면 오른쪽의 `DATADOG SITE` 선택기를 클릭하세요.

테스트가 실행되는 호스트에서 다음 HTTP 엔드포인트에 액세스할 수 있어야 합니다.

- `api.`{{< region-param key="dd_site" code="true" >}}
- `citestcycle-intake.`{{< region-param key="dd_site" code="true" >}}
- `citestcov-intake.`{{< region-param key="dd_site" code="true" >}}
- `http-intake.logs.`{{< region-param key="dd_site" code="true" >}}
- `instrumentation-telemetry-intake.`{{< region-param key="dd_site" code="true" >}}
- `webhook-intake.`{{< region-param key="dd_site" code="true" >}}

### 정적 IP 주소 {#static-ip-addresses}

이 도메인 중 일부는 고정 IP 주소 집합을 가리키는 **CNAME** 레코드입니다. 이러한 주소는 `https://ip-ranges.`{{< region-param key="dd_site" code="true" >}}의 VPC CIDR 블록에 대해 아웃바운드 포트 443이 허용되지 않았을 수 있습니다.

정보는 이 스키마를 따른 JSON 형식으로 구조화됩니다.

{{< code-block lang="text" disable_copy="true" >}}
{
  "version": 1,                          // <-- incremented every time this information is changed
  "modified": "YYYY-MM-DD-HH-MM-SS",     // <-- timestamp of the last modification
  "<SECTION-NAME>": {                    // <-- the section for a specific service
      "prefixes_ipv4": [                 // <-- list of IPv4 CIDR blocks
        "a.b.c.d/x",
        ...
      ],
      "prefixes_ipv6": [                 // <-- list of IPv6 CIDR blocks
        ...
      ]
  },
  ...
}
{{< /code-block >}}

각 섹션에는 전용 엔드포인트가 있습니다. 예를 들어 `https://ip-ranges.{{< region-param key="dd_site" >}}/api.json`.

### 포함 {#inclusion}

`ip-ranges`를 모두 포함 목록에 추가하세요. 어느 시점이든 전체 주소 중 일부만 활성 상태이지만, 정기적인 네트워크 운영 및 유지 관리로 인해 시간이 지남에 따라 전체 집합 내에서 변동이 발생합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/getting_started/site/