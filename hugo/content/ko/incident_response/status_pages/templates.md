---
description: 재사용 가능한 공지 제목, 메시지 및 영향을 받는 구성 요소를 저장하여 상태 페이지 공지를 더 빠르게 게시하세요.
further_reading:
- link: /incident_response/status_pages/
  tag: 설명서
  text: Datadog 상태 페이지
title: 공지사항 템플릿
---
템플릿을 사용하면 반복되는 유지 관리 활동이나 알려진 유형의 서비스 중단과 같이 반복적으로 게시하는 성능 저하 공지 및 유지 관리 기간에 대해 미리 구성된 문구를 저장할 수 있습니다. 공지를 게시할 때 템플릿을 선택하면 매번 입력할 필요 없이 공지 제목, 상태별 메시지 및 영향을 받는 구성 요소가 미리 채워집니다.

## 템플릿 생성 {#create-a-template}

1. 상태 페이지에서 **Settings**을 클릭하고 **Templates** 탭을 선택합니다.
1. **Degradation Templates** 또는 **Maintenance Templates** 섹션에서 **Add Template**을 클릭합니다.
1. 다음 세부 정보를 입력하세요.

   | 필드 | 설명 |
   | ---- | ---- |
   | **Template name** | 템플릿을 선택할 때 템플릿을 식별하는 데 사용되는 내부 이름입니다. 게시된 상태 페이지에는 표시되지 않습니다. |
   | **Notice Title** | 템플릿을 사용할 때 미리 채워지는 기본 제목입니다. |
   | **Messages** | 각 공지 상태에 대한 메시지입니다. 성능 저하 템플릿은 **Investigating**, **Identified**, **Monitoring** 및 **Resolved**를 지원합니다. 유지 관리 템플릿은 **Scheduled**, **In Progress** 및 **Completed**를 지원합니다. |
   | **Components** | 템플릿을 사용할 때 미리 선택할 구성 요소입니다. 성능 저하 템플릿의 경우 각 구성 요소에 대한 초기 상태를 설정할 수도 있습니다. |

1. **Save**를 클릭합니다.

{{< img src="incident_response/status_pages/create_degradation_template.png" alt="제목, 템플릿 변수를 사용하는 상태별 메시지 및 영향을 받는 구성 요소로 성능 저하 템플릿 생성" style="width:100%;" >}}

## 템플릿 변수 삽입 {#insert-template-variables}

템플릿 메시지에 변수를 삽입하면 템플릿이 공지에 적용될 때 Datadog이 해당 변수를 변환합니다. 변수에 따라 Datadog이 값을 자동으로 채우거나 게시자에게 값을 제공하도록 요청합니다. 메시지 필드 옆의 **Message Variables** 패널에 사용 가능한 변수의 목록이 표시됩니다.

| 변수 | 설명 |
| ---- | ---- |
| `{{date}}` | Prompts the publisher to select a date and time when the template is applied. |
| `{{components_impacted}}` | 공지에서 선택한 구성 요소 목록을 자동으로 채웁니다. |

변수를 삽입하려면 `{{`를 메시지 필드에 입력하고 목록에서 변수를 선택하거나, **Message Variables** 패널에서 변수를 클릭하여 커서 위치에 삽입합니다.

## 공지에 템플릿 적용 {#apply-a-template-to-a-notice}

**Publish Notice** 모달의 **Template** 드롭다운에서 템플릿을 선택하여 제목, 메시지 및 구성 요소로 공지를 미리 채웁니다.

템플릿을 적용하면 공지 필드가 미리 채워지며, 이후에도 편집할 수 있습니다. 편집 내용을 취소하고 원래 템플릿 콘텐츠로 복원하려면 **Reset Values**를 클릭하세요.

{{< img src="incident_response/status_pages/apply_template_to_notice.png" alt="템플릿이 적용되어 공지 제목, 메시지 및 영향을 받는 구성 요소가 미리 채워진 Publish Notice 모달" style="width:60%;" >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}