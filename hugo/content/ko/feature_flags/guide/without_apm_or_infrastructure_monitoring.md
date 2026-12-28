---
description: APM 추적 및 Infrastructure Monitoring을 끈 상태에서 서버 측 Feature Flags를 사용하세요.
further_reading:
- link: /feature_flags/server/
  tag: 설명서
  text: Server-Side Feature Flags
- link: /agent/configuration/infrastructure-modes/
  tag: 설명서
  text: Agent 인프라 모드
- link: /remote_configuration/
  tag: 설명서
  text: Remote Configuration
title: APM 추적 또는 Infrastructure Monitoring 없이 Agent 전달로 Feature Flags 설정
---
## 개요 {#overview}

새 배포의 경우 [에이전트 없는 전달 시작 가이드][5]를 사용하세요. Datadog Agent가 필요하지 않습니다. 이 가이드는 Agent 전달을 유지하는 배포를 다룹니다.

서버 측 Feature Flags는 Datadog SDK 및 Datadog Agent를 사용하여 배포할 수 있습니다. 기본적으로 이 설정은 [APM][1] 추적 및 [Infrastructure Monitoring][2] 데이터도 전송합니다. 기능 플래그만 평가하려면 둘 다 끄세요.

APM 추적이 켜져 있으면 카나리 롤아웃 중에 각 플래그 변형에 대한 오류율과 지연 시간을 비교할 수 있으므로 전체 릴리스 전에 문제를 발견하는 데 도움이 됩니다.

이 가이드에서는 APM 추적 및 Infrastructure Monitoring을 비활성화하는 방법을 설명합니다.

## 전제 조건 {#prerequisites}

- **Datadog Agent**: [Agent 설치][3]. Infrastructure Monitoring을 끄려면 Agent 버전 7.77.0 이상이 필요합니다.
- **Remote Configuration**: 플래그 구성은 [Remote Configuration][4]을 통해 서비스에 도달합니다. 조직과 Agent가 사용하는 API 키에 대해 활성화되어 있어야 합니다.
- **지원되는 SDK**: [서버 측 Feature Flags][5]를 위해 서비스를 설정하세요. 추적은 다음 단계에 설명된 대로 [Datadog SDK 구성][6]을 통해 꺼집니다.

## 설정 {#setup}

설정에는 Datadog Agent와 서비스에서 각각 하나씩, 총 두 가지 구성 변경이 필요합니다.

### Datadog Agent에서 Infrastructure Monitoring 비활성화 {#disable-infrastructure-monitoring-on-the-datadog-agent}

APM에 사용하는 것과 동일한 Agent 설치를 사용하세요. 다음 옵션 중 하나를 사용하여 인프라 모드를 `none`로 설정합니다.

- 환경 변수: `DD_INFRASTRUCTURE_MODE=none`
- `datadog.yaml` 설정: `infrastructure_mode: none`

이 모드에서 Agent는 인프라 검사를 실행하거나 시스템 메트릭을 보내지 않습니다. 자세한 내용은 [Agent 인프라 모드][7]를 참조하세요.

<div class="alert alert-warning">Agent에서 APM을 끄지 마세요 (<code>DD_APM_ENABLED=false</code>). 서비스는 Agent의 추적 포트를 통해 플래그 구성을 가져옵니다 (<code>8126</code> 기본값). Agent에서 APM이 꺼져 있으면 해당 포트가 닫히고 모든 플래그 평가가 기본값을 반환합니다. 다음 섹션에서 추적을 끄기 때문에 서비스가 추적을 보내지 않습니다.</div>

### 서비스에서 추적 비활성화 및 기능 플래그 활성화 {#disable-tracing-and-enable-feature-flags-on-the-service}

서비스에 다음 환경 변수를 설정합니다.

{{< code-block lang="bash" >}}
DD_TRACE_ENABLED=false
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
DD_ENV=<YOUR_ENVIRONMENT>

# Required only if the Agent runs on a different host than the service
DD_AGENT_HOST=<AGENT_ADDRESS>
{{< /code-block >}}

`DD_TRACE_ENABLED=false`은 추적을 끄므로 서비스가 추적을 보내지 않습니다. SDK는 여전히 Remote Configuration을 통해 플래그 구성을 수신하므로 플래그 평가가 계속 작동합니다.

`DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config` SDK가 Agent에서 플래그 구성을 가져오도록 지시합니다. 이 설정이 없으면 지원되는 SDK는 기본적으로 Agent를 사용하지 않는 전달 방식을 사용합니다.

`DD_ENV` Datadog에서 플래그에 설정된 환경 중 하나와 일치해야 합니다. 일치하지 않으면 플래그는 기본값을 반환합니다.

기존 활성화 설정이 있는 기존 배포의 경우 [기존 Remote Configuration 설정 마이그레이션][10]을 따르세요.

## 설정 검증 {#verify-the-setup}

Agent와 서비스를 다시 시작한 후 다음을 확인하세요.

1. **플래그가 예상대로 평가됨**: 서비스 환경에 기본값이 아닌 변형이 지정된 플래그를 평가합니다. 서비스는 기본값이 아닌 지정된 변형을 반환합니다.
2. **서비스가 추적을 전송하지 않음**: [Trace Explorer][9] 라이브 검색 보기에서 서비스 이름과 환경별로 필터링합니다. 해당 서비스에 대해 새로운 스팬이 나타나지 않습니다.
3. **Agent가 인프라 메트릭을 전송하지 않음**: [Infrastructure List][8]에서 호스트가 CPU 또는 메모리와 같은 시스템 메트릭을 보고하지 않습니다.

모든 플래그가 기본값을 반환하는 경우, Agent에서 APM이 활성화되어 있는지, `DD_ENV`가 플래그 환경과 일치하는지, 그리고 서비스가 `8126` 포트에서 Agent에 연결할 수 있는지 확인하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/
[2]: /ko/infrastructure/
[3]: /ko/agent/
[4]: /ko/remote_configuration/
[5]: /ko/feature_flags/server/
[6]: /ko/tracing/trace_collection/library_config/
[7]: /ko/agent/configuration/infrastructure-modes/
[8]: https://app.datadoghq.com/infrastructure/hosts
[9]: https://app.datadoghq.com/apm/traces

[10]: /ko/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup