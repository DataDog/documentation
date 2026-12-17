---
description: 진행 중인 운영 작업을 Bits에 할당하여 단일 운영 루프에서 문제를 감지, 조사 및 해결하도록 하세요.
further_reading:
- link: /bits_ai/
  tag: 설명서
  text: Bits AI 개요
- link: /bits_ai/bits_detection/
  tag: 설명서
  text: Bits Detection
- link: /bits_ai/bits_investigation/
  tag: 설명서
  text: Bits Investigation
- link: /bits_ai/bits_remediation/
  tag: 설명서
  text: Bits Remediation
title: Bits 자율 운영
---
## 개요 {#overview}

Autonomous Operations를 통해 Bits는 프로덕션 경보의 초기 대응자로 팀에 합류하여 경보를 분류하고 주의가 필요한 문제를 조사하며 다음 단계를 제안합니다. 수정 작업이 승인되면 Bits가 이를 실행하고 문제가 해결되었는지 확인하여 경보 발생부터 해결까지 걸리는 시간을 단축하고 시스템을 정상 상태로 유지합니다.

Autonomous Ops는 [Bits Detection][1], [Bits Investigation][2] 및 [Bits Remediation][3]을 연결합니다. 엔드포인트의 오류율 증가나 지연 시간과 같은 애플리케이션 문제와 호스트, 컨테이너 및 서버리스 함수 전반의 인프라 문제를 처리할 수 있습니다.

Datadog, Slack 또는 [Datadog MCP Server][4]를 통해 Autonomous Ops와 함께 작업할 수 있습니다. 

## 전제 조건 {#prerequisites}

- 시스템이 비정상 상태일 수 있을 때 경보를 보내는 [모니터를 생성합니다][7].
- (선택 사항) [자동 코드 수정 활성화][16]를 통해 Bits가 코드 수정을 위한 풀 요청을 생성하도록 합니다.
- (선택 사항) 승인 후 Bits가 인프라 작업을 수행하도록 허용하는 방법:
  1. Bits가 수행할 작업 유형을 설정합니다.
     - Kubernetes의 경우 [Kubernetes 작업][20]을 참조합니다.
     - Amazon EC2, Amazon ECS 및 AWS Lambda의 경우 [AWS 작업][21]을 참조합니다.
  1. [하나 이상의 가드레일 생성][18]을 통해 Bits가 작업을 수행하도록 승인합니다.
- (권장) [Slack 통합][19]을 설치하고 팀의 운영 채널에 Bits를 추가합니다.

## 범위 {#scopes}

{{< callout url="#" btn_hidden="true" header="false" >}}
일부 범위 옵션은 미리 보기 상태이며 조직에서 사용하지 못할 수도 있습니다. 액세스 권한은 계정 관리자에게 문의하세요.
{{< /callout >}}

하나 이상의 _범위_를 생성하여 Autonomous Ops를 활성화합니다. 각 범위는 Bits가 상태 및 성능 문제를 감지, 분류 및 조사할 위치를 정의합니다.

### 요구 사항 {#requirements}

범위를 생성하고 관리하려면 다음 권한이 필요합니다.

- Bits Investigations Read
- Bits Investigations Write
- Monitors Write

Datadog에서 사용 가능한 권한에 대한 자세한 내용은 [Datadog 역할 권한][9]을 참조하세요.

### 범위 생성 {#create-a-scope}

다음 단계는 Datadog에서 범위를 생성하는 방법을 설명합니다. [Bits Chat][6], Slack 또는 [Datadog MCP Server][4]에서 Bits에게 범위를 생성하도록 요청할 수도 있습니다.

범위를 생성하려면 다음 단계를 따르세요.

1. [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}}][24]로 이동하여 {{< ui >}}Create scope{{< /ui >}}를 클릭합니다.
1. 범위 유형을 선택하고 필드를 작성합니다.

   | 범위 유형 | 구성 방법 |
   |---|---|
   | {{< ui >}}Watch&nbsp;parts&nbsp;of&nbsp;my&nbsp;system{{< /ui >}} | <ol><li>Bits가 감시할 리소스에 대한 태그를 입력합니다.</li><li>Bits가 건너뛸 리소스 유형은 선택 해제합니다.<div class="alert alert-info">호스트 및 Serverless 리소스 유형은 미리 보기 상태입니다.</div></li><li>(선택 사항) 자동 조사를 끄려면 {{< ui >}}Investigate{{< /ui >}}를 선택 해제합니다.</li><li>(선택 사항) (미리 보기) Bits가 서비스에 대한 모니터를 생성하고 관리하도록 하려면 {{< ui >}}Enable Bits Managed Monitors for services{{< /ui >}}을 켭니다.</li></ol> |
   | {{< ui >}}Watch&nbsp;monitor&nbsp;alerts{{< /ui >}} | Bits가 감시할 모니터에 대한 태그나 쿼리를 입력합니다. |
   | {{< ui >}}Watch&nbsp;a&nbsp;Slack&nbsp;channel{{< /ui >}} | Bits가 참여할 Slack 채널을 선택합니다. 선택적으로 태그를 사용하여 모니터를 제외할 수 있습니다. |

1. 팀에 가장 중요한 경보가 무엇인지 자연어로 설명합니다. Bits가 따를 특정 런북 단계를 추가할 수도 있습니다.
1. 이 범위에서 활동이 있을 때 하나 이상의 Slack 채널에 게시하도록 Bits를 구성합니다.
1. {{< ui >}}Create Scope{{< /ui >}}를 클릭합니다.

   범위를 생성하면 Bits가 범위 내의 모니터나 Slack 채널에서 문제를 감시합니다. Bits는 문제를 분류 및 조사한 후 해결 계획을 생성합니다. Bits는 사용자가 설정한 [가드레일][18] 내에서 해결 계획을 적용할 수 있습니다.

범위에 AI 크레딧 사용량 할당량을 추가하는 방법에 대한 자세한 내용은 [크레딧 사용량 관리](#manage-credit-usage) 섹션을 참조하세요.

### 범위 조회 및 관리 {#view-and-manage-scopes}

범위를 조회하려면 [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Scopes{{< /ui >}}][24]로 이동하세요. 각 범위에 대해 목록에는 상태, 포함 범위, 가장 최근의 Bits 활동, Bits가 해당 범위에 대해 수행한 실행 횟수가 표시됩니다. 목록에서 범위를 검색, 필터링 및 고정할 수 있으며, 범위를 열어 최근 Bits 활동을 검토할 수 있습니다.

각 범위에 대한 페이지에는 해당 범위의 최근 Bits 활동이 나열되며, 각 항목에 대한 분류 결과 또는 해결 단계가 표시됩니다. 또한 범위의 구성도 표시됩니다. 범위 설정을 변경하려면 {{< ui >}}Edit scope{{< /ui >}}를 클릭하세요.

<div class="alert alert-info">범위를 생성한 후에는 해당 유형을 변경할 수 없습니다. 예를 들어, 모니터 경보를 감시하는 범위를 생성한 경우, 해당 범위를 편집하여 대신 시스템의 일부를 감시하도록 변경할 수 없습니다. 다른 서비스, 모니터 또는 Slack 채널을 포함하려면 추가 범위를 생성하세요.</div>

## 크레딧 사용량 관리 {#manage-credit-usage}

Autonomous Ops 활동은 [AI 크레딧][22]을 사용합니다.

범위에서 사용할 수 있는 AI 크레딧 수를 제어하려면 [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Credit Usage{{< /ui >}}][23]에서 할당량을 설정합니다.

다음 항목을 설정할 수 있습니다.

- 각 범위에 적용되는 기본 할당량
- 개별 범위에 대한 할당량
- 모든 Autonomous Ops 활동에 대한 총 할당량

## Bits 활동 검토 {#review-bits-activity}

Autonomous Ops {{< ui >}}Issues{{< /ui >}} 뷰는 범위 전반의 Bits 활동을 보여줍니다.

Bits 활동 검토 방법:

1. [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Issues{{< /ui >}}][25]로 이동합니다. {{< ui >}}Scopes{{< /ui >}} 뷰에서 범위의 {{< ui >}}Review issues{{< /ui >}}를 클릭할 수도 있습니다.
1. 검토하려는 문제를 찾습니다. 목록을 좁히려면 검색 쿼리를 편집하거나 {{< ui >}}Filters{{< /ui >}}를 클릭하거나 시간 범위를 변경합니다.
1. 문제를 클릭하여 조사를 엽니다. 분류 결정, Bits가 테스트한 가설, 그리고 근본 원인과 영향을 포함하는 결론을 검토합니다.
1. {{< ui >}}Remediation{{< /ui >}} 아래에서 Bits가 제안한 다음 단계를 검토합니다. 각 단계에서 작업을 승인하거나 제공된 단계에 따라 직접 문제를 해결합니다.
1. 수정 사항이 적용되면 다음 단계인 {{< ui >}}Verify resolution{{< /ui >}}을 클릭합니다. Bits가 문제가 해결되었는지 확인합니다. 자세한 내용은 [문제 해결 확인][12]을 참조하세요.
1. (권장) 결론 및 다음 단계에 있는 좋아요 또는 싫어요 버튼을 사용하여 Bits에 조사에 대한 피드백을 제공합니다.

## 도입 모범 사례 {#adoption-best-practices}

- **집중된 범위로 시작하세요.** 한 팀의 서비스, 프로덕션 모니터 세트 또는 담당 팀이 명확한 운영 채널을 선택하세요. 초기 롤아웃 중에는 관련 없는 서비스와 대응 절차를 혼합하지 마세요.
- **운영 컨텍스트를 제공하세요.** 중요한 고객 워크플로, 경보 발생 시 수행할 확인 작업, 따라야 할 런북을 설명하세요. 조사에서 컨텍스트가 누락되거나 잘못된 문제에 초점을 맞출 경우 범위 지침을 업데이트하세요.
- **범위를 확장하기 전에 결과를 검토하세요.** Bits가 의미 있는 문제를 우선시하는지, 증거로 결론을 뒷받침하는지, 적절한 수정 사항을 제안하는지 확인하세요. 피드백을 바탕으로 지침을 개선하고, 범위를 추가하기 전에 크레딧 사용량을 검토하세요.

예를 들어, 다음과 같은 범위 지침을 추가하세요.

> 결제에 영향을 미치는 프로덕션 오류를 우선시하세요. 최근 배포 및 업스트림 종속성을 확인하세요. 결제 인시던트 런북을 따르고, 조사 결론에 영향을 받은 서비스와 고객에게 미친 영향을 포함하세요.

## 자주 묻는 질문 {#frequently-asked-questions}

### 기존 경보 알림이 계속되나요? {#do-existing-alert-notifications-continue}

예. Bits는 기존 알림과 함께 경보를 분류합니다. Autonomous Ops를 평가하는 동안 팀의 알림 및 대응 절차를 그대로 유지하세요. 팀이 Slack에서 작업하는 경우 [Slack에서 Bits 설정][26]을 참조하세요.

### 수정 조치 없이 조사를 진행할 수 있나요? {#can-investigations-run-without-remediation-actions}

예. 원클릭 인프라 작업을 활성화하지 않고도 조사 및 권장 사항을 사용할 수 있습니다. 팀이 준비되면 해당 작업을 구성하세요. 요구 사항은 [Infrastructure Actions][27]을 참조하세요.

### Bits가 실행할 수 있는 작업을 제어하는 것은 무엇인가요? {#what-controls-which-actions-bits-can-run}

[가드레일][18]은 Bits가 실행할 수 있는 인프라 작업, 해당 작업이 적용되는 리소스, 그리고 이를 승인할 수 있는 사람을 정의합니다. 가드레일은 작업과 해당 작업의 대상 리소스를 모두 포함해야 합니다. Bits가 작업을 실행하려면 {{< ui >}}Ask{{< /ui >}} 가드레일에 따라 지정된 승인자의 승인이 필요합니다. 범위 지침은 해당 권한을 부여하지 않습니다.

### 이는 개별 모니터에 대한 자동 조사와 어떻게 다른가요? {#how-does-this-differ-from-automatic-investigations-on-individual-monitors}

[범위](#scopes)를 사용하면 리소스, 모니터 쿼리 또는 Slack 채널 전반에서 자동화된 작업을 관리할 수 있으며, 범위에 대한 공유 지침이 제공됩니다. 모니터별로 자동화된 작업을 구성하는 대신 팀의 운영 책임에 맞춰 적용 범위를 정의하세요.

### 범위가 크레딧 한도에 도달하면 어떻게 되나요? {#what-happens-when-a-scope-reaches-its-credit-limit}

범위는 이미 진행 중인 작업을 완료하고, 적용 가능한 한도가 늘어나거나 다음 청구 주기가 시작될 때까지 새로운 실행을 일시 중지합니다. 할당량 관리에 대한 지침은 [크레딧 사용량 관리](#manage-credit-usage)를 참조하세요.

### Bits가 중요한 경보를 무시하거나 부적절한 작업을 권장하면 어떻게 하나요? {#what-if-bits-dismisses-an-important-alert-or-recommends-an-inappropriate-action}

팀의 대응 절차에 따라 경보 및 관련 텔레메트리를 검토하고, 누락된 컨텍스트를 반영하도록 범위 지침을 업데이트하세요. 조사의 경우 [검토 워크플로](#review-bits-activity)를 사용하여 피드백을 제공하세요. 제안된 작업이 부적절한 경우 승인하지 말고, 팀의 절차에 따라 문제를 해결하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/bits_ai/bits_detection/
[2]: /ko/bits_ai/bits_investigation/
[3]: /ko/bits_ai/bits_remediation/
[4]: /ko/mcp_server/
[6]: /ko/bits_ai/bits_chat/
[7]: /ko/monitors/configuration/
[9]: /ko/account_management/rbac/permissions/
[12]: /ko/bits_ai/bits_remediation/#validate-that-issues-are-resolved
[16]: /ko/bits_ai/bits_remediation/#enable-automatic-code-fixes
[18]: /ko/bits_ai/bits_remediation/guardrails/
[19]: /ko/integrations/slack/
[20]: /ko/bits_ai/bits_remediation/infrastructure_actions/#kubernetes-actions
[21]: /ko/bits_ai/bits_remediation/infrastructure_actions/#aws-actions
[22]: /ko/account_management/billing/ai_credits/
[23]: https://app.datadoghq.com/bits/settings/usage
[24]: https://app.datadoghq.com/bits/autonomous-ops/scopes
[25]: https://app.datadoghq.com/bits/autonomous-ops/activity
[26]: /ko/bits_ai/bits_chat/usage/#slack
[27]: /ko/bits_ai/bits_remediation/infrastructure_actions/