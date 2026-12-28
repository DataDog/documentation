---
description: Datadog Feature Flags 서버 SDK를 사용한 플래그 평가 이벤트, 개인정보 보호 제어 및 이벤트 전송에 대해
  알아보세요.
further_reading:
- link: /feature_flags/server/
  tag: 설명서
  text: Server-Side Feature Flags
- link: /feature_flags/concepts/configuration_sources/
  tag: 개념
  text: 서버 SDK 구성 소스
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: 가이드
  text: 서버 측 플래그 평가 메트릭 설정
title: 서버 측 평가 이벤트 및 개인정보 보호
---
## 개요 {#overview}

Datadog Feature Flags 서버 SDK는 집계된 플래그 평가 이벤트를 EVP(Event Platform Proxy) 또는 직접 수집을 통해 Datadog으로 전송할 수 있습니다. 이러한 이벤트는 호출자가 제공한 기본값을 반환하는 평가를 포함하여 평가 횟수를 집계합니다. SDK는 백그라운드에서 이벤트를 일괄 처리하여 전송하며, 플래그 평가는 로컬 구성을 사용합니다.

이 가이드에 설명된 평가 이벤트 개인정보 보호 동작을 사용하려면 해당 SDK 버전 이상을 사용하세요. Node.js의 경우 동일한 메이저 릴리스 계열에서 나열된 버전 이상을 사용합니다.

| SDK | 최소 버전 | 이벤트 전송 |
|---|---|---|
| Node.js `dd-trace` | 6.20.0 (6.x) 또는 5.131.0 (5.x) | 직접 폴백을 지원하는 로컬 릴레이 |
| Java `dd-openfeature`및 `dd-java-agent` | 1.68.0 | 직접 폴백을 지원하는 로컬 릴레이 |
| Python `ddtrace` | 4.16.0 | 직접 폴백을 지원하는 로컬 릴레이 |
| Go `dd-trace-go/v2` | 2.11.0 | 직접 폴백을 지원하는 로컬 릴레이 |
| Ruby `datadog` | 2.46.0 | 로컬 릴레이 필수, 직접 폴백 없음 |
| PHP `dd-trace-php` | 1.27.0 | Agent 필수, 직접 폴백 없음 |

직접 폴백에는 `agentless` 구성 소스가 필요합니다. PHP는 Agent Remote Configuration을 사용하며 네이티브 PHP 클라이언트와 OpenFeature를 모두 통해 평가 이벤트를 지원합니다.

`Datadog.FeatureFlags.OpenFeature` 2.3.2 이하의 .NET 공급자 버전은 EVP 플래그 평가 이벤트를 내보내지 않습니다. 구성 전송, 실험 노출 및 OTLP 평가 메트릭에 대한 내용은 [.NET 설정][7]을 참조하세요.

이 가이드에서는 클라이언트 측 SDK 텔레메트리에 대해 설명하지 않습니다.

## 필요한 텔레메트리 선택 {#choose-the-telemetry-you-need}

| 신호 | 목적 | 구성 |
|---|---|---|
| EVP 플래그 평가 이벤트 | 플래그 평가를 집계하고 평가 결과를 보고합니다 | 위에 나열된 버전에서 기본적으로 활성화되어 있습니다. `DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false` 설정으로 수집을 비활성화합니다. |
| 실험 노출 이벤트 | 대상과 실험 변형을 연결합니다 | 평가 집계와는 별개이며, 실험과 관련된 플래그에 대해 발생합니다. |
| `feature_flag.evaluations` OTLP 메트릭 | 평가를 OpenTelemetry 메트릭으로 그래프에 표시합니다 | 별도의 [메트릭 내보내기 경로][1]를 구성합니다. |
| APM 추적 강화 | 평가된 플래그를 추적에 첨부합니다 | [APM 추적 강화][2]를 별도로 구성합니다. |

EVP 플래그 평가 이벤트만 비활성화하려면 애플리케이션 환경에서 이 변수를 설정한 다음 애플리케이션을 시작하거나 다시 시작합니다.

{{< code-block lang="bash" >}}
DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false
{{< /code-block >}}

이 설정은 로컬 플래그 평가, 실험 노출, 추적 강화 및 OTLP 평가 메트릭을 변경하지 않습니다. 구성 폴링이나 관련 [구성 요청][3]을 중단하지 않습니다. 공급자와 구성 전송도 비활성화하려면 `DD_FEATURE_FLAGS_ENABLED=false` 설정을 사용합니다. PHP 1.27.0의 경우 `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=false` 설정을 사용합니다.

## 평가 이벤트 개인정보 보호 {#evaluation-event-privacy}

EVP 플래그 평가 이벤트에 원래 타겟팅 키와 평가 컨텍스트를 포함하려면 [Feature Flags API][8]를 사용하여 해당 환경에서 `observe_full_evaluation_data` 값을 `true` 값으로 설정합니다. SDK는 플래그 구성 업데이트를 통해 이 설정을 수신합니다. 애플리케이션의 평가 컨텍스트에서 설정해도 아무런 효과가 없습니다.

| `observe_full_evaluation_data` (Feature Flags API) | EVP 플래그 평가 이벤트의 타겟팅 키 | EVP 플래그 평가 이벤트의 평가 컨텍스트 |
|---|---|---|
| `false`, 없거나 불리언이 아닌 경우 `true` | `sha256_` 접두사가 붙은 솔트를 사용하지 않은 SHA-256 다이제스트. | 생략됨. |
| `true` | 이벤트에 원래 타겟팅 키가 포함될 수 있습니다. | 이벤트에 평가 속성의 제한된 스냅샷이 포함될 수 있습니다. |

SDK는 평가 시점에 캡처된 `observe_full_evaluation_data` 값을 사용합니다. 이후의 구성 변경은 이미 전송 대기 중인 이벤트를 다시 작성하지 않습니다. 집계 제한에 도달하면 SDK는 메모리 사용량을 제한하기 위해 타겟팅 키와 컨텍스트를 생략할 수 있습니다. 전체 데이터 수집이 활성화된 경우에도 집계된 카운트는 유지됩니다.

해싱은 타겟팅 키를 가명화합니다. 동일한 키는 동일한 해시를 생성하므로 동일한 대상에 대한 평가를 상호 연관시킬 수 있습니다.

이러한 제어는 EVP 플래그 평가 이벤트에 적용됩니다. 이러한 제어는 애플리케이션 로그, 실험 노출 페이로드 또는 기타 텔레메트리에서 정보를 가리지 않습니다. 전체 데이터 수집을 활성화하기 전에 평가 컨텍스트에 포함하는 속성을 검토하세요. 비밀번호, API 키 또는 기타 보안 정보를 포함하지 마세요.

## 전체 평가 데이터의 이점 {#benefits-of-full-evaluation-data}

EVP 플래그 평가 이벤트에 원래 타겟팅 키와 평가 속성을 포함하려면 각 환경에서 `observe_full_evaluation_data` 값을 `true` 값으로 설정합니다. 이를 통해 애플리케이션이 기능 플래그를 사용하는 방식에 대한 더 자세한 정보를 얻을 수 있습니다.

Datadog에서 이 데이터를 사용해 다음을 수행합니다.

- 어떤 대상이 플래그를 평가했는지, 그리고 어떤 변형을 받았는지 식별합니다.
- 평가와 함께 제공된 속성을 사용하여 예상치 못한 평가 결과를 조사합니다.
- 구독 플랜, 지역 또는 애플리케이션 버전과 같이 사용자가 제공한 속성으로 정의된 그룹 간의 평가 패턴을 비교합니다.

## 이벤트 전송 및 직접 폴백 {#event-delivery-and-direct-fallback}

구성 전송과 이벤트 전송은 별도의 연결을 사용합니다. CDN에서 플래그를 성공적으로 로드했다고 해서 텔레메트리가 Datadog에 도달할 수 있다는 것이 보장되지는 않습니다.

`DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless`을 사용하면 직접 폴백을 지원하는 SDK는 호환되는 로컬 EVP 릴레이를 우선적으로 사용합니다. 호환되는 경로를 사용할 수 없는 경우, 애플리케이션의 `DD_API_KEY`을 사용하여 `https://event-platform-intake.<DD_SITE>`로 이벤트를 직접 보낼 수 있습니다.

직접 전송의 경우:

1. [Overview](#overview) 표에 나열된 버전에서 직접 폴백을 지원하는 SDK를 사용합니다.
2. [에이전트 없는 설정][5]에 설명된 대로 애플리케이션 프로세스에서 `DD_API_KEY`, `DD_SITE` 및 `DD_ENV`을 구성합니다. API 키를 비밀 관리자에 저장합니다.
3. 플래그 구성 엔드포인트 외에도 선택한 Datadog 사이트의 이벤트 수집 엔드포인트로 향하는 아웃바운드 HTTPS 연결을 허용합니다.
4. [언어별 설정 지침][9]에 따라 공급자를 초기화합니다.

사용자 지정 `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_BASE_URL` 설정은 구성 엔드포인트만 변경합니다. 이벤트 전송을 리디렉션하지 않습니다. 애플리케이션 API 키가 없으면 사용자 지정 구성 엔드포인트가 플래그를 제공할 수는 있지만, 직접 이벤트 전송은 사용할 수 없습니다.

`remote_config` 모드에서는 이벤트 전송이 계속 Agent를 통해 이루어집니다. 이 모드에서는 애플리케이션 API 키를 제공해도 직접 폴백이 활성화되지 않습니다. Ruby 2.46.0은 구성 소스에 관계없이 이벤트에 대해 호환되는 로컬 릴레이가 필요합니다. PHP 1.27.0에서는 구성과 이벤트 모두 Agent를 통한 전송이 필요합니다. 릴레이 요구 사항은 [서버리스 텔레메트리 설정][6]을 참조하세요.

### 전송 제한 {#delivery-limits}

이벤트 전송은 최선의 노력 방식으로 이루어집니다. 프로세스가 갑자기 종료되거나, 런타임이 멈추거나, 버퍼가 가득 차거나, 네트워크를 사용할 수 없는 경우 보류 중인 이벤트가 손실될 수 있습니다.

Python 4.16.0 및 Go 2.11.0은 로컬 HTTP `404` 또는 `405` 이후에 배치를 직접 재시도할 수 있습니다. 전송 전 확인된 연결 실패도 이 재시도를 트리거할 수 있습니다. 시간 초과나 연결 재설정은 전달 여부를 불확실하게 만들 수 있습니다. 로컬 수신자가 이미 배치를 수락했을 수 있는 경우 SDK는 직접 수집을 통해 해당 배치를 다시 재생하지 않습니다. 이후 배치에서는 직접 수집을 사용할 수 있습니다. 직접 폴백을 내구성 있는 이벤트 대기열이나 모든 평가가 전달된다는 보장으로 취급하지 마세요.

Node.js의 경우 `dd-trace`을 단일 파일 애플리케이션 번들 외부에 유지하고 설치된 패키지를 런타임에 사용할 수 있도록 하세요. 평가 이벤트 작업자에게는 해당 JavaScript 파일과 종속성이 필요합니다. 로드할 수 없는 경우, 로컬 플래그 평가 및 실험 노출은 계속되지만 해당 공급자에 대한 평가 이벤트는 비활성화됩니다.

## 설정 검증 {#verify-the-setup}

1. SDK 버전과 선택한 구성 소스를 확인하세요.
2. 공급자를 초기화하고 민감하지 않은 타겟팅 키를 사용하여 활성화된 비운영 플래그를 평가하세요.
3. Datadog에서 플래그의 세부 정보 페이지를 열고 테스트에 사용된 환경과 시간 범위를 선택하세요. **Evaluations** 그래프에서 **Total**을 선택하고 서버 SDK 소스에 대한 데이터가 나타나는지 확인하세요.

   **참고**: SDK가 배치를 전송하고 Datadog이 이를 처리할 시간을 두세요. 브라우저나 다른 SDK의 데이터만으로는 테스트 중인 서버 애플리케이션에서 이벤트가 전달되었는지 확인할 수 없습니다.

   **Total**을 사용하여 평가 볼륨을 확인하세요. **Unique**을 사용하여 아래와 같이 타겟팅 키별로 집계된 수를 확인하세요. `source.name` 라벨을 확인하여 서버 SDK의 데이터를 식별하세요.

   {{< img src="feature_flags/guide/server_evaluation_events/evaluations_graph.png" alt="변형 및 SDK 소스별로 그룹화된 서버 SDK 데이터를 보여주는 Unique 모드의 Evaluations 그래프" style="width:100%;" >}}

4. 애플리케이션 로그에서 이벤트 전송 오류를 확인하세요. 공급자가 준비 상태라는 것은 구성 전달이 확인되었다는 뜻이지, 이벤트 전달이 확인되었다는 뜻은 아닙니다.
5. EVP 플래그 평가 이벤트가 필요한 경우 `DD_FLAGGING_EVALUATION_COUNTS_ENABLED`이 `false`이 아닌지 확인하세요.
6. 누락된 타겟팅 속성 문제를 해결할 때 [환경 API 응답][4]에서 환경의 `observe_full_evaluation_data` 값을 확인하세요. 구성이 성공적으로 새로 고쳐질 때까지 기다리세요. Agentless 폴링은 기본적으로 30초 간격으로 수행되며, Agent를 통한 전달에는 Agent의 Remote Configuration 새로 고침 간격이 적용됩니다. 폴링 옵션은 [구성 설정][5]을 참조하세요.
7. 애플리케이션에서 실험 노출과 OTLP 메트릭을 사용하는 경우 각각 유효성을 검사하세요.

`observe_full_evaluation_data`의 값이 어느 쪽이든 EVP 플래그 평가 이벤트 수를 확인할 수 있습니다. 이를 `true`로 설정하면 위에서 설명한 추가 타겟팅 키 및 평가 컨텍스트 데이터를 사용할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/feature_flags/guide/server_flag_evaluation_metrics/
[2]: /ko/feature_flags/guide/apm_trace_enrichment/
[3]: /ko/feature_flags/concepts/configuration_sources/#activation-and-billing
[4]: /ko/api/latest/feature-flags/#get-an-environment
[5]: /ko/feature_flags/concepts/configuration_sources/#use-agentless-delivery
[6]: /ko/feature_flags/implementation_patterns/serverless/#send-feature-flag-telemetry
[7]: /ko/feature_flags/server/dotnet/
[8]: /ko/api/latest/feature-flags/#update-an-environment
[9]: /ko/feature_flags/server/