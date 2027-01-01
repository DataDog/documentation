---
description: 서버 측 애플리케이션용 Datadog Feature Flags를 설정하세요.
further_reading:
- link: /feature_flags/#how-feature-flags-sdks-work
  tag: 설명서
  text: Feature Flags SDK 작동 방식
- link: /feature_flags/client/
  tag: 설명서
  text: 클라이언트 측 Feature Flags
- link: /remote_configuration/
  tag: 설명서
  text: Remote Configuration
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: 가이드
  text: 서버 측 플래그 평가 메트릭 설정
- link: /feature_flags/concepts/flag_graphs/
  tag: 개념
  text: Feature Flags 그래프
- link: /feature_flags/implementation_patterns/serverless/
  tag: 설명서
  text: 서버리스 환경 및 Feature Flags
- link: /feature_flags/concepts/configuration_sources/
  tag: 개념
  text: 서버 SDK 구성 소스
- link: /feature_flags/guide/apm_trace_enrichment/
  tag: 가이드
  text: Feature Flags에 대한 APM 트레이스 보강 설정
title: Server-Side Feature Flags
---
## 개요 {#overview}

Datadog Feature Flags 서버 SDK는 Agentless 전달을 사용하여 Datadog 관리 CDN에서 플래그 구성을 직접 수신하고 로컬에서 플래그를 평가합니다. Agentless 전달에는 Datadog Agent가 필요하지 않습니다.

SDK는 [OpenFeature 표준](https://openfeature.dev/docs/reference/intro/)을 구현합니다. 평가 API를 사용하려면 OpenFeature에 Datadog 공급자를 등록합니다.

클라이언트 및 서버 SDK를 비교하거나 평가 컨텍스트 및 버킷팅과 같은 공유 개념에 대해 알아보려면 Feature Flags 개요의 [How Feature Flags SDKs work][21] 섹션을 참조하세요.

## 시작하기 {#getting-started}

최소 설치, 구성 및 평가 예제에 사용할 언어를 선택합니다.

{{< card-grid card_width="200px" >}}
  {{< image-card href="/feature_flags/server/dotnet/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
  {{< image-card href="/feature_flags/server/go/" src="integrations_logos/go-metro.png" alt="Go" >}}
  {{< image-card href="/feature_flags/server/java/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/feature_flags/server/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/feature_flags/server/php/" src="integrations_logos/php.png" alt="PHP" >}}
  {{< image-card href="/feature_flags/server/python/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/feature_flags/server/ruby/" src="integrations_logos/ruby.png" alt="Ruby" >}}
{{< /card-grid >}}

다음 SDK 버전 이상을 사용합니다. 이는 언어 가이드 및 공유 지침의 기준입니다.

| SDK | 이 가이드를 위한 최소 버전 |
|---|---|
| Java `dd-openfeature` | 1.69.0 |
| Node.js `dd-trace` | 6.24.0 |
| Python `ddtrace` | 4.17.0 |
| .NET 트레이서 및 `Datadog.FeatureFlags.OpenFeature` | 3.57.0 및 2.3.2 |
| Ruby `datadog` | 2.49.0 |
| Go `dd-trace-go` | 2.12.0 |
| PHP `datadog/dd-trace` | 1.28.0 |

**Server** 배포 채널이 활성화된 플래그를 생성합니다. 애플리케이션 프로세스에서 Datadog [API 키][2] 및 플래그 환경을 설정합니다.

```bash
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
```

조직에서 `datadoghq.com` 이외의 사이트를 사용하는 경우 `DD_SITE`를 설정하세요. 현재 선택된 사이트에는 {{< region-param key="dd_site" code="true" >}}.

그런 다음 언어 페이지에 표시된 대로 공급자를 초기화하고 플래그를 평가합니다. PHP를 제외한 새 설정에는 Feature Flags 활성화 또는 소스 설정이 필요하지 않습니다.

```bash
# PHP requires explicit source selection before startup.
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
```

Java는 독립형 `dd-openfeature` 종속성을 사용합니다. .NET은 여전히 자동 계측과 함께 트레이서를 로드해야 합니다. PHP는 여전히 네이티브 확장이 필요합니다. 런타임 요구 사항은 각 언어 가이드를 참조하세요.

`DD_SERVICE` 와 `DD_VERSION`은 선택적 속성 지정 설정입니다. 플래그를 수신하기 위해 메트릭, 트레이싱 및 사용자 지정 폴링 설정은 필요하지 않습니다.

## 서버 SDK가 구성을 수신하는 방법 {#how-server-sdks-receive-configuration}

서버 SDK는 `DD_ENV`에 의해 선택된 환경에 대한 타겟팅 규칙을 다운로드하여 메모리에 보관합니다. [구성 소스][8]에 따라 규칙이 전달되는 방식이 결정됩니다.

Agentless 전달
: 새로운 설정의 기본값입니다. SDK는 기본적으로 약 30초마다 HTTPS를 통해 Datadog 관리 콘텐츠 전송 네트워크(CDN)를 폴링하며, 애플리케이션에 구성된 API 키를 사용합니다. PHP의 경우, Datadog 사이드카 프로세스가 구성을 폴링하고 동일한 호스트의 PHP 작업자 프로세스와 공유합니다.

Agent 전달
: `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config`를 설정합니다. Datadog Agent는 [Remote Configuration][1]을 통해 플래그 구성을 수신하며, SDK의 Remote Configuration 클라이언트는 기본적으로 5초마다 Agent를 폴링합니다.

폴링, 시간 초과 또는 엔드포인트 설정을 변경하려면 Server SDK 구성 소스 페이지의 [Configure agentless delivery][22] 섹션을 참조하세요.

각 평가는 해당 평가에 전달된 평가 컨텍스트에 대해 메모리 내 타겟팅 규칙을 실행합니다. 단일 프로세스는 추가 구성 다운로드 없이 많은 사용자, 세션 또는 요청에 대해 플래그를 평가할 수 있습니다.

## Server SDK 캐싱 {#server-sdk-caching}

Server SDK는 플래그 구성을 저장하고 누락되거나 오래된 구성을 다음과 같은 방식으로 처리합니다.

- Server SDK는 플래그 구성을 메모리에 보관하며 디스크에 기록하지 않습니다.
- 네트워크 오류, 오류 응답 또는 잘못된 페이로드로 인해 폴링이 실패하면 SDK는 마지막으로 수락된 구성을 사용하여 평가를 계속합니다.
- SDK가 첫 번째 구성을 받기 전에 평가는 코드에서 전달한 기본값을 `PROVIDER_NOT_READY` 오류 코드와 함께 반환합니다. 이는 Datadog에 연결할 수 없는 상태에서 프로세스가 재시작된 후에도 적용됩니다.
- 공급자 초기화는 첫 번째 구성을 기다릴 수 있습니다. 대기 시간과 시간 초과가 보고되는 방식은 언어마다 다릅니다. [시작하기](#getting-started) 섹션에서 사용 중인 언어에 대한 설정 가이드를 참조하세요.

Agent 전달의 경우, Server SDK 구성 소스 페이지의 [Agent 가용성][23] 섹션을 참조하세요.

## 플래그 평가로 추적 수집 {#collect-traces-with-flag-evaluations}

이 선택적 설정을 사용하여 플래그 변형별로 요청 오류 및 지연 시간을 검사하세요. APM 추적을 구성한 다음 지원되는 SDK에 대해 [APM 추적 강화][13]를 활성화합니다. SDK는 활성 요청 추적에 플래그 평가 데이터를 첨부합니다.

Java의 경우 `dd-java-agent` 1.69.0 이상을 로드하여 추적을 수집하고 플래그 평가를 첨부합니다. [Java에서 플래그 평가로 추적 수집][16]을 참조하세요. 추적을 추가할 때 애플리케이션의 기존 플래그 구성 소스를 유지하세요.

기존 OpenTelemetry 설정에 Feature Flags만 추가하려면 [옵션 B: OpenTelemetry와 함께 Datadog SDK 실행][17]을 사용하세요. 이렇게 하면 기존 추적 공급자와 내보내기 도구가 유지됩니다.

## 선택적 텔레메트리 {#optional-telemetry}

구성 전달, 이벤트 전달, 메트릭 및 APM 추적은 별도의 경로를 사용합니다.

- [기능 플래그 텔레메트리 전송][15]: 지원되는 직접 전달 또는 로컬 릴레이를 사용한 실험 노출 및 집계된 플래그 평가 이벤트.
- [서버 측 평가 이벤트 및 개인정보 보호][19]: 평가 이벤트 수집 제어, 타겟팅 키 해싱 및 직접 전달 제한.
- [서버 측 플래그 평가 메트릭][6]: 별도의 `feature_flag.evaluations` OTLP 메트릭.
- [APM 추적 강화][13]: APM 추적에 첨부된 플래그 평가 데이터.

Feature Flags를 비활성화하려면 `DD_FEATURE_FLAGS_ENABLED=false`를 설정합니다. 전달이 시작되는 시점은 [활성화 및 청구][14]를 참조하세요.

## Agent 전달에서 마이그레이션 {#migrate-from-agent-delivery}

기존 배포는 레거시 활성화 설정으로 인해 Agent 전달 상태로 유지될 수 있습니다. [기존 Remote Configuration 설정 마이그레이션][7]에 따라 자격 증명을 애플리케이션으로 이동하고 Agentless 전달을 선택한 후 업데이트를 확인합니다.

## Agent 전송 사용 {#use-agent-delivery}

Agent 전달을 유지하려면 [Remote Configuration][1]을 활성화하고 API 키를 설정한 Datadog Agent 7.55 이상을 구성합니다. 애플리케이션에서 이 변수를 설정합니다.

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

Java의 경우 `dd-java-agent` 1.69.0 이상을 `-javaagent`와 함께 로드합니다. `dd-openfeature` 1.69.0 이상을 사용합니다. [Java Remote Configuration 설정][12]을 참조하세요.

Agent 요구 사항, 소스 우선순위 및 전달 설정은 [서버 SDK 구성 소스][8]를 참조하세요.

## 인메모리 공급자로 테스트 {#testing-with-in-memory-providers}

Datadog은 다음과 같은 테스트 접근 방식을 지원합니다.

- **통합 테스트**: `DatadogProvider`를 전용 테스트 환경으로 지정하고 Datadog UI에서 플래그 값을 제어합니다. 이는 실제 공급자와 선택된 구성 소스를 엔드투엔드로 실행합니다.
- **단위 테스트**: `DatadogProvider`를 OpenFeature 표준 `InMemoryProvider`(해당 언어에서 인메모리 공급자를 사용할 수 없는 경우, 이에 상응하는 테스트 스텁)로 교체하고 테스트 코드에서 플래그 값을 직접 설정합니다. 이렇게 하면 테스트가 외부 환경과 격리되고 오프라인 상태로 유지됩니다.

이 섹션에서는 인메모리 접근 방식을 다룹니다. OpenFeature API는 런타임에 공급자를 교체할 수 있도록 설계되었으므로 애플리케이션 코드는 변경되지 않으며, 테스트 설정 중에 등록된 공급자만 변경됩니다.

일반적인 테스트는 다음 패턴을 따릅니다.

1. 테스트 설정에서 플래그 키와 변형의 맵을 빌드합니다.
2. OpenFeature API를 통해 해당 맵으로 `InMemoryProvider`를 등록합니다.
3. 테스트 중인 단위에서 OpenFeature 클라이언트를 호출합니다. `InMemoryProvider`는 테스트 설정에서 구성된 플래그 할당을 반환합니다.
4. 테스트 종료 시 공급자를 재설정하여 테스트 간 상태 누출을 방지합니다.

구체적인 테스트 예시는 해당 언어의 SDK 페이지(이 페이지 상단에서 선택)를 참조하세요.

## 컨텍스트 속성 요구 사항 {#context-attribute-requirements}

<div class="alert alert-warning">
평가 컨텍스트 속성은 중첩되지 않은 원시 값(문자열, 숫자, 불리언)이어야 합니다. 중첩된 객체와 배열은 <strong>지원되지 않으며</strong> 이를 사용하면 노출 이벤트가 별도 경고 없이 폐기됩니다.
</div>

Datadog은 속성 수, 문자열 값 길이 및 이벤트 크기도 제한합니다. [속성 제한][20]을 참조하세요.

평가 컨텍스트에서 평면 속성을 사용하세요.

{{< code-block lang="javascript" >}}
const evaluationContext = {
  targetingKey: req.session?.userID,
  companyId: req.session?.companyID,
  tier: 'enterprise'
};

const value = client.getBooleanValue('my-flag', false, evaluationContext);
{{< /code-block >}}

중첩된 객체와 배열을 피하세요.

{{< code-block lang="javascript" >}}
// These attributes will cause exposure events to be dropped
const evaluationContext = {
  targetingKey: req.session?.userID,
  company: { id: req.session?.companyID },  // nested object - NOT SUPPORTED
  roles: ['admin', 'user']                   // array - NOT SUPPORTED
};
{{< /code-block >}}

## 개별 주체의 참여 거부 {#opt-out-individual-subjects}

각 주체에 대해 평가 텔레메트리와 실험 참여를 독립적으로 구성합니다. 지원 및 릴리스 요구 사항은 SDK마다 다릅니다. 지원 매트릭스, 모드 동작 및 언어별 예제는 [플래그 평가 및 Experimentation 참여 거부][18]를 참조하세요.

각 평가의 컨텍스트에 기본 설정을 제공합니다. 개별 서버 요청에 대해 공유된 전역 컨텍스트를 변경하지 않습니다.

## 추가 자료 {#further-reading}

백분율 기반 롤아웃 및 결정론적 버킷팅에 대해서는 [트래픽 분할 및 무작위화](/feature_flags/concepts/traffic_splitting/)를 참조하세요.

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/remote_configuration
[2]: /ko/account_management/api-app-keys/#api-keys
[3]: https://app.datadoghq.com/organization-settings/remote-config
[4]: /ko/tracing/guide/#tutorials-enabling-tracing
[5]: /ko/feature_flags/implementation_patterns/serverless/
[7]: /ko/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[8]: /ko/feature_flags/concepts/configuration_sources/
[9]: /ko/feature_flags/server/nodejs/
[10]: /ko/feature_flags/server/java/
[11]: /ko/feature_flags/server/python/

[6]: /ko/feature_flags/guide/server_flag_evaluation_metrics/
[12]: /ko/feature_flags/server/java/#use-agent-delivery
[13]: /ko/feature_flags/guide/apm_trace_enrichment/
[14]: /ko/feature_flags/concepts/configuration_sources/#activation-and-billing

[15]: /ko/feature_flags/implementation_patterns/serverless/#send-feature-flag-telemetry
[16]: /ko/feature_flags/server/java/#collect-traces-with-flag-evaluations
[17]: /ko/feature_flags/implementation_patterns/opentelemetry/#option-b-run-the-datadog-sdk-alongside-opentelemetry
[18]: /ko/feature_flags/concepts/opt_out/
[19]: /ko/feature_flags/guide/server_evaluation_events/
[20]: /ko/feature_flags/concepts/evaluation_context/#attribute-limits
[21]: /ko/feature_flags/#how-feature-flags-sdks-work
[22]: /ko/feature_flags/concepts/configuration_sources/#configure-agentless-delivery
[23]: /ko/feature_flags/concepts/configuration_sources/#agent-availability