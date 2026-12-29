---
description: 입력을 수집하고, 응답을 분석하며, 자동화를 트리거할 수 있는 양식을 만드세요.
further_reading:
- link: https://www.datadoghq.com/blog/datadog-forms
  tag: 블로그
  text: Datadog Forms를 사용하여 엔지니어링 조직 전반에서 피드백을 작업으로 전환
- link: https://www.datadoghq.com/blog/datadog-forms-sheets-developer-feedback/
  tag: 블로그
  text: Datadog Forms 및 Sheets를 사용하여 개발자 피드백에서 운영 인사이트 도출
title: Forms
---
## 개요 {#overview}

Datadog Forms를 사용하면 Datadog에서 입력을 수집하고, 응답을 분석하며, 자동화를 트리거할 수 있습니다. 양식과 해당 응답을 조직 전체에 공유할 수 있으므로 팀원들과 함께 데이터를 수집하고 분석할 수 있습니다.

다음과 같은 방법으로 양식을 활용할 수 있습니다.
- 사전 정의된 템플릿을 사용해 서비스를 스캐폴딩하세요.
- Internal Developer Portal(IDP)에서 엔지니어링 피드백을 조사하세요.
- 직원 응답을 바탕으로 보안, 플랫폼 또는 IT 팀을 위한 서비스 요청 및 [작업 항목][1]을 직접 생성하세요.

## 양식 생성 {#create-a-form}

[Forms][2] 페이지에서 {{< ui >}}New Form{{< /ui >}}을 클릭하세요. **Build a form with Bits Chat** 페이지가 프롬프트 필드와 함께 열립니다.

1. 생성하려는 양식을 설명하세요. 필드에 표시되는 순환 예시 프롬프트 중 하나를 사용하려면 **탭 키**를 누르세요. 필드 아래에 나열된 제안 프롬프트 중 하나를 사용하려면 해당 프롬프트를 클릭하세요. 그런 다음 프롬프트를 제출하세요.
1. 양식이 [Bits Chat][3]과 함께 양식 편집기에서 바로 열리며, 여기서 계속해서 변경 사항을 설명하여 양식을 구체화할 수 있습니다.
1. {{< ui >}}Publish{{< /ui >}} 또는 {{< ui >}}Publish Changes{{< /ui >}}를 클릭하면 응답자가 양식을 사용할 수 있습니다.

Datadog 어디에서나 Bits Chat에 양식 생성을 요청할 수도 있습니다. 또는 Datadog MCP Server에 연결된 AI 코딩 어시스턴트를 사용하세요. [MCP로 양식 생성 및 관리](#create-and-manage-forms-with-mcp)를 참조하세요.

양식을 다른 방식으로 시작하려면 **Get started in other ways** 아래에서 다음 옵션 중 하나를 선택하세요. 각 옵션을 선택하면 양식 편집기로 바로 이동하며, 여기서 양식 이름을 지정하고 구성 요소를 추가하거나 편집할 수 있습니다.

{{< tabs >}}
{{% tab "Blueprint" %}}
Blueprints는 일반적인 활용 사례를 위한 기본 양식으로, 샘플 질문이 미리 포함되어 있습니다. 일부 Blueprints에는 사전 구성된 자동화가 포함되어 있습니다. Blueprints에서 개발자 경험 설문, IDP 피드백, 작업 관리 서비스 요청, 인시던트 보고, 버그 리포트, On-Call 에스컬레이션, 인시던트 사후 검토 등을 사용할 수 있습니다.

1. {{< ui >}}View Blueprints{{< /ui >}}를 선택하고 사용 가능한 템플릿을 살펴봅니다.
1. 청사진을 선택합니다. 청사진의 필드와 포함된 경우 자동화 기능이 포함된 상태로 양식 편집기가 열립니다.
1. 양식을 추가로 사용자 지정하려면 [양식 구성 요소][4]를 참조하세요.
1. {{< ui >}}Publish{{< /ui >}} 또는 {{< ui >}}Publish Changes{{< /ui >}}를 클릭하면 응답자가 양식을 사용할 수 있습니다.


[4]: /ko/actions/forms/components/
{{% /tab %}}

{{% tab "가져오기" %}}
PDF 또는 JSON 파일에서 기존 양식을 가져올 수 있습니다.

1. {{< ui >}}Import a form{{< /ui >}}을 선택합니다. 가져오기 대화 상자가 열립니다.
1. 소스를 선택하고 안내에 따라 진행합니다. 가져온 필드가 포함된 상태로 양식 편집기가 열립니다.
1. 양식을 추가로 사용자 지정하려면 [양식 구성 요소][4]를 참조하세요.
1. {{< ui >}}Publish{{< /ui >}} 또는 {{< ui >}}Publish Changes{{< /ui >}}를 클릭하면 응답자가 양식을 사용할 수 있습니다.


[4]: /ko/actions/forms/components/
{{% /tab %}}

{{% tab "처음부터 시작" %}}
1. {{< ui >}}Start from scratch{{< /ui >}}를 선택합니다. 양식 편집기에 빈 양식이 열립니다.
1. 구성 요소를 추가하려면 {{< ui >}}Add Component{{< /ui >}}를 클릭하거나 {{< ui >}}Fields{{< /ui >}} 패널에서 더하기 **+** 아이콘을 클릭합니다. 모든 구성 요소 유형 및 옵션 목록은 [양식 구성 요소][4]를 참조하세요.
1. {{< ui >}}Publish{{< /ui >}} 또는 {{< ui >}}Publish Changes{{< /ui >}}를 클릭하면 응답자가 양식을 사용할 수 있습니다.

[4]: /ko/actions/forms/components/
{{% /tab %}}
{{< /tabs >}}

양식을 미리 보거나 공유하려면 다음 단계를 따르세요.
1. {{< ui >}}Preview{{< /ui >}}를 클릭하여 응답자에게 표시되는 양식을 확인합니다.
1. {{< ui >}}Share{{< /ui >}}를 클릭하여 양식 링크를 복사하거나 공유 옵션을 설정합니다.

## 시작 및 종료 페이지 사용자 지정 {#customize-start-and-end-pages}

양식에는 첫 번째 질문 전에 표시되는 시작 페이지와 응답자가 양식을 제출한 후 표시되는 종료 페이지를 포함할 수 있습니다. 두 페이지의 제목과 메시지를 사용자 지정합니다. 기본적으로 양식에는 시작 페이지가 포함되지 않으며, 종료 페이지에는 일반적인 완료 메시지가 표시됩니다.

시작 또는 종료 페이지를 추가하거나 사용자 지정하려면 다음 단계를 따르세요.
1. [Forms][2] 페이지에서 양식을 클릭하여 편집기에서 엽니다.
1. {{< ui >}}Pages{{< /ui >}} 패널에서 {{< ui >}}Start Page{{< /ui >}} 또는 {{< ui >}}End Page{{< /ui >}}를 클릭합니다. 시작 페이지가 없는 경우 더하기 **+** 아이콘을 클릭하여 추가합니다.
1. 제목과 메시지를 편집합니다.
1. {{< ui >}}Publish{{< /ui >}} 또는 {{< ui >}}Publish Changes{{< /ui >}}를 클릭하여 변경 사항을 적용합니다.

## 양식 설정 {#form-settings}

[Forms][2] 페이지에서 양식을 클릭하여 편집기에서 엽니다. 편집기 상단에서 톱니바퀴 <i class="icon-cog-2"></i> 아이콘을 클릭하여 다음 설정에 액세스합니다.

| 설정| 설명 |
|---------|-------------|
| 응답 받기 | 양식을 활성 또는 비활성 상태로 설정합니다. 비활성 상태에서는 새 응답을 제출할 수 없습니다. 특정 날짜에 양식을 자동으로 종료하도록 종료 날짜를 설정할 수도 있습니다. 게시된 양식에서만 사용할 수 있습니다. |
| 익명 응답 | 활성화하면 응답자의 이메일이 저장되지 않습니다. |
| 권한 관리 | 양식을 보고 편집할 수 있는 사용자와 제출된 응답을 볼 수 있는 사용자를 설정합니다. [액세스 관리 ](#manage-access)를 참조하세요. |
| 양식 복제 | 양식의 사본을 생성합니다. |
| 양식 가져오기 | PDF 또는 JSON 파일의 필드를 현재 양식으로 가져옵니다. |
| 양식 내보내기(JSON) | 양식을 JSON 파일로 다운로드합니다. |

응답 관리에 대한 자세한 내용은 [양식 응답][5]을 참조하세요.

## 양식 공유 {#share-a-form}

양식 공유를 설정하려면 다음 단계를 따르세요.
1. [Forms][2] 페이지에서 양식을 클릭합니다.
1. {{< ui >}}Share{{< /ui >}}를 클릭합니다.

다음 공유 옵션을 사용할 수 있습니다.

{{% collapse-content title="Datadog 내에서 공유" level="h3" expanded=false %}}
Datadog 조직 내의 사용자 또는 팀과 양식을 공유합니다.

개별 사용자 또는 팀을 수신자로 추가합니다. {{< ui >}}Notify added teammates{{< /ui >}}를 활성화하여 알림을 보내고, 필요에 따라 사용자 지정 메시지를 추가합니다. 팀에는 설정된 Slack 채널 또는 이메일로 알림이 전송되고, 개별 사용자에게는 이메일로 알림이 전송됩니다.

{{< ui >}}Add to Dashboard{{< /ui >}}에서 드롭다운을 사용하여 기존 대시보드에 양식을 추가하거나 대시보드를 생성합니다.

{{< ui >}}Add to IDP Self-Service Actions{{< /ui >}} 토글을 활성화하여 [Self-Service Actions][6] 카탈로그에 양식을 표시합니다. 플랫폼 및 인프라 팀이 다른 조직 구성원들이 검색하여 사용할 수 있도록 도구를 게시하는 허브입니다.
{{% /collapse-content %}}

{{% collapse-content title="외부 사용자와 공유" level="h3" expanded=false %}}
Datadog 조직 외부의 사용자와 양식을 공유합니다. 각 공유 옵션에 대한 액세스 만료 날짜를 설정하고, 설정 및 만료 날짜가 서로 다른 여러 공유 설정을 추가할 수 있습니다.

다음 옵션을 사용할 수 있습니다.

- **개별 사용자**: 개별 이메일 주소로 수신자를 추가합니다. 예: `alice@example.com` 및 `bob@example.com`.
- **회사 도메인**: 특정 이메일 도메인을 사용하는 모든 사용자와 공유합니다. 예를 들어, `*@yourcompany.com`입니다.
- **링크로 액세스하는 모든 사용자**: 이메일 주소를 확인한 후 양식에 액세스할 수 있는 링크를 생성합니다.
{{% /collapse-content %}}

{{% collapse-content title="Slack에서 공유" level="h3" expanded=false %}}
Slack을 떠나지 않고 팀이 응답할 수 있도록 Slack 채널에 양식을 게시하세요.

Slack에서 양식 공유:
1. Slack 채널에 Datadog 앱을 초대합니다. 설정 단계는 [Slack 통합][7]을 참조하세요.
1. 채널에서 `/dd`을 실행하고 {{< ui >}}Share a Form{{< /ui >}}을 선택합니다.
1. 이름으로 양식을 검색한 다음 선택합니다.
1. {{< ui >}}Send to Channel{{< /ui >}}을 클릭합니다.

Datadog 앱이 포함된 채널에 `https://app.datadoghq.com/forms/<FORM_ID>` 같은 양식 링크를 붙여넣을 수도 있습니다. Datadog은 링크를 양식 카드로 펼쳐 보여줍니다.

Datadog은 양식 제목과 설명이 포함된 카드를 게시합니다. 응답자는 {{< ui >}}Fill Out{{< /ui >}}을 클릭하여 Slack 모달에서 양식을 작성하거나, {{< ui >}}Open in Datadog{{< /ui >}}을 클릭하여 브라우저에서 작성할 수 있습니다.

{{< img src="/actions/forms/slack_form_link.png" alt="양식 제목, 응답 유형, Fill Out 및 Open in Datadog 버튼이 표시된 Slack의 양식 링크" style="width:90%;" >}}

**참고**: 다이렉트 메시지에서는 양식 공유가 지원되지 않습니다.

#### Datadog에서 작성해야 하는 양식 {#forms-that-must-be-completed-in-datadog}

모든 필드를 Slack 모달에 렌더링할 수는 없습니다. Slack에서 사용할 수 없는 항목:

- 순위 지정 구성 요소
- [동적 옵션][8]을 사용하는 드롭다운
- [조건부 필드][9]
- 최소 또는 최대 선택 제한이 있는 체크박스 구성 요소

Slack에서 사용할 수 없는 필드가 모두 선택 사항이라면, Slack에서도 양식을 작성할 수 있습니다. 이 경우 Datadog은 `Some fields aren't available in Slack and won't appear in the fill-out modal.`이라는 경고를 표시하며, 해당 필드는 양식 작성 창에 표시되지 않습니다.

**필수** 필드가 영향을 받거나 양식이 Slack 모달에 비해 너무 큰 경우, Slack에서 양식을 완료할 수 없습니다. Datadog은 {{< ui >}}Share Anyway{{< /ui >}}로 확인을 요청한 다음 {{< ui >}}Open in Datadog{{< /ui >}}만 포함된 카드를 게시합니다.

더 이상 응답을 받지 않는 양식은 공유할 수 없습니다.
{{% /collapse-content %}}

외부 공유를 일시 중지하거나 삭제하려면 {{< ui >}}Share{{< /ui >}}를 클릭한 다음 {{< ui >}}Edit{{< /ui >}}을 클릭하고 {{< ui >}}Pause Sharing{{< /ui >}} 또는 {{< ui >}}Delete Sharing{{< /ui >}}을 선택합니다.

공유 링크의 필드에 미리 값을 입력하여 응답자가 일부 답변이 입력된 상태로 시작하려면 [양식 필드 미리 채우기][10]를 참조하세요.

## 대시보드에 양식 추가 {#add-a-form-to-a-dashboard}

양식 편집기에서 대시보드에 양식을 추가하려면 다음 단계를 따르세요.
1. [Forms][2] 페이지에서 양식을 클릭하여 편집기에서 엽니다.
1. {{< ui >}}Share{{< /ui >}} 드롭다운을 클릭하고 {{< ui >}}Share within Datadog{{< /ui >}}를 선택합니다.
1. {{< ui >}}Add to Dashboard{{< /ui >}}에서 기존 대시보드를 선택하거나 새 대시보드를 생성한 다음 {{< ui >}}Add{{< /ui >}}를 클릭합니다.

다음과 같이 대시보드에서 직접 양식을 추가할 수도 있습니다.
1. [대시보드][11]로 이동합니다.
1. **Add Widgets**를 클릭하여 사이드 패널을 엽니다.
1. **Apps** 탭을 클릭합니다.
1. **Form Widget**을 선택합니다.
1. 양식을 선택한 다음 {{< ui >}}Save{{< /ui >}}를 클릭합니다.

## 자동화 추가 {#add-automation}

양식을 생성한 후, 양식이 제출되면 자동으로 트리거되는 [작업][12] 또는 [워크플로 블루프린트][13]를 추가할 수 있습니다.
1. [Forms][2] 페이지에서 양식을 클릭합니다.
1. 양식 상단에서 {{< ui >}}Automation{{< /ui >}}을 선택합니다.
1. 작업 또는 Blueprint를 선택합니다.
1. 작업 또는 Blueprint가 워크플로 캔버스에서 열리며, 여기서 [편집][14]할 수 있습니다.
1. {{< ui >}}Create{{< /ui >}}를 클릭합니다.

**참고**: 양식으로 트리거된 자동화는 [Workflow Automation][15] 아래에 표시됩니다.

## MCP로 양식 생성 및 관리 {#create-and-manage-forms-with-mcp}

외부 AI 에이전트를 [Datadog MCP Server][16]에 연결하여 양식과 해당 응답을 생성하고, 업데이트하며, 게시하고, 읽을 수 있습니다. [MCP Server에 연결][17]할 때 `forms` 도구 세트(또는 `all`)를 활성화합니다. Datadog 어디에서나 [Bits Chat][18]에 양식 생성을 요청할 수도 있습니다. 사용 가능한 도구 목록은 Datadog MCP Server 도구 참조의 [Forms][19]를 참조하세요.

## 액세스 관리 {#manage-access}

기본적으로 양식 생성자만 양식에 액세스할 수 있습니다. 양식의 권한을 변경하려면 다음 단계를 따르세요.
1. [Forms][2] 페이지에서 양식을 클릭하여 편집기에서 엽니다.
1. 편집기 상단에서 톱니바퀴 <i class="icon-cog-2"></i> 아이콘을 클릭합니다.
1. {{< ui >}}Manage Permissions{{< /ui >}}를 클릭합니다. 모달에 두 개의 섹션이 표시됩니다.
   - **양식 액세스**: 양식을 조회하고 편집할 수 있는 사용자를 지정합니다.
   - **응답 액세스**: 제출된 응답을 조회할 수 있는 사용자를 지정합니다. 이 섹션은 첫 번째 응답이 제출된 후에만 사용할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/incident_response/work_management/
[2]: https://app.datadoghq.com/forms
[3]: /ko/bits_ai/bits_chat/
[4]: /ko/actions/forms/components/
[5]: /ko/actions/forms/responses/
[6]: /ko/internal_developer_portal/self_service_actions/
[7]: /ko/integrations/slack/
[8]: /ko/actions/forms/components/#dynamic-dropdown-options
[9]: /ko/actions/forms/components/#conditional-fields
[10]: /ko/actions/forms/guide/prefill/
[11]: /ko/dashboards/
[12]: https://app.datadoghq.com/actions/action-catalog/
[13]: https://app.datadoghq.com/workflow/blueprints
[14]: /ko/actions/workflows/build/#build-a-workflow-with-the-workflow-builder
[15]: https://app.datadoghq.com/workflow
[16]: /ko/mcp_server/
[17]: /ko/mcp_server/setup/#toolsets
[18]: /ko/bits_ai/bits_chat/
[19]: /ko/mcp_server/tools/#forms