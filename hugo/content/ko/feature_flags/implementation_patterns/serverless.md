---
description: Datadog Agent 사용 여부와 관계없이 Serverless 환경에서 Datadog Feature Flags 서버 SDK를
  사용하세요.
further_reading:
- link: /feature_flags/server/
  tag: 설명서
  text: Server-Side Feature Flags
- link: /feature_flags/concepts/configuration_sources/
  tag: 개념
  text: 서버 SDK 구성 소스
- link: /remote_configuration/
  tag: 설명서
  text: Remote Configuration
- link: /serverless/
  tag: 설명서
  text: Serverless Monitoring
title: Serverless 환경
---
## 개요 {#overview}

모든 Datadog 서버 SDK는 Agentless 전달을 지원합니다. SDK는 HTTPS를 통해 Datadog 관리 CDN에서 구성을 로드하고 로컬에서 플래그를 평가합니다. Datadog Agent는 필요하지 않습니다.

표준 버전과 최소 구성은 [서버 SDK 시작 가이드][1]를 참조하세요. 이 가이드는 서버리스 배포 및 이벤트 전달을 다룹니다.

## Agentless 전달 설정 {#set-up-agentless-delivery}

1. 해당 언어의 SDK와 공급자를 설치합니다. Java는 독립형 `dd-openfeature`을 사용합니다. .NET은 자동 계측이 필요합니다. PHP는 네이티브 확장과 서브프로세스 사이드카가 필요합니다.
2. 시작 전에 애플리케이션에서 `DD_API_KEY` 및 `DD_ENV`을 설정합니다. 조직에서 `datadoghq.com` 이외의 사이트를 사용하는 경우 `DD_SITE`를 설정하세요.
3. PHP의 경우 시작 전에 `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless`을 설정합니다. 그 밖의 새 설정에는 소스 또는 활성화 설정이 필요하지 않습니다.
4. 지원되는 경우 공급자를 초기화하고 초기 구성을 기다립니다. PHP는 첫 번째 평가 중에 대기합니다.

API 키를 플랫폼의 비밀 관리자에 저장합니다. Datadog 플래그 구성 서비스로의 아웃바운드 HTTPS 연결을 허용합니다. 각 평가는 로컬 구성을 사용하며, 구성 요청을 보내지 않습니다.

SDK는 기본적으로 30초마다 폴링합니다. 일시적인 전달 오류가 발생하는 동안에는 마지막으로 수락된 구성을 유지합니다. 첫 번째 구성이 도착하기 전에는 평가 시 호출자가 제공한 기본값이 반환됩니다.

엔드포인트, 폴링 및 시간 초과 설정은 [구성 소스][2]를 참조하세요. 애플리케이션이 레거시 활성화 설정을 사용하는 경우 [기존 Remote Configuration 설정 마이그레이션][3]을 참조하세요.

## 기능 플래그 텔레메트리 전송 {#send-feature-flag-telemetry}

플래그 구성, 실험 노출, 집계된 평가 이벤트 및 OTLP 메트릭은 별도의 전송 경로를 사용합니다.

| SDK | 실험 노출 | 집계된 플래그 평가 이벤트 | Agentless 전달을 사용하는 이벤트 경로 |
|---|---|---|---|
| Java | 지원됨 | 지원됨 | 직접 HTTPS; 호환되는 로컬 릴레이를 Java 에이전트와 함께 사용할 수 있음 |
| Node.js | 지원됨 | 지원됨 | 호환되는 릴레이 사용 권장; 대체 경로로 직접 HTTPS 사용 |
| Python | 지원됨 | 지원됨 | 호환되는 릴레이 사용 권장; 대체 수단으로 직접 HTTPS 사용 |
| .NET | 지원됨 | 2.3.2 이하의 공급자 버전에서는 지원되지 않음 | 호환되는 릴레이 사용 권장; 노출 전송에는 대체 수단으로 직접 HTTPS 사용 |
| Ruby | 지원됨 | 지원됨 | 호환되는 릴레이 사용 권장; 대체 수단으로 직접 HTTPS 사용 |
| Go | 지원됨 | 지원됨 | 호환되는 릴레이 사용 권장; 대체 수단으로 직접 HTTPS 사용 |
| PHP | 지원됨 | 지원됨 | 호환되는 릴레이 사용 권장; 대체 수단으로 직접 HTTPS 사용 |

이러한 기능은 [문서화된 SDK 버전][1]에 적용됩니다. 직접 이벤트 전송은 애플리케이션의 API 키와 Datadog 사이트를 사용합니다. Agent를 통한 전송을 사용하면 이벤트가 Agent를 통해 전달됩니다. 수집 제어, 타겟팅 키 해싱, `DD_FLAGGING_EVALUATION_COUNTS_ENABLED` 및 직접 전송 제한에 대해서는 [서버 측 평가 이벤트 및 개인정보 보호][8]를 참조하세요.

실험 노출은 실험과 관련된 플래그에 대해서만 생성됩니다. 집계된 평가 이벤트와 별도의 `feature_flag.evaluations` OTLP 메트릭은 서로 다른 신호입니다. [서버 측 플래그 평가 메트릭][4]을 통해 메트릭을 구성합니다. Agentless 전달은 OTLP 익스포터를 구성하지 않습니다.

### 로컬 텔레메트리 릴레이 사용 {#use-a-local-telemetry-relay}

`serverless-init`는 지원되는 이벤트 경로를 위한 선택적 로컬 릴레이입니다. 이는 Feature Flags 구성 소스가 아닙니다. Agentless 전달을 계속 사용하려면 소스를 `agentless`로 유지합니다.

[Serverless Monitoring][5]에 따라 플랫폼에 지원되는 릴레이를 구성합니다. EVP 이벤트 전달을 위해 `serverless-init` 1.9.13 이상을 사용합니다. 애플리케이션 자격 증명과 별도로 API 키와 사이트를 구성합니다.

### 이벤트 전달 확인 {#verify-event-delivery}

1. 알려진 플래그가 수신된 구성으로부터 평가되는지 확인합니다.
2. 실험과 관련된 플래그를 평가하고 실험이 노출을 수신하는지 확인합니다.
3. 언어에서 집계된 평가 이벤트를 지원하는 경우, 평가 데이터가 Datadog에 나타나는지 확인합니다.
4. 로컬 릴레이를 사용하는 경우, 연결 및 전달 로그를 확인합니다.
5. 애플리케이션이 `feature_flag.evaluations`를 사용하는 경우 OTLP 경로를 별도로 확인합니다.

## Agent 전달 {#agent-delivery}

애플리케이션이 기존 Datadog Agent로부터 구성을 수신해야 할 때 이 경로를 사용합니다. `serverless-init`는 Remote Configuration을 위한 Agent를 대체하지 않습니다.

애플리케이션 구성:

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
export DD_AGENT_HOST='<PRIVATE_AGENT_HOSTNAME_OR_IP>'
export DD_TRACE_AGENT_PORT=8126
export DD_ENV='<YOUR_ENVIRONMENT>'
```

API 키, 사이트 및 Remote Configuration을 사용하여 Agent를 구성합니다. 애플리케이션은 사설 네트워크를 통해 Agent에 연결할 수 있어야 합니다. Agent는 HTTPS를 통해 Datadog에 연결할 수 있어야 합니다.

Java의 경우 `dd-openfeature` 1.69.0 이상과 함께 `dd-java-agent` 1.69.0 이상을 `-javaagent`와 함께 로드합니다. Java 명령 또는 `JAVA_TOOL_OPTIONS`를 사용하여 JVM 옵션을 설정합니다. [Java Remote Configuration][6]을 참조하세요.

## 런타임 고려 사항 {#runtime-considerations}

- **콜드 스타트:** 블로킹 초기화로 인해 초기 구성을 수신하는 데 필요한 시간이 추가됩니다. 애플리케이션이 시작 중에 기본값을 제공할 수 있는 경우 백그라운드 초기화를 사용합니다.
- **Java:** 독립형 `dd-openfeature`은 Agentless 전달에 Java 에이전트나 추적 계층이 필요하지 않습니다.
- **.NET:** 런타임은 Datadog 네이티브 프로파일러를 지원해야 합니다. 공급자 패키지만으로는 충분하지 않습니다.
- **Ruby:** 지원되는 런타임 및 네이티브 확장을 사용합니다. [Ruby 요구 사항][7]을 참조하세요.
- **PHP:** 런타임은 확장 및 서브프로세스 사이드카를 지원해야 합니다. 시작 전에 배포 변수를 PHP 워커에 전달합니다.
- **Edge 런타임:** 플랫폼이 선택한 SDK와 해당 네이티브 종속성을 지원하는지 확인합니다. 브라우저 전용 런타임은 Node.js 트레이서 공급자를 사용할 수 없습니다.

Datadog for Government에서는 Agentless 전송을 사용할 수 없습니다. 선택한 사이트에 지원되는 구성 소스를 사용합니다.

## 공용 API 및 로컬 평가 {#public-api-and-local-evaluation}

공용 Feature Flags API는 플래그와 환경을 관리합니다. 각 애플리케이션 요청에 대해 관리 API를 쿼리하는 대신 서버 SDK를 사용하여 로컬에서 플래그를 평가합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/feature_flags/server/#getting-started
[2]: /ko/feature_flags/concepts/configuration_sources/
[3]: /ko/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[4]: /ko/feature_flags/guide/server_flag_evaluation_metrics/
[5]: /ko/serverless/
[6]: /ko/feature_flags/server/java/#use-agent-delivery
[7]: /ko/feature_flags/server/ruby/#getting-started
[8]: /ko/feature_flags/guide/server_evaluation_events/