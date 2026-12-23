---
description: Datadog Feature Flags 서버 SDK가 플래그 구성을 수신하는 방법을 알아보세요.
further_reading:
- link: /feature_flags/server/
  tag: 설명서
  text: Server-Side Feature Flags 설정
- link: /feature_flags/implementation_patterns/serverless/
  tag: 설명서
  text: 서버리스 환경에서 Feature Flags 사용
- link: /remote_configuration/
  tag: 설명서
  text: Remote Configuration 알아보기
title: 서버 SDK 구성 소스
---
Datadog Feature Flags [서버 SDK][3]는 플래그를 로컬에서 평가합니다. 구성 소스는 플래그 구성을 수신하는 방법을 결정합니다. 서버 SDK는 두 가지 전송 방식을 지원합니다.

- **Agentless 전송**: SDK는 HTTPS를 통해 Datadog 관리 콘텐츠 전송 네트워크(CDN)를 폴링합니다. Agentless 전송은 항상 CDN을 사용하며 Datadog Agent를 사용하지 않습니다.
- **Agent 전송**: Datadog Agent는 [Remote Configuration][1]을 통해 플래그 구성을 수신하고 이를 SDK에 전송합니다.

## 구성 소스 선택 {#choose-a-configuration-source}

| 소스 | 전송 방식 | 요구 사항 |
|---|---|---|
| `agentless` | Datadog 관리 CDN을 통한 Agentless 전송. 이는 새로운 설정의 기본값입니다. | 애플리케이션의 API 키 및 아웃바운드 HTTPS. PHP는 명시적인 소스 설정이 필요합니다. |
| `remote_config` | Remote Configuration을 통한 Agent 전송. | Remote Configuration이 활성화되고 API 키가 있는 연결 가능한 Agent. Java는 `-javaagent`도 필요합니다. |

최소 설정을 위해 [언어별 시작 가이드][3]를 사용하세요. 구성 소스를 변경한 후 애플리케이션을 다시 시작하세요.

## Agentless 전송 사용 {#use-agentless-delivery}

다음 버전 이상을 사용하세요.

| SDK | 이 가이드를 위한 최소 버전 |
|---|---|
| Java `dd-openfeature` | 1.69.0 |
| Node.js `dd-trace` | 6.24.0 |
| Python `ddtrace` | 4.17.0 |
| .NET 트레이서 및 `Datadog.FeatureFlags.OpenFeature` | 3.57.0 및 2.3.2 |
| Ruby `datadog` | 2.49.0 |
| Go `dd-trace-go` | 2.12.0 |
| PHP `datadog/dd-trace` | 1.28.0 |

애플리케이션을 시작하기 전에 다음과 같이 설정하세요.

```bash
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
```

조직에서 `datadoghq.com` 이외의 사이트를 사용하는 경우 `DD_SITE`를 설정하세요. 현재 선택된 사이트에는 {{< region-param key="dd_site" code="true" >}}을 사용하세요. `DD_ENV`에는 사용하려는 플래그 환경을 지정해야 합니다. `DD_SERVICE`와 `DD_VERSION`은 데이터를 서비스 및 버전과 연결하는 데 사용되며, 설정하지 않아도 됩니다.

언어 페이지에 표시된 대로 Datadog 공급자를 초기화하세요. PHP를 제외하고 새로운 설정에는 소스나 활성화 설정이 필요하지 않습니다. PHP의 경우 프로세스가 시작되기 전에 다음을 설정하세요.

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
```

Java Agentless 전송은 독립형 `dd-openfeature` SDK를 사용합니다. .NET은 자동 계측이 필요하며, PHP는 네이티브 확장이 필요합니다.

플래그 구성 및 이벤트 전송은 별도의 연결을 사용합니다. 노출 및 집계된 평가 이벤트에 대해서는 [기능 플래그 텔레메트리 보내기][6]를 참조하세요.

### Agentless 전송 구성 {#configure-agentless-delivery}

Agentless 전송은 다음과 같은 운영 설정도 지원합니다.

| 환경 변수 | 기본값 | 설명 |
|---|---|---|
| `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_BASE_URL` | Datadog 관리형 엔드포인트 | Agentless 플래그 구성 엔드포인트 또는 기본 URL을 재정의합니다. [사용자 지정 Agentless 엔드포인트 사용](#use-a-custom-agentless-endpoint)을 참조하세요. |
| `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_POLL_INTERVAL_SECONDS` | `30` | 완료된 폴링 시도 사이의 시간을 설정하는 양의 정수입니다. Java와 Ruby는 이 간격에 상한선을 두지 않습니다. Node.js, Python 및 .NET은 값을 3600초로 제한합니다. Go는 최대 3,600초까지 값을 허용하며, 잘못되었거나 범위를 벗어난 값의 경우 30초로 대체합니다. |
| `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_REQUEST_TIMEOUT_SECONDS` | `5` | 개별 구성 요청에 대한 시간 제한을 설정하는 양의 정수입니다. Go는 최대 300초까지 허용하며, 값이 유효하지 않거나 허용 범위를 벗어나면 5초를 사용합니다. |

SDK는 백그라운드에서 구성을 가져와 로컬에서 플래그를 평가합니다. 개별 플래그 평가는 네트워크 요청을 수행하지 않습니다. Agentless 전송을 사용하면 SDK는 다음을 수행합니다.

- 기본적으로 30초마다 폴링
- 기본적으로 5초의 요청 시간 제한 사용
- ETag를 사용하여 변경되지 않은 구성의 다운로드 방지
- 일시적인 네트워크 또는 페이로드 오류가 발생하는 동안 마지막으로 수락된 구성 유지
- 중복 폴링 방지

Datadog 관리형 CDN은 전 세계적으로 분산된 거점, 네트워크 피어링 및 중복 라우팅을 사용합니다. 따라서 서비스 제공 위치는 대부분의 애플리케이션 워크로드와 지리적으로 가까울 가능성이 높습니다.

`DD_API_KEY`를 시크릿 관리자에 보관하고 플래그 구성을 로드하는 애플리케이션 프로세스에만 노출하세요. Agentless 전송은 HTTPS를 통해 애플리케이션에서 Datadog으로 API 키를 직접 보냅니다.

### 사용자 지정 Agentless 엔드포인트 사용 {#use-a-custom-agentless-endpoint}

Datadog 관리형 엔드포인트는 표준 배포에 권장됩니다. 고급 테스트, 로컬 개발 또는 운영자 관리 프록시의 경우 `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_BASE_URL`로 재정의하세요.

{{< code-block lang="bash" >}}
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_BASE_URL=http://localhost:8080
{{< /code-block >}}

사용자 지정 URL은 HTTP 또는 HTTPS를 사용해야 합니다. 오리진 또는 루트 경로만 포함된 경우, SDK는 표준 플래그 구성 경로를 추가합니다. 루트가 아닌 경로가 포함된 경우, SDK는 해당 경로를 전체 엔드포인트로 사용합니다.

SDK는 `DD_API_KEY`를 HTTPS를 통해서만 기본 Datadog 관리형 엔드포인트로 보냅니다. Datadog API 키를 사용자 지정 엔드포인트로 전달하지 않습니다. 사용자 지정 엔드포인트는 제어된 로컬 개발을 위해 HTTP를 사용할 수 있습니다. 로컬 개발 환경 외부의 모든 엔드포인트에는 HTTPS를 사용하세요.

사용자 지정 엔드포인트 설정이 유효하지 않은 경우, SDK는 공급자를 비활성화 상태로 유지하고 구성 오류를 기록하며, 평가 시 호출자가 제공한 기본값을 반환합니다.

지원되는 SDK 버전에서는 Datadog for Government에 Agentless 전송을 사용할 수 없습니다. 해당 사이트의 애플리케이션은 Agent를 통한 전송을 사용하지 않는 한 호출자가 제공한 기본값을 계속 사용합니다.

### 기존 Remote Configuration 설정 마이그레이션 {#migrate-an-existing-remote-configuration-setup}

SDK를 업그레이드한다고 해서 기존 애플리케이션의 구성 소스가 반드시 변경되는 것은 아닙니다. 더 이상 사용되지 않는 `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true` 설정은 소스가 명시적으로 선택되지 않은 경우 Remote Configuration을 유지할 수 있습니다.

#### Agentless 전송로 전환{#switch-to-agentless-delivery}

1. [Agentless 버전 표](#use-agentless-delivery)에 나온 버전 이상의 SDK를 설치하세요. 해당 언어 가이드의 초기화 코드를 사용하세요.
2. 애플리케이션 프로세스에 `DD_API_KEY`를 추가하세요. Agent에만 구성된 API 키는 SDK에서 사용할 수 없습니다.
3. 의도한 플래그 환경을 선택하려면 동일한 `DD_ENV`를 유지하세요. 조직에서 `datadoghq.com` 이외의 사이트를 사용하는 경우 `DD_SITE`를 설정하세요.
4. 마이그레이션 중에 `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless`을 명시적으로 설정하세요.
5. 배포 구성에서 `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED`을 제거하세요. 애플리케이션 코드에서 Ruby `config.open_feature.enabled` 및 Node.js `experimental.flaggingProvider.enabled` 설정을 제거하세요.
6. 애플리케이션과 해당 워커를 다시 시작하세요. SDK가 지원하는 경우 공급자를 초기화하고 초기 구성을 기다리세요. PHP는 첫 번째 평가 중에 대기합니다.
7. 호출자가 제공한 기본값과 다른 값으로 구성된 알려진 플래그를 평가하세요. 평가 세부 정보에서 오류를 확인하세요. 원격으로 플래그를 변경하고 애플리케이션이 업데이트를 수신하는지 확인하세요.
8. 애플리케이션이 실험 노출 또는 평가 이벤트를 사용하는 경우 이를 별도로 확인하세요. 성공적인 플래그 평가가 이벤트 전송을 보장하지는 않습니다.

마이그레이션 후, PHP를 제외하고 명시적 소스는 선택 사항입니다. 배포 시 Agentless 전송을 명시적으로 선택해야 하는 경우 유지하세요.

Java의 경우 `com.datadog.openfeature.Provider`를 `dd-openfeature` 1.69.0 이상에서 사용하세요. 독립형 SDK에는 `-javaagent`가 필요하지 않습니다. 애플리케이션이 APM 또는 다른 에이전트 기능을 사용하는 경우 Java 에이전트를 유지하세요.

다른 제품에서 사용하는 경우 전역 Remote Configuration을 비활성화하거나 Datadog Agent를 제거하지 마세요. Feature Flags 소스를 변경해도 해당 제품들은 변경되지 않습니다.

#### Agent 전송 유지 또는 롤백 {#remain-on-agent-delivery-or-roll-back}

레거시 활성화 설정을 제거하기 전에 소스를 명시적으로 설정하세요.

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

Agent의 API 키, 네트워크 액세스 및 Remote Configuration 설정을 유지하세요. Java의 경우 `-javaagent`를 사용하여 `dd-java-agent`를 로드해야 합니다. 애플리케이션을 재시작하고 플래그 업데이트를 확인하세요. SDK는 전송 실패 후 Agentless 전송과 Agent 전송 사이를 자동으로 전환하지 않습니다.

레거시 설정이 `false`인 경우, Feature Flags를 비활성화 상태로 유지하려면 `DD_FEATURE_FLAGS_ENABLED=false`로 교체하세요.

<a id="use-agent-remote-configuration"></a>

## Agent 전송 사용 {#use-agent-delivery}

Datadog Agent 7.55 이상을 사용하세요. 조직 및 Agent에 대해 Remote Configuration을 활성화하고 Agent에서 API 키를 구성하세요. 설정 및 네트워크 요구 사항은 [Remote Configuration][1]을 참조하세요.

시작하기 전에 애플리케이션에서 이를 설정하세요.

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

Java의 경우 `dd-openfeature` 및 `dd-java-agent` 1.69.0 이상을 사용하세요. Java 에이전트를 JVM에 로드합니다.

```bash
java -javaagent:/path/to/dd-java-agent.jar -jar your-application.jar
```

공급자 등록에 대한 [Java 설정][4]을 참조하세요. Java Remote Configuration을 위해서는 프로세스 내 Java 에이전트와 별도의 Datadog Agent가 모두 필요합니다.

### Agent 가용성 {#agent-availability}

Agent 전송을 사용하면 SDK는 Datadog Agent로부터 플래그 구성을 받습니다. 또한 SDK는 Agent를 통해 실험 노출 이벤트를 보냅니다. Agent 가용성은 다음과 같은 영향을 미칩니다.

- **애플리케이션보다 먼저 Agent를 시작하세요.** 애플리케이션이 Agent를 사용할 수 있기 전에 시작되면 Agent를 사용할 수 있게 된 후 애플리케이션을 다시 시작하세요. 일부 SDK는 Agent를 사용할 수 있게 된 후에도 플래그 구성을 로드하지 못하거나 실험 노출 이벤트를 보내지 못할 수 있습니다.
- **첫 번째 구성이 도착하기 전까지 플래그 평가는 기본값을 반환합니다.**
- **SDK가 구성을 받은 후 Agent가 중지되면 SDK는 마지막 구성을 유지합니다.** 플래그 평가는 이 구성을 계속 사용합니다.
- **Agent를 사용할 수 없는 동안 SDK는 노출 이벤트를 잃을 수 있습니다.** Agent를 사용할 수 있게 된 후 SDK가 이러한 이벤트를 보낸다고 가정하지 마세요.

## 고급 구성 {#advanced-configuration}

### 기능 플래그 활성화 또는 비활성화 {#enable-or-disable-feature-flags}

공급자와 두 전송 경로를 모두 비활성화하려면 `DD_FEATURE_FLAGS_ENABLED=false` 값을 설정하세요. 새 설정에는 명시적인 `true` 값이 필요하지 않습니다. PHP에서는 `true`만으로는 전송이 활성화되지 않으므로 소스를 명시적으로 선택하세요.

### 활성화 및 청구 {#activation-and-billing}

Agent를 사용하지 않는 전송 또는 Agent를 통한 전송의 구성 요청은 서버 Feature Flags 청구에 포함됩니다.

- Java, Go, Python, Ruby, Node.js 및 .NET에서 에이전트 없는 폴링은 애플리케이션 코드가 공급자를 초기화하거나 액세스할 때 시작됩니다.
- PHP에서 명시적 소스 설정은 프로세스 시작 중에 전송을 활성화합니다. 공급자 등록만으로는 활성화되지 않습니다.
- `remote_config`를 선택하면 Feature Flags Remote Configuration 구독이 활성화됩니다. 공급자 초기화 전에 시작될 수 있습니다.

### 구성 우선 순위{#configuration-precedence}

언어 SDK가 레거시 설정을 해석하는 방식의 차이를 피하려면 마이그레이션 중에 명시적 소스를 사용하세요.

| 설정 | 결과 |
|---|---|
| `DD_FEATURE_FLAGS_ENABLED=false` | 소스에 관계없이 Feature Flags를 비활성화합니다. |
| 명시적 `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless` | 에이전트 없는 전송을 선택합니다. PHP도 이를 사용하여 전송을 활성화합니다. |
| 명시적 `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config` | Agent를 통한 전송을 선택합니다. |
| 명시적 소스가 없는 레거시 활성화 | Agent를 통한 전송 또는 비활성화된 동작을 유지할 수 있습니다. 마이그레이션할 때 제거하세요. |
| 소스 또는 레거시 설정 없음 | 공급자가 초기화될 때 에이전트 없는 전송을 사용합니다(명시적 소스 선택이 필요한 PHP는 제외). |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/remote_configuration/
[3]: /ko/feature_flags/server/
[4]: /ko/feature_flags/server/java/#use-agent-delivery
[6]: /ko/feature_flags/implementation_patterns/serverless/#send-feature-flag-telemetry