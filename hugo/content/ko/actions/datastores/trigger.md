---
aliases:
- /ko/actions/datastore/trigger
description: Datastore 레코드가 생성, 업데이트 또는 상태 변경될 때 워크플로를 자동으로 트리거하여 수동 작업을 줄입니다.
disable_toc: false
further_reading:
- link: https://www.datadoghq.com/blog/datadog-datastore/
  tag: 블로그
  text: Datastore로 자동화된 워크플로 및 앱 강화하기
- link: https://www.datadoghq.com/blog/datadog-automation-rules/
  tag: 블로그
  text: Datadog 자동화 규칙을 통한 데이터 변경 대응
title: 자동화 규칙
---
이 페이지에서는 Datastore에 대한 자동화 규칙을 사용하고 감사하는 방법을 설명합니다. 자동화 규칙을 사용하면 레코드가 생성, 업데이트 또는 삭제될 때 자동으로 트리거되는 워크플로를 Datastore에 추가할 수 있습니다.

## 자동화 규칙 사용 {#use-automation-rules}

### 새 자동화 규칙 생성 {#create-a-new-automation-rule}

새 자동화 규칙 생성 방법: 
1. [Datastore 페이지][1]로 이동합니다.
1. Datastore를 선택합니다. 
1. {{< ui >}}Automation Rules{{< /ui >}}를 클릭한 다음 {{< ui >}}\+ New Automation Rule{{< /ui >}}를 클릭합니다. 
1. 새 자동화 규칙 구성: 
    1. 새 항목이 추가되거나, 값이 변경되거나, 항목이 삭제될 때 규칙이 트리거될지 여부를 선택합니다.
    1. 이벤트가 발생할 때 트리거될 워크플로를 선택합니다. 
    1. 규칙 이름을 지정합니다. 
1. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

### 자동화 규칙 편집 {#edit-an-automation-rule}

자동화 규칙 편집 방법: 
1. [Datastore 페이지][1]로 이동합니다.
1. Datastore를 선택합니다. 
1. {{< ui >}}Automation Rules{{< /ui >}}를 클릭한 다음 {{< ui >}}\+ New Automation Rule{{< /ui >}}를 클릭합니다. 
1. {{< ui >}}Edit{{< /ui >}}를 클릭합니다. {{< img src="icons/pencil.png" inline="true" style="width:14px;">}} 아이콘을 클릭합니다.
1. 수정 사항을 적용합니다. 
1. {{< ui >}}Save Changes{{< /ui >}}를 클릭합니다.

### 자동화 규칙 삭제 {#delete-an-automation-rule}

자동화 규칙 삭제 방법: 
1. [Datastore 페이지][1]로 이동합니다.
1. Datastore를 선택합니다. 
1. {{< ui >}}Automation Rules{{< /ui >}}를 클릭한 다음 {{< ui >}}\+ New Automation Rule{{< /ui >}}를 클릭합니다. 
1. {{< ui >}}Delete{{< /ui >}}를 클릭합니다. {{< img src="icons/delete.png" inline="true" style="width:14px;">}} 아이콘을 클릭합니다. 
1. 메시지가 표시되면 삭제를 확인합니다.

## 자동화 규칙 감사 {#audit-automation-rules}

### 감사 로그 정보 {#about-audit-logs}

Datastore에 적용한 변경 사항은 구성된 자동화 규칙과 일치하는지 여부에 따라 평가됩니다. 규칙이 평가될 때마다 해당 이벤트의 로그가 생성됩니다. 문제 해결을 위해 이러한 로그를 볼 수 있습니다. 

아래 스크린샷에서는 새 항목이 추가되거나, 항목이 변경되거나, 항목이 삭제될 때 실행된 자동화 규칙에 대해 감사 로그가 생성되었습니다. 각 실행은 규칙 일치에 대한 로그, 워크플로 실행 시작에 대한 로그, 워크플로 실행 결과에 대한 로그 등 세 개의 로그를 생성합니다.

{{< img src="/actions/datastore/datastore-automation-audit-2.png" alt="Datastore 감사 로그의 예" style="width:100%;" >}}

### 감사 로그 보기 {#view-audit-logs}

자동화 규칙 감사 방법: 
1. [Datastore 페이지][1]로 이동합니다.
1. Datastore를 선택합니다. 
1. {{< ui >}}Automation Rules{{< /ui >}}를 클릭합니다.
1. {{< ui >}}Audit Logs{{< /ui >}}를 클릭합니다.
1. 왼쪽의 드롭다운 메뉴를 클릭하여 자동화 규칙별로 필터링합니다. 
1. 오른쪽의 드롭다운 메뉴를 클릭하여 특정 날짜 범위로 결과를 필터링합니다. 
1. 목록을 정렬하려면 {{< ui >}}DATE{{< /ui >}} 또는 {{< ui >}}RULES{{< /ui >}}를 클릭합니다. 
1. 더 많은 정보를 보려면 로그를 클릭합니다. 항목 키에 대한 로그에는 자동화 규칙을 트리거한 항목이 표시됩니다. 워크플로 실행에 대한 로그는 워크플로 구성에 대한 링크를 표시합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://app.datadoghq.com/actions/datastores