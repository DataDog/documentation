---
description: 진행 중인 운영 작업을 Bits에 할당하여 단일 운영 루프에서 문제를 감지, 조사 및 수정하도록 하세요.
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
title: Bits Autonomous Operations
---
## 개요 {#overview}

Autonomous Operations를 통해 Bits는 프로덕션 경보의 초기 대응자로 팀에 합류하여 경보를 분류하고 주의가 필요한 문제를 조사하며 다음 단계를 제안합니다. 수정 액션이 승인되면 Bits가 이를 실행하고 문제가 해결되었는지 확인하여 경보 발생부터 해결까지 걸리는 시간을 단축하고 시스템을 정상 상태로 유지합니다.

Autonomous Ops는 [Bits Detection][1], [Bits Investigation][2] 및 [Bits Remediation][3]을 연결합니다. 엔드포인트의 오류율 증가나 지연 시간과 같은 애플리케이션 문제와 호스트, 컨테이너 및 서버리스 함수 전반의 인프라 문제를 처리할 수 있습니다.

Datadog, Slack 또는 [Datadog MCP Server][4]를 통해 Autonomous Ops와 함께 작업할 수 있습니다. 

## Autonomous Ops 워크플로 {#autonomous-ops-workflow}

다음 다이어그램에서는 분류 및 조사부터 제안된 수정 사항에 대한 사람의 검토까지, Bits Autonomous Ops가 프로덕션 경보를 처리하는 방법을 보여줍니다.

{{< img src="bits_ai/autonomous_ops_workflow.svg" alt="Bits는 프로덕션 경보를 분류하고 주의가 필요한 문제를 조사하며 다음 단계를 권장합니다. 사람은 Bits가 가드레일 내에서 실행할 액션을 승인하거나, 연기하거나, 거부할 수 있습니다." style="width:100%;" >}}

분류 스테이지에서 Bits는 각 프로덕션 경보를 평가하고 다음 결과 중 하나를 할당합니다. 이 결과에 따라 Bits의 다음 액션이 결정됩니다.

- **결합**: 경보를 기존 실행에 연결합니다.
- **무시**: 액션이 필요하지 않습니다.
- **조사**: 가능한 원인과 뒷받침하는 증거를 찾고 다음 단계를 권장합니다.
- **결론 도출 불가**: 사람의 개입을 요청합니다.
- **감시**: 조건이 변경됨에 따라 다시 평가합니다.

조사 스테이지에서 Bits는 [Bits Investigation][2]을 사용하여 가능한 원인에 대한 가설을 세우고 메트릭, 트레이스, 로그, 최근 변경 사항과 같은 텔레메트리를 기준으로 가설을 테스트합니다. 그런 다음 Bits는 근본 원인, 영향 및 뒷받침하는 증거와 함께 결론을 보고합니다. 마지막으로 Bits는 코드 수정이나 인프라 액션과 같은 다음 단계를 권장합니다.

수정 스테이지에서 Bits는 사용자의 수정 모드 및 가드레일에 따라 제안된 수정을 처리합니다. 이 다이어그램에서는 사람의 검토를 거치는 수정 과정을 보여줍니다. 여기에서 Bits는 사용자가 액션을 승인한 후에만 구성된 가드레일 내에서 지원되는 액션을 실행합니다. Bits가 지원하는 다양한 수정 모드에 대한 자세한 내용은 [수정 모드](/bits_ai/bits_remediation/#remediation-modes)를 참조하세요.

## 전제 조건 {#prerequisites}

- 시스템이 비정상 상태일 수 있을 때 경보를 보내는 [모니터를 생성][7]합니다.
- (선택 사항) [자동 코드 수정 활성화][16]를 통해 Bits가 코드 수정을 위한 풀 요청을 생성하도록 합니다.
- (선택 사항) 승인 후 Bits가 인프라 액션을 수행하도록 허용하려면 다음과 같이 합니다.
  1. Bits가 수행할 액션 유형을 설정합니다.
     - Kubernetes의 경우 [Kubernetes 액션][20]을 참조하세요.
     - Amazon EC2, Amazon ECS 및 AWS Lambda의 경우 [AWS 액션][21]을 참조하세요.
  1. [하나 이상의 가드레일 생성][18]을 통해 Bits가 액션을 수행하도록 승인합니다.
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

다음 단계는 Datadog에서 범위를 생성하는 방법을 설명합니다. [Bits Chat][6], Slack 또는 [Datadog MCP Server][4]에서 Bits에 범위를 생성하도록 요청할 수도 있습니다.

범위를 생성하려면 다음 단계를 따르세요.

1. [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}}][24]로 이동하여 {{< ui >}}Create scope{{< /ui >}}를 클릭합니다.
1. 범위 유형을 선택하고 필드를 작성합니다.

   | 범위 유형 | 구성 방법 |
   |---|---|
   | {{< ui >}}Watch&nbsp;parts&nbsp;of&nbsp;my&nbsp;system{{< /ui >}} | <ol><li>Bits가 감시할 리소스에 대한 태그를 입력합니다.</li><li>Bits가 건너뛸 리소스 유형은 선택 해제합니다.<div class="alert alert-info">호스트 및 Serverless 리소스 유형은 미리 보기 상태입니다.</div></li><li>(선택 사항) 자동 조사를 끄려면 {{< ui >}}Investigate{{< /ui >}}를 선택 해제합니다.</li><li>(선택 사항) (미리 보기) Bits가 서비스에 대한 모니터를 생성하고 관리하도록 하려면 {{< ui >}}Enable Bits Managed Monitors for services{{< /ui >}}를 켭니다.</li></ol> |
   | {{< ui >}}Watch&nbsp;monitor&nbsp;alerts{{< /ui >}} | Bits가 감시할 모니터에 대한 태그나 쿼리를 입력합니다. |
   | {{< ui >}}Watch&nbsp;a&nbsp;Slack&nbsp;channel{{< /ui >}} | Bits가 참여할 Slack 채널을 선택합니다. 필요시 태그를 사용하여 모니터를 제외할 수 있습니다. |

1. 팀에 가장 중요한 경보가 무엇인지 자연어로 설명합니다. Bits가 따를 특정 런북 단계를 추가할 수도 있습니다.
1. 이 범위에서 Bits가 실행을 시작할 때 하나 이상의 Slack 채널에 게시하도록 Bits를 구성합니다.
1. {{< ui >}}Create Scope{{< /ui >}}를 클릭합니다.

   범위를 생성하면 Bits가 범위 내의 모니터나 Slack 채널에서 문제를 감시합니다. Bits는 문제를 분류 및 조사한 후 수정 계획을 생성합니다. Bits는 사용자가 설정한 [가드레일][18] 내에서 수정 계획을 적용할 수 있습니다.

범위에 AI 크레딧 사용량 할당량을 추가하는 방법에 대한 자세한 내용은 [크레딧 사용량 관리](#manage-credit-usage) 섹션을 참조하세요.

### 범위 조회 및 관리 {#view-and-manage-scopes}

범위를 조회하려면 [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Scopes{{< /ui >}}][24]로 이동하세요. 각 범위에 대해 목록에는 상태, 포함 범위, 가장 최근의 실행, Bits가 해당 범위에 대해 수행한 실행 횟수가 표시됩니다. 목록에서 범위를 검색, 필터링 및 고정할 수 있으며, 범위를 열어 최근 실행을 검토할 수 있습니다.

각 범위에 대한 페이지에는 해당 범위의 최근 실행이 나열되며, 각 실행에 대한 분류 결과 또는 수정 단계가 표시됩니다. 또한 범위의 구성도 표시됩니다. 범위 설정을 변경하려면 {{< ui >}}Edit scope{{< /ui >}}를 클릭하세요.

<div class="alert alert-info">범위를 생성한 후에는 해당 유형을 변경할 수 없습니다. 예를 들어, 모니터 경보를 감시하는 범위를 생성한 경우 해당 범위를 편집하여 대신 시스템의 일부를 감시하도록 변경할 수 없습니다. 다른 서비스, 모니터 또는 Slack 채널을 포함하려면 추가 범위를 생성하세요.</div>

## 크레딧 사용량 관리 {#manage-credit-usage}

Autonomous Ops 실행 시 [AI 크레딧][22]이 사용됩니다.

범위에서 사용할 수 있는 AI 크레딧 수를 제어하려면 [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Credit Usage{{< /ui >}}][23]에서 할당량을 설정하세요.

다음을 설정할 수 있습니다.

- 각 범위에 적용되는 기본 할당량
- 개별 범위에 대한 할당량
- 모든 Autonomous Ops 실행에 대한 총 할당량

<a id="review-bits-activity"></a>

## 실행 검토 {#review-runs}

Autonomous Ops {{< ui >}}Runs{{< /ui >}} 보기에는 범위 전반의 실행이 표시됩니다.

실행을 검토하려면 다음 단계를 따르세요.

1. [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Runs{{< /ui >}}][25]로 이동합니다. {{< ui >}}Scopes{{< /ui >}} 보기에서 범위를 열어 해당 실행을 검토할 수도 있습니다.
1. 검토하려는 실행을 찾습니다. 목록을 좁히려면 검색 쿼리를 편집하거나 {{< ui >}}Filters{{< /ui >}}를 클릭하거나 시간 범위를 변경합니다.
1. 실행을 클릭하여 세부 정보를 엽니다. 분류 결정, Bits가 테스트한 가설, 근본 원인과 영향을 포함하는 결론을 검토합니다.
1. {{< ui >}}Remediation{{< /ui >}} 아래에서 Bits가 제안한 다음 단계를 검토합니다. 각 단계에 대해 액션을 승인하거나 제공된 단계에 따라 직접 문제를 해결합니다.
1. 수정 사항이 적용되면 다음 단계인 {{< ui >}}Verify resolution{{< /ui >}}을 클릭합니다. Bits가 문제 해결 여부를 확인합니다. 자세한 내용은 [문제가 해결되었는지 검증][12]을 참조하세요.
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

### 수정 액션 없이 조사를 진행할 수 있나요? {#can-investigations-run-without-remediation-actions}

예. 원클릭 인프라 액션을 활성화하지 않고도 조사 및 권장 사항을 사용할 수 있습니다. 팀이 준비되면 해당 액션을 구성하세요. 요구 사항은 [인프라 액션][27]을 참조하세요.

### Bits가 실행할 수 있는 액션을 제어하는 것은 무엇인가요? {#what-controls-which-actions-bits-can-run}

[가드레일][18]은 Bits가 실행할 수 있는 인프라 액션, 해당 액션이 적용되는 리소스, 이를 승인할 수 있는 사람을 정의합니다. 가드레일은 액션과 해당 액션의 대상 리소스를 모두 포함해야 합니다. Bits가 액션을 실행하려면 {{< ui >}}Ask{{< /ui >}} 가드레일에 따라 지정된 승인자의 승인이 필요합니다. 범위 지침은 해당 권한을 부여하지 않습니다.

### 이는 개별 모니터에 대한 자동 조사와 어떻게 다른가요? {#how-does-this-differ-from-automatic-investigations-on-individual-monitors}

[범위](#scopes)를 사용하면 리소스, 모니터 쿼리 또는 Slack 채널 전반에서 자동화된 작업을 관리할 수 있으며, 범위에 대한 공유 지침이 제공됩니다. 팀의 운영 책임을 포괄하도록 적용 범위를 정의합니다. Autonomous Ops 외부에서 자동 조사에 개별적으로 등록된 모니터를 관리하려면 Bits AI Settings에서 [Legacy Monitor Investigations][28]를 사용하세요.

### 범위가 크레딧 한도에 도달하면 어떻게 되나요? {#what-happens-when-a-scope-reaches-its-credit-limit}

범위는 이미 진행 중인 작업을 완료하고, 적용 가능한 한도가 늘어나거나 다음 청구 주기가 시작될 때까지 새로운 실행을 일시 중지합니다. 할당량 관리에 대한 지침은 [크레딧 사용량 관리](#manage-credit-usage)를 참조하세요.

### Bits가 중요한 경보를 무시하거나 부적절한 액션을 권장하면 어떻게 하나요? {#what-if-bits-dismisses-an-important-alert-or-recommends-an-inappropriate-action}

팀의 대응 절차에 따라 경보 및 관련 텔레메트리를 검토하고, 누락된 컨텍스트를 반영하도록 범위 지침을 업데이트하세요. 조사의 경우 [검토 워크플로](#review-runs)를 사용하여 피드백을 제공하세요. 제안된 액션이 부적절한 경우 승인하지 말고 팀의 절차에 따라 문제를 해결하세요.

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
[28]: https://app.datadoghq.com/bits/settings/legacy-monitor-investigations