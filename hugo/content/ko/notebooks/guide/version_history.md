---
description: 노트북 및 개별 위젯의 이전 버전을 확인, 복원 및 복제할 수 있으며, 30-90일 동안 보관됩니다.
disable_toc: false
further_reading:
- link: /notebooks/
  tag: 설명서
  text: Notebooks 개요
- link: /account_management/audit_trail/
  tag: 설명서
  text: Audit Trail 개요
- link: https://www.datadoghq.com/blog/dashboards-notebooks-version-history/
  tag: 블로그
  text: 버전 기록을 통해 Datadog 대시보드 및 노트북의 변경 사항을 추적합니다.
title: 노트북 버전 기록
---
## 개요 {#overview}
버전 기록은 노트북의 변경 사항을 자동으로 추적하고 이전 버전을 저장하므로, 무엇이 변경되었는지, 누가 변경했는지 확인할 수 있습니다. 이전 노트북 버전을 미리 보거나 복원 또는 복제하거나, [위젯 버전 기록](#widget-version-history)을 사용하여 개별 위젯으로 작업할 수 있습니다.

## 전제 조건 {#prerequisites}
노트북은 기본적으로 30일 동안 버전 기록을 보관합니다. 이전 버전을 보려면 보관 기간 내에 노트북 편집 기록이 있어야 합니다.

[Audit Trail][1]을 사용하면 버전 기록이 90일까지 연장되며, Audit Trail을 사용하기 전에 수행된 편집 내용도 포함됩니다.

## 버전 보기 {#view-versions}
노트북에서 노트북 오른쪽에 있는 {{< ui >}}Version History{{< /ui >}} 버튼(<i class="icon-clock-historical-wui"></i>)을 클릭합니다. 또는 오른쪽 상단에 있는 점 3개 메뉴를 열고 {{< ui >}}Version History{{< /ui >}}을 선택합니다.

{{< img src="/notebooks/guide/version_history/open_version_history.png" alt="Version History가 선택된 노트북 메뉴" style="width:100%;" >}}

버전 기록 사이드 패널에서 각 버전에 대해 다음을 확인할 수 있습니다.
- 변경을 수행한 Datadog 사용자
- 변경 날짜 및 시간
- 변경 요약 및 이전 버전과 비교한 상세 변경 내용

## 버전 미리 보기 {#preview-a-version}
버전 기록 사이드 패널에서 버전을 선택하여 해당 시점의 노트북을 미리 봅니다. 미리보기는 변경된 위젯과 셀을 강조 표시합니다.

**참고**: 버전을 미리 보더라도 변경 사항이 저장되거나 다른 사용자에게 영향을 주지는 않습니다. 변경 사항은 버전을 복원한 후에만 적용됩니다.

## 버전 복원 {#restore-a-version}
이전 버전을 복원하려면 노트북에 대한 편집 액세스 권한이 필요합니다.

1. 버전 기록을 열고 복원할 버전을 선택합니다.
1. 해당 버전의 점 3개 말줄임표 메뉴를 열고 {{< ui >}}Restore this version{{< /ui >}}을 선택합니다.
1. 대화 상자에서 복원을 확인합니다.

버전을 선택하고 노트북 상단에서 {{< ui >}}Restore this version{{< /ui >}}을 클릭할 수도 있습니다.

{{< img src="/notebooks/guide/version_history/notebook_version_history.png" alt="선택된 버전과 Restore this version 및 Clone notebook 작업이 표시된 노트북 버전 기록" style="width:100%;" >}}

노트북을 복원하면 모든 사용자에 대해 해당 내용이 바뀝니다. 하나의 위젯을 복원하려면 [위젯 버전 기록](#widget-version-history)을 사용하세요.

복원하면 버전 기록에 항목이 추가되며 보존 기간 내의 이전 버전은 유지됩니다.

## 버전 복제 {#clone-a-version}
이전 버전에서 별도의 노트북을 만들려면 해당 버전의 점 3개 말줄임표 메뉴를 열고 {{< ui >}}Clone notebook{{< /ui >}}을 선택합니다. 복제해도 원본 노트북은 변경되지 않습니다.

## 위젯 버전 기록 {#widget-version-history}

전체 노트북 기록을 탐색하지 않고 개별 위젯의 변경 사항을 확인합니다.

1. 위젯 위로 마우스를 가져가 점 3개 말줄임표 메뉴를 엽니다.
1. {{< ui >}}Widget history{{< /ui >}}를 선택하세요.
1. 누가 언제 변경했는지 등 저장된 버전을 검토합니다. {{< ui >}}Load older history{{< /ui >}}을 클릭하여 사용 가능한 추가 버전을 확인합니다. {{< ui >}}Full notebook version history{{< /ui >}}을 클릭하여 노트북 기록을 엽니다.

{{< img src="/notebooks/guide/version_history/widget_history_menu.png" alt="Widget history가 선택된 위젯 메뉴" style="width:100%;" >}}

저장된 위젯 버전으로 작업하려면 해당 버전의 점 3개 말줄임표 메뉴를 엽니다.

- {{< ui >}}Restore version{{< /ui >}}을 선택하면 위젯이 선택한 버전으로 바뀝니다. 다른 노트북 콘텐츠는 변경되지 않습니다.
- {{< ui >}}Clone widget{{< /ui >}} 선택한 버전의 복사본을 위젯 아래에 삽입합니다.

{{< img src="/notebooks/guide/version_history/widget_version_history.png" alt="Restore version 및 Clone widget 작업이 표시된 위젯 버전 기록" style="width:100%;" >}}

위젯을 복원하거나 복제하려면 편집 권한이 필요합니다. 노트북 버전을 미리 보는 동안에는 위젯을 복원하거나 복제할 수 없습니다. 서식 있는 텍스트에는 위젯 기록을 사용할 수 없습니다.

위젯 버전 기록에는 2026-10-14 당일 또는 그 이후의 변경 사항만 포함됩니다. 이는 노트북의 [보존 기간](#version-history-retention)을 따릅니다.

## 버전 기록 보존 {#version-history-retention}

|                          | 보존 기간    |
| -----------------------  | ------- |
| Audit Trail **사용 안 함** | 30일 |
| Audit Trail **사용함**  | 90일 |


[1]: /ko/account_management/audit_trail/

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}