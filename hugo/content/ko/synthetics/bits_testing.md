---
description: 애플리케이션을 탐색하여 중요한 사용자 여정을 매핑하고 포괄적인 Synthetic 테스트를 생성하는 AI Agent인 Bits
  Testing을 사용해 보세요.
further_reading:
- link: https://www.datadoghq.com/blog/bits-testing-test-coverage/
  tag: 블로그
  text: Bits Testing으로 Synthetic 테스트 적용 범위 자동화
- link: /synthetics/test_suites/
  tag: 설명서
  text: 테스트 모음
- link: /synthetics/browser_tests/
  tag: 설명서
  text: Browser Testing
- link: /synthetics/api_tests/http_tests
  tag: 설명서
  text: HTTP 테스트
- link: /synthetics/network_path_tests/
  tag: 설명서
  text: Network Path Testing
- link: /synthetics/guide/rum-to-synthetics/
  tag: 설명서
  text: Session Replay에서 Synthetic 테스트 생성
- link: /account_management/billing/ai_credits/
  tag: 설명서
  text: AI 크레딧
- link: https://www.datadoghq.com/pricing/?product=synthetic-monitoring#products
  tag: 요금
  text: Synthetic Monitoring 가격
title: Bits Testing
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">선택한 <a href="/getting_started/site">Datadog 사이트</a>에서는 Bits Testing이 지원되지 않습니다 ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## 개요 {#overview}

Bits Testing은 애플리케이션을 탐색하여 가장 중요한 사용자 여정을 매핑하는 AI Agent입니다. 테스트 적용 범위를 늘리는 방법이 권장되며, 적용 범위 격차를 해소하는 데 필요한 Synthetic 테스트를 생성할 수 있습니다.

Bits Testing 사용 요금이 어떻게 청구되는지 [AI Credits][14]에서 확인할 수 있습니다.

## Bits Testing에 액세스{#access-bits-testing}

다음 중 한 가지 방법을 사용하여 Synthetic Monitoring & Testing에서 Bits Testing을 여세요.

Synthetic Monitoring & Testing 상단 탐색 메뉴의 - **Bits Testing**.
- `Cmd+K` (macOS) 또는 `Ctrl+K`(Windows) 키를 누른 다음 Bits Testing을 검색합니다.
**Digital Experience > Synthetic Monitoring & Testing** 아래의 측면 탐색 메뉴에 있는 - **Bits Testing**
- {{< ui >}}Generate a Test With Bits Testing{{< /ui >}} 세션 리플레이의 세부 정보 패널에서. [세션 리플레이에서 테스트 생성][10]을 참조하세요.

## Bits Testing 작업 트리거 {#trigger-a-bits-testing-job}

Bits Testing 작업을 트리거하려면 역할에 `synthetics_read` 및 `synthetics_write` [권한][13]이 포함되어야 합니다.

1. Bits Testing 페이지에서 원하는 적용 범위를 쉬운 말로 설명하거나 제안된 프롬프트를 선택합니다. 예를 들어, Bits Testing에 전반적인 적용 범위 확대를 요청하거나 특정 기능에 집중하도록 요청할 수 있습니다.
1. 시작 URL을 확인합니다. Bits Testing이 다른 도메인으로 연결되는 링크를 따라가지 않도록 {{< ui >}}Restrict Discovery to the start URL domain{{< /ui >}}을 활성화된 상태로 둡니다. 애플리케이션의 로그인 흐름이 사이트 외부로 리디렉션되었다가 돌아오는 경우 이 기능을 끕니다.
1. Bits Testing 작업을 실행할 위치를 선택합니다.
   - 관리형 위치. [지원되는 위치](#supported-locations) 섹션을 참조하세요.
   - 원격 실행을 사용하는 [비공개 위치][5]. [비공개 위치에서 Bits Testing 실행](#run-bits-testing-from-a-private-location)을 참조하세요.
1. 선택적으로 [프로필](#profiles)을 선택합니다.
1. 검토 모드를 선택합니다.
   - {{< ui >}}Ask about every action{{< /ui >}}: 실제 데이터를 변경하는 민감한 작업을 수행하기 전에 해당 작업을 승인하거나 거부할 때까지 일시 중지합니다. [민감한 작업 승인 또는 거부](#approve-or-deny-sensitive-actions)를 참조하세요.
   - {{< ui >}}Auto-approve actions{{< /ui >}}: 일시 중지하지 않습니다. 테스트 환경에서만 사용합니다.
1. {{< ui >}}Start Discovery{{< /ui >}}을 클릭하거나 프로필을 선택하지 않은 경우 {{< ui >}}Start Discovery Without a Profile{{< /ui >}}을 클릭합니다.

{{< img src="synthetics/bits_testing/start_discovery.png" alt="시작 URL, 위치, 프로필 및 검토 모드 선택기가 있는 Bits Testing 작업 구성 패널입니다." style="width:80%;" >}}

<div class="alert alert-info">애플리케이션이 봇 보호 또는 WAF 뒤에 있는 경우 <a href="#troubleshooting">문제 해결</a>을 참조하세요.</div>

### 비공개 위치에서 Bits Testing 실행 {#run-bits-testing-from-a-private-location}

비공개 네트워크에서만 액세스할 수 있는 내부 애플리케이션에 대해 Discovery를 실행하려면 비공개 위치를 선택합니다. Bits Testing은 원격 실행을 사용하여 애플리케이션에 도달합니다. 비공개 위치는 애플리케이션에 연결되는 일시적인 터널을 엽니다. Bits Testing 작업 자체는 사용자 환경 내부가 아닌 Datadog 관리형 인프라에서 실행됩니다. 작업 결과에는 작업 위치로 선택한 비공개 위치가 나열됩니다.

#### 전제 조건 {#prerequisites}

- **작업자 버전**: 비공개 위치 작업자 `v1.74.0` 이상. [Docker Hub의 비공개 위치 작업자 페이지][9]에서 최신 이미지를 가져옵니다. 이전 버전의 작업자는 계속 실행되지만 Bits Testing용으로 선택할 수 없습니다.
- **원격 실행 활성화됨**: 비공개 위치의 [구성 파일][12]에서 `disableRemoteExecution` 값을 `false`로 설정한 다음 작업자를 배포합니다. 기존 비공개 위치의 경우 작업자 이미지를 먼저 업그레이드한 후 다시 배포합니다.

## 프로필 {#profiles}

프로필은 로그인 자격 증명과 같이 Bits Testing이 애플리케이션과 상호 작용하는 동안 사용하는 컨텍스트를 저장합니다.

프로필을 생성하려면 다음 단계를 따르세요.

1. {{< ui >}}Profile{{< /ui >}} 드롭다운 메뉴를 열고 {{< ui >}}\+ New Profile{{< /ui >}} 항목을 선택합니다.
1. 프로필 이름을 지정합니다.
1. 하나 이상의 변수를 추가합니다. 각 변수에 대해 다음 항목을 설정합니다.
   - **사용**: 변수의 용도(예: `username` 또는 `password`).
   - **값**: 입력된 값 또는 기존 [전역 변수][3]입니다.
1. {{< ui >}}Create Profile{{< /ui >}}을 클릭합니다.

현재 작업을 위해 새 프로필이 자동으로 선택됩니다. 저장된 프로필은 변수를 재정의하지 않아도 이후 Bits Testing 작업에서 재사용할 수 있습니다.

{{< img src="synthetics/bits_testing/bits_testing_agent_profile_modal.png" alt="이름, 변수 사용 및 값에 대한 필드가 있는 프로필 생성을 위한 새 프로필 모달입니다." style="width:100%;" >}}

## 결과 검토 {#review-results}

Bits Testing 작업이 진행 중일 때, 승인을 위해 일시 중지되었을 때 또는 완료된 후에 검토하세요.

### 진행 중인 작업 보기{#view-a-job-in-progress}

Bits Testing은 사용자가 제공한 URL에서 시작하여 애플리케이션을 탐색합니다. 새 페이지를 만날 때마다 시도할 작업 세트를 결정하며, 애플리케이션을 탐색하면서 이 과정을 반복합니다. {{< ui >}}My Jobs{{< /ui >}} 아래의 작업을 클릭하여 진행 중이거나 완료된 후의 작업을 확인합니다.

{{< img src="synthetics/bits_testing/bits_testing_in_progress.png" alt="진행 중인 Bits Testing 작업, 시작 URL에서 애플리케이션 탐색 중." style="width:100%;" >}}

### 민감한 작업 승인 또는 거부{#approve-or-deny-sensitive-actions}

검토 모드를 {{< ui >}}Ask about every action{{< /ui >}}로 설정하면 Bits Testing은 민감한 작업 전에 일시 중지됩니다. 맵에 해당 작업과 검토가 필요한 이유를 설명하는 {{< ui >}}Approval needed{{< /ui >}} 카드가 표시됩니다.

- {{< ui >}}Approve{{< /ui >}} 버튼을 클릭하면 Bits Testing이 해당 경로를 계속 탐색합니다.
- {{< ui >}}Deny{{< /ui >}} 버튼을 클릭하여 해당 작업을 건너뜁니다. Bits Testing은 해당 분기 탐색을 중단하고 맵에 거부됨으로 표시한 다음 다른 경로를 계속 탐색합니다.
- 승인 기한이 만료될 때까지 응답하지 않으면 Bits Testing은 이를 거부로 간주하고 해당 분기 탐색을 중단합니다.

{{< img src="synthetics/bits_testing/bits_testing_action_denied.png" alt="Action denied, won't continue로 표시되어 계속 진행되지 않는 가입 작업과 Approve 및 Deny 버튼이 있는 프로필 편집용 Approval needed 카드가 포함된 탐색 맵입니다." style="width:100%;" >}}

### 탐색된 작업 검사 {#inspect-an-explored-action}

맵의 노드를 클릭하면 해당 단계에 대한 세부 정보 패널이 열립니다. 패널에는 다음이 표시됩니다.

- **작업**: Bits Testing이 수행한 작업입니다.
- **페이지**: 작업이 발생한 URL입니다.
- **추론**: Bits Testing이 이 작업을 선택한 이유입니다.
- **단계**: 수행된 특정 상호 작용입니다. 예를 들어, **장바구니에 제품 추가** 작업은 **Add to cart 버튼 클릭** 단계에 해당할 수 있습니다.

패널의 탐색 컨트롤을 사용하여 작업 중에 캡처된 스크린샷 사이를 이동합니다.

{{< img src="synthetics/bits_testing/bits_testing_step_detail.png" alt="스크린샷, 수행된 작업, 페이지 URL, 에이전트의 추론 및 수행된 단계를 보여주는 단계 세부 정보 패널입니다." style="width:90%;" >}}

### 완료된 작업 보기 {#view-a-completed-job}

작업이 완료되면 Bits Testing은 맵을 업데이트하여 두 가지 유형의 경로를 구분합니다.

- **탐색 경로**: Bits Testing이 애플리케이션을 탐색하는 동안 시도한 모든 페이지 및 작업입니다.
- **생성된 여정으로의 경로**: 테스트 모음을 생성한 특정 작업 시퀀스입니다.

작업이 성공적으로 완료되지 않으면 맵에 작업을 중단시킨 오류가 표시됩니다.

{{< img src="synthetics/bits_testing/bits_testing_results_graph.png" alt="탐색된 분기와 발견된 여정을 보여주는 완료된 Bits Testing 탐색 맵입니다." style="width:100%;" >}}

## 생성된 테스트 모음 {#generated-test-suites}

녹색 여정 카드를 클릭하여 해당 여정에 대한 AI 생성 테스트 모음을 엽니다. 테스트 모음에는 다음 테스트가 포함될 수 있습니다.

- **[브라우저 테스트][6]**: 사용자가 여정을 완료하기 위해 수행하는 상호 작용을 어설션과 함께 재생합니다.
- **[HTTP 테스트][7]**: 여정에서 데이터를 검색하기 위해 호출하는 엔드포인트를 검증합니다.
- **[Network Path 테스트][8]**: 여정을 구동하는 호스트에 연결할 수 있는지 확인합니다.

테스트 모음의 각 테스트에는 무료 샘플 테스트 실행이 포함되어 있습니다. 테스트 모음을 검토하고 다음 중 하나를 수행하세요.

- 테스트 모음이 관련이 없는 경우 {{< ui >}}Ignore{{< /ui >}}를 클릭하고 필요시 이유에 대한 피드백을 공유하세요.
- {{< ui >}}Start Testing{{< /ui >}}을 클릭하여 테스트 모음의 테스트를 계정에 추가하세요. 이 작업에는 `synthetics_write` [권한][13]이 필요합니다.

테스트 모음을 시작하면 각 테스트는 편집하거나 삭제할 수 있는 일반 Synthetic 테스트가 됩니다. 기본적으로 생성된 테스트는 Bits Testing 작업을 위해 선택한 위치에서 5분마다 실행됩니다.

{{< img src="synthetics/bits_testing/bits_testing_generated_suite.png" alt="브라우저, HTTP 및 Network Path 테스트가 포함된 생성된 테스트 모음으로, 통과한 실행의 세부 정보를 보여줍니다." style="width:100%;" >}}

## 지원되는 위치 {#supported-locations}

{{% managed-locations-bits-testing %}}

Bits Testing에서 생성된 브라우저 및 HTTP 테스트는 [비공개 위치][5]를 포함하여 다른 Synthetic 테스트와 동일한 위치를 지원합니다. 생성된 Network Path 테스트는 비공개 위치에서 실행할 수 없습니다. 이 테스트는 관리형 위치(Azure 제외) 또는 Datadog Agent에서만 실행됩니다. [Network Path Testing][8]을 참조하세요.

## 문제 해결 {#troubleshooting}

### 봇 보호 또는 WAF가 Bits Testing을 차단함 {#bot-protection-or-a-waf-blocks-bits-testing}

애플리케이션이 봇 보호 또는 Web Application Firewall(WAF) 뒤에 있는 경우, 공급업체에서 Synthetic Monitoring IP를 허용하세요. [Datadog IP 범위][2]의 `synthetics`에서 해당 IP를 찾을 수 있습니다. Bits Testing을 단일 위치에서 실행하려면 대신 해당 위치의 IP 범위만 허용할 수도 있습니다. Bits Testing이 실행될 수 있는 위치는 [지원되는 위치](#supported-locations) 섹션을 참조하세요.

또는 관리형 위치 대신 [비공개 위치](#run-bits-testing-from-a-private-location)에서 Bits Testing을 실행하세요. 그러면 트래픽이 귀하의 네트워크 내부에서 애플리케이션에 도달합니다. 봇 보호 기능이나 퍼블릭 클라우드 트래픽을 차단하는 WAF는 이를 차단하지 않습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: /ko/api/latest/ip-ranges/list-ip-ranges/
[3]: /ko/synthetics/platform/settings/#global-variables
[5]: /ko/synthetics/platform/private_locations/
[6]: /ko/synthetics/browser_tests/
[7]: /ko/synthetics/api_tests/http_tests
[8]: /ko/synthetics/network_path_tests/
[9]: https://hub.docker.com/r/datadog/synthetics-private-location-worker
[10]: /ko/synthetics/guide/rum-to-synthetics/#generate-a-test-from-a-session-replay
[12]: /ko/synthetics/platform/private_locations/configuration/
[13]: /ko/account_management/rbac/permissions/#synthetic-monitoring
[14]: /ko/account_management/billing/ai_credits/