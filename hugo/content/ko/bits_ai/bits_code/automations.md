---
aliases:
- /ko/bits_ai/bits_ai_dev_agent/automations/
description: 일정에 따라 또는 Datadog 신호에 응답하여 세션을 실행하는 Bits Code 자동화를 생성하세요.
disable_toc: false
further_reading:
- link: /bits_ai/bits_code/
  tag: 설명서
  text: Bits Code
title: 자동화
---
## 개요 {#overview}
트리거가 발생할 때(예: 새로운 Code Security 탐지 결과 또는 반복 일정) Bits Code가 [세션][1]을 시작하도록 자동화를 생성합니다. Bits Code는 결과를 풀 리퀘스트나 머지 리퀘스트 또는 Slack 알림으로 전달합니다. 이러한 세션은 사용자 지정 프롬프트로 자동화를 생성하든 Datadog에서 제공하는 템플릿으로 생성하든 관계없이 [AI Credits][8]을 소비합니다. 해당 세션에서의 후속 상호 작용도 AI Credits를 소비합니다.

{{< img src="bits_ai/dev_agent/automations/list.png" alt="'Bits로 자동화하기'라는 제목 아래에 이름, 작성자 및 마지막 실행 등의 열과 4개의 행으로 이뤄진 표가 표시됩니다." style="width:100%;" >}}

Bits Code 자동화를 사용하면 다음을 수행할 수 있습니다.

- 각 세션을 수동으로 시작하지 않고도 일정에 따라 코드 수정을 생성합니다.
- 새로운 APM Recommendation, 불안정한 테스트 또는 Code Security 탐지 결과와 같은 다른 Datadog 제품의 신호에 Bits Code가 응답하도록 합니다.
- 결과 코드 변경 사항을 풀 리퀘스트나 머지 리퀘스트로 직접 보내거나 Slack에서 팀에 알립니다.

## 전제 조건 {#prerequisites}
Bits Code 자동화를 설정하려면 다음 조건을 모두 충족해야 합니다.
- Datadog에서 [`Bits Code Write` (`bits_dev_write`) 권한][6]이 있어야 합니다.
- Bits Code [설정][2]을 완료해야 합니다.
- 자동화가 [Slack 알림을 출력하도록 계획하고 있다면](#slack-message-output), [Slack 통합][4]을 설정해야 합니다.

## 자동화 생성 {#create-an-automation}
[사용자 정의 자동화를 생성](#create-a-custom-automation)할 수 있거나, [Datadog에서 제공하는 자동화 템플릿을 사용](#create-an-automation-from-a-template)할 수 있습니다.

{{< img src="bits_ai/dev_agent/automations/custom_prompt_creation_form.png" alt="'Bits로 자동화하기'라는 제목 아래에 '사용자 정의 프롬프트' 및 '매주'와 같은 필드가 있는 양식이 표시됩니다." style="width:100%;" >}}

기본적으로 새로 생성된 자동화는 {{< ui >}}Active{{< /ui >}} 상태이며 {{< ui >}}My Automations{{< /ui >}} 목록에 나타납니다.

### 사용자 정의 자동화 생성 {#create-a-custom-automation}
사용자 정의 Bits Code 자동화를 생성하려면 다음 단계를 따르세요.
1. Datadog에서 {{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Bits Code{{< /ui >}} > [{{< ui >}}Automations{{< /ui >}}][3]로 이동합니다.
1. {{< ui >}}New Automation{{< /ui >}}을 클릭합니다.
1. {{< ui >}}Automation name{{< /ui >}} 필드에 자동화를 설명하는 이름을 입력합니다.
1. {{< ui >}}Trigger{{< /ui >}} 섹션에서 [트리거](#triggers)를 구성합니다.
1. {{< ui >}}Output{{< /ui >}} 섹션에서 하나 이상의 [출력](#outputs)을 구성합니다.
1. {{< ui >}}Create Automation{{< /ui >}} 또는 {{< ui >}}Create & run now{{< /ui >}}를 클릭합니다.

### 템플릿으로 자동화 생성 {#create-an-automation-from-a-template}
{{< ui >}}Automation Templates{{< /ui >}} 섹션에서 Datadog에서 제공하는 자동화 템플릿을 찾으세요. 여기에는 다음이 포함될 수 있습니다.

- {{< ui >}}Create PRs based on APM Recommendations{{< /ui >}}: 특정 서비스에 대한 APM 권장 사항을 기반으로 풀 리퀘스트나 머지 리퀘스트를 생성합니다.
- {{< ui >}}Fix frequent errors for a repo{{< /ui >}}: [{{< ui >}}Custom Prompt{{< /ui >}}](#custom-prompt-trigger) 트리거를 사용하여 Bits Code에 지난 24시간의 로그를 스캔하고 가장 자주 발생한 오류를 찾아 수정 사항이 포함된 풀 리퀘스트나 머지 리퀘스트를 생성하도록 지시합니다.

템플릿 타일을 클릭하면 새로운 자동화 양식으로 이동합니다. 자동화를 생성하기 전에 [출력](#outputs)을 구성해야 합니다.

## 트리거 {#triggers}
트리거는 자동화가 실행되는 시점과 Bits Code가 작동하는 대상을 정의합니다. 트리거는 최대 세 가지 요소로 구성됩니다. 

- [제품 탐지 결과](#product-finding-trigger): Datadog 내의 신호(예: Error Tracking 문제)
- [사용자 정의 프롬프트](#custom-prompt-trigger): 선택한 리포지토리에 대해 Bits Code가 수행할 작업을 지시하는 자유 형식의 지침
- [일정](#schedule-trigger): 매일 또는 특정 요일과 같은 반복적인 주기

{{< ui >}}Add Trigger{{< /ui >}}를 클릭하여 구성 요소를 추가합니다. 제품 탐지 결과와 일정을 결합해 사용하거나, 사용자 정의 프롬프트를 일정과 결합해 사용하거나, 제품 탐지 결과를 단독으로 사용할 수 있습니다.

주어진 기간(예: `5 runs per Week`)에 자동화로 생성할 수 있는 Bits Code 세션 수를 제한하려면 {{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}Set max runs{{< /ui >}}를 클릭합니다. 한 번의 자동화 실행으로 여러 세션을 생성할 수 있습니다. 이 설정을 사용하면 자동화가 생성하는 풀 리퀘스트나 머지 리퀘스트 또는 Slack 알림의 수를 제어할 수 있습니다.

### 제품 탐지 결과 트리거 {#product-finding-trigger}
제품 탐지 결과 트리거는 다른 Datadog 제품(예: Error Tracking 또는 Code Security)에서 새로운 문제가 발생할 때 자동화를 실행합니다. 제품 탐지 결과 트리거는 단독으로 사용해 새로운 탐지 결과가 있을 때마다 자동화를 실행하거나, 정의한 [일정](#schedule-trigger) 및 조회 기간({{< ui >}}New findings within{{< /ui >}} 필드에서 설정)과 함께 사용할 수 있습니다.

<div class="alert alert-info">일반적으로는 새로운 탐지 결과를 즉시 해결하기 위해 제품 탐지 결과 트리거를 단독으로 사용하지만, 일정 및 조회 기간과 결합하여 사용하면 특정 시간대에만 새로운 탐지 결과를 모니터링하도록 설정할 수 있습니다. 예를 들어 매주 수요일에 배포하는 경우, APM Recommendations 트리거가 매주 목요일에 실행되도록 하고 조회 기간을 지난 24시간으로 구성할 수 있습니다.</div>

제품 탐지 결과 트리거를 설정할 때, 제품에 따라 다양한 추가 필터를 구성할 수 있습니다. 예를 들면 다음과 같습니다.
  - {{< ui >}}Flaky Tests{{< /ui >}}에서는 {{< ui >}}Repository{{< /ui >}}, {{< ui >}}Branch{{< /ui >}} (기본값은 리포지토리의 기본 브랜치), {{< ui >}}Status{{< /ui >}}를 기준으로 필터링할 수 있습니다.
  - {{< ui >}}Code Security (SAST){{< /ui >}}에서는 {{< ui >}}Repository{{< /ui >}}, {{< ui >}}Severity{{< /ui >}}, {{< ui >}}Rule to remediate{{< /ui >}}를 기준으로 필터링하고 {{< ui >}}Filter out findings identified as false positives by Bits AI{{< /ui >}}을 전환할 수 있습니다.

<div class="alert alert-warning">자동화를 트리거하는 각 탐지 결과는 고유한 세션과 관련 풀 또는 머지 리퀘스트를 가져야 합니다. 여러 개의 탐지 결과는 단일 세션에서 수정할 수 없습니다.</div>

### 사용자 정의 프롬프트 트리거 {#custom-prompt-trigger}
사용자 정의 프롬프트는 자동화가 실행될 때마다 선택한 리포지토리에 대해 Bits Code가 수행할 작업을 자유 형식 텍스트로 알려줍니다. 특정 Datadog 신호에 연결되지 않은 반복 유지 관리 작업(예: 종속성 업데이트 또는 문서 새로 고침)에 사용자 정의 프롬프트를 사용하세요.

### 일정 트리거 {#schedule-trigger}
일정 트리거는 자동화가 실행되는 시간을 제어합니다. [제품 탐지 결과](#product-finding-trigger) 또는 [사용자 정의 프롬프트](#custom-prompt-trigger)와 결합해 사용할 수 있습니다. 일정은 다음과 같은 옵션 중에서 선택하여 설정할 수 있습니다.
  - {{< ui >}}Every…{{< /ui >}}: 미리 설정된 주기(예: `Every day at 09:00 am`)를 선택합니다.
  - {{< ui >}}Custom Schedule{{< /ui >}}: 특정 요일과 시간(예: `Mo, We, Fr at 03:00 pm`)을 선택합니다.

## 출력 {#outputs}
출력은 [세션][1]이 완료된 후 Bits Code가 수행하는 작업을 정의합니다. 하나의 자동화는 [풀 또는 머지 리퀘스트 열기](#pull-or-merge-request-output) 및 [Slack 알림 생성](#slack-message-output)을 포함한 하나 이상의 출력을 가질 수 있습니다.

### 풀 또는 머지 리퀘스트 출력 {#pull-or-merge-request-output}
자동화는 다음과 같이 구성할 수 있습니다.
- {{< ui >}}Create a PR or MR{{< /ui >}}: 제안된 변경 사항으로 풀 또는 머지 리퀘스트를 엽니다.
- {{< ui >}}Draft a PR or MR{{< /ui >}}: 제안된 변경 사항으로 초안 풀 또는 머지 리퀘스트를 엽니다.

Datadog 관리자는 [Bits Code 설정][7]의 {{< ui >}}Create pull and merge requests as Bits Code{{< /ui >}} 설정을 통해 풀 또는 머지 리퀘스트 작성자를 구성할 수 있습니다. 이 설정이 활성화되면 소스 코드 관리 제공업체의 Bits Code 통합 ID(예: `datadog[bot]` GitHub App 계정)가 작성자가 됩니다. 비활성화된 경우, 세션 생성자가 연결한 소스 코드 관리 계정이 작성자가 됩니다.

### Slack 메시지 출력 {#slack-message-output}
자동화를 구성하여 [세션][1] 및 코드 변경 사항이 요약된 Slack 메시지를 보낼 수 있습니다. Slack 출력 외에 풀 또는 머지 리퀘스트 출력을 사용하는 경우, Bits Code는 Slack 메시지에 풀 또는 머지 리퀘스트 링크를 포함합니다.

Slack 메시지 출력을 추가하면 Bits Code는 기본적으로 [카탈로그][5]에서 영향을 받는 서비스에 대해 구성된 채널로 메시지를 보냅니다. 대체 Slack 채널을 설정할 수 있으며, 카탈로그에 채널이 설정되어 있지 않은 경우 이 채널이 사용됩니다.

## Confluence 액세스 {#confluence-access}
자동화에 Confluence 도구를 추가하면 Bits Code가 세션 중에 Confluence 페이지를 다룰 수 있습니다. 자동화에 Confluence 도구를 추가한 다음 구성을 엽니다. 구성에는 {{< ui >}}Read/Search all Confluence pages{{< /ui >}} 옵션과 쓰기 액세스를 제어하는 {{< ui >}}Edit{{< /ui >}} 섹션이 포함되어 있습니다.

Bits Code가 Confluence에 쓰기 작업을 수행하려면 먼저 Datadog 관리자가 [Bits Code 설정][7]의 {{< ui >}}Integrations{{< /ui >}} 섹션에서 Confluence 계정을 선택해야 합니다. 이 계정은 [Confluence 통합][9]에서 Bits AI에 대해 연결되고 활성화되어 있어야 합니다. 계정을 선택하기 전까지는 쓰기 토글을 켤 수 없습니다. 자동화는 사용자의 Confluence ID가 아닌 이 계정의 권한으로 Confluence에 쓰기를 수행합니다.

{{< ui >}}Edit{{< /ui >}} 섹션에서 {{< ui >}}Space{{< /ui >}} 필드를 사용하여 하나 이상의 Confluence 공간을 선택하거나 {{< ui >}}Any space{{< /ui >}}을 선택합니다. 공간을 선택하는 것만으로는 쓰기 권한이 부여되지 않습니다. 허용하려는 각 작업의 토글을 켭니다. {{< ui >}}Any space{{< /ui >}}를 선택할 때를 포함하여 두 토글 모두 기본적으로 꺼져 있습니다.
- {{< ui >}}Create pages{{< /ui >}}: 권한이 부여된 공간 내의 기존 페이지 아래에 새 페이지를 게시하거나, 상위 페이지가 지정되지 않은 경우 공간 루트에 게시합니다.
- {{< ui >}}Update pages{{< /ui >}}: 권한이 부여된 공간에 있는 기존 페이지의 제목과 본문을 바꿉니다. 이를 위해 Bits Code는 페이지의 전체 콘텐츠를 읽으므로, 이 토글을 켜면 Bits Code가 권한이 부여된 공간에 있는 페이지의 전체 콘텐츠를 읽을 수 있게 됩니다.

페이지를 업데이트할 때 Bits Code는 해당 페이지를 같은 공간 내의 다른 페이지 아래로 이동할 수도 있습니다. 새 상위 페이지가 지정되지 않으면 페이지는 현재 상위 페이지를 유지합니다. Bits Code는 페이지를 다른 공간으로 이동하거나 페이지 자체의 하위로 이동할 수 없습니다. Bits Code는 페이지의 명시적 제한을 편집하지 않으므로 페이지를 이동하면 상속되는 권한이 변경될 수 있습니다. Bits Code는 페이지를 삭제하거나 페이지 권한을 변경할 수 없습니다.

페이지 제목은 255bytes로, 페이지 본문은 256KiB로 제한됩니다. 생성 및 업데이트 작업은 기본적으로 조직당 시간당 30회의 작업 속도 제한을 공유합니다. Bits Code가 페이지를 읽은 후 다른 사용자가 페이지를 변경하면, Bits Code의 업데이트는 해당 변경 사항을 덮어쓰지 않고 실패합니다.

## 자동화 관리 {#manage-automations}
[{{< ui >}}Automations{{< /ui >}}][3]의 {{< ui >}}My Automations{{< /ui >}} 탭에서 본인이 생성한 자동화를 확인하세요. 조직의 모든 사용자가 생성한 자동화를 보려면 {{< ui >}}All{{< /ui >}}로 전환하세요.

모든 자동화를 일시 중지하거나 재개할 수 있지만, 직접 만든 자동화만 편집하거나 삭제할 수 있습니다.

## 추가 자료 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/bits_ai/bits_code/#sessions
[2]: /ko/bits_ai/bits_code/setup/
[3]: https://app.datadoghq.com/code/automations
[4]: /ko/integrations/slack/
[5]: /ko/internal_developer_portal/catalog/
[6]: /ko/account_management/rbac/permissions/#bits-ai
[7]: https://app.datadoghq.com/code/settings
[8]: /ko/account_management/billing/ai_credits/
[9]: /ko/integrations/confluence/