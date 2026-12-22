---
description: 파이프라인의 버전을 확인하고 버전 간 변경 사항을 비교합니다.
disable_toc: false
further_reading:
- link: observability_pipelines/configuration/update_existing_pipelines/
  tag: 설명서
  text: 기존 파이프라인 업데이트
- link: observability_pipelines/configuration/export_and_import_pipeline_configurations/
  tag: 설명서
  text: 파이프라인 구성을 JSON 또는 Terraform으로 내보내거나 가져오기
- link: observability_pipelines/configuration/set_up_pipelines/
  tag: 설명서
  text: 파이프라인 설정
title: 파이프라인 버전 기록
---
## 개요 {#overview}

파이프라인에 변경 사항을 배포할 때마다 Observability Pipelines는 해당 파이프라인의 새 버전을 저장합니다. **Version History** 탭을 사용하여 누가 언제 파이프라인을 변경했는지 확인하고 버전 간 변경 내용을 검토합니다.

## 파이프라인의 버전 기록 확인 {#view-the-version-history-of-a-pipeline}

1. [Observability Pipelines][1]로 이동합니다.
1. 파이프라인을 선택합니다.
1. **Version History** 탭을 클릭합니다.

페이지 왼쪽에는 파이프라인의 버전이 나열되며, 최신 버전이 맨 위에 표시됩니다. Observability Pipelines는 각 파이프라인에 대해 최대 50개의 버전을 보관합니다. 각 버전은 버전 번호, 생성 날짜, 그리고 이를 생성한 사용자 또는 서비스 계정을 보여줍니다.

버전을 선택하여 해당 파이프라인 그래프를 확인합니다. 그래프 헤더에는 버전 번호, 생성한 사용자 또는 서비스 계정, 그리고 생성된 날짜와 시간이 표시됩니다.

{{< img src="observability_pipelines/version_history/version_history_tab.png" alt="세 가지 버전의 목록과 추가 및 제거된 구성 요소가 강조 표시된 버전 2의 파이프라인 그래프를 보여주는 Version History 탭" style="width:100%;" >}}

## 버전의 변경 사항 검토{#review-changes-in-a-version}

버전의 파이프라인 그래프는 이전 버전 이후의 변경 사항을 보여줍니다. 예를 들어, 버전 2는 버전 1 이후의 변경 사항을 보여줍니다. 그래프의 구성 요소는 변경 사항에 따라 다음과 같이 표시됩니다:

| 레이블 | 설명 |
|-------|-------------|
| **Added** | 이 버전에서 새로 추가된 구성 요소입니다. |
| **Removed** | 이전 버전에는 있었으나 이 버전에는 없는 구성 요소입니다. |
| **Modified** | 구성 요소가 두 버전 모두에 존재하지만 구성이 변경되었습니다. |
| **Moved**    | 구성 요소가 두 버전 모두에 존재하지만 구성 내 위치가 다릅니다. |

### 변경 사항 요약 보기 {#see-a-summary-of-changes}

그래프 상단의 **Since Version N** 요약에는 추가 및 제거된 구성 요소의 수가 표시됩니다. 전체 변경 사항 목록 확인:

1. 요약(예: **5 added 4 removed**)을 클릭합니다.
1. **Show** 드롭다운 메뉴를 사용하여 변경 유형별로 목록을 필터링합니다.
1. 항목을 클릭하여 관련 구성 요소를 확인합니다.

목록의 각 변경 사항은 구성 요소 이름, 구성 요소 유형(소스, 프로세서 그룹, 프로세서 또는 대상) 및 추가, 제거 또는 수정 여부를 보여줍니다.

{{< img src="observability_pipelines/version_history/changes_dropdown.png" alt="추가 및 제거된 소스, 프로세서 그룹, 대상을 나열하는 변경 사항 요약 드롭다운" style="width:60%;" >}}

### 구성 요소의 구성 비교 {#compare-the-configuration-of-a-component}

단일 구성 요소의 버전 간 구성 비교:

1. 구성 요소의 **</>** 아이콘을 클릭합니다.
1. **Diff**를 클릭하여 이전 버전의 구성과 선택한 버전의 구성을 나란히 확인합니다. 비교 화면에서는 제거된 줄은 빨간색으로, 추가된 줄은 녹색으로 강조 표시됩니다. **JSON**을 클릭하면 비교 없이 구성 요소의 구성을 볼 수 있습니다.

추가된 구성 요소의 경우, diff는 전체 구성을 새 줄로 표시합니다.

{{< img src="observability_pipelines/version_history/source_diff.png" alt="전체 구성이 추가된 줄로 표시된 HTTP/S Server 소스의 diff" style="width:80%;" >}}

제거된 구성 요소의 경우, diff는 전체 구성을 제거된 줄로 표시합니다.

{{< img src="observability_pipelines/version_history/removed_component_diff.png" alt="전체 구성이 제거된 줄로 표시된 Spike Protection 프로세서 그룹의 diff" style="width:80%;" >}}

수정된 구성 요소의 경우, diff는 변경된 줄을 강조 표시합니다.

{{< img src="observability_pipelines/version_history/modified_component_diff.png" alt="변경된 표시 이름이 강조 표시된 Spike Protection 프로세서의 diff" style="width:80%;" >}}

### 전체 파이프라인 구성 비교 {#compare-the-full-pipeline-configuration}

버전의 전체 구성을 이전 버전과 비교하려면 **View Diff**를 클릭합니다. 파이프라인의 JSON 구성에 대한 나란히 보기 화면이 열리며, 왼쪽에는 이전 버전이, 오른쪽에는 선택한 버전이 표시됩니다. 변경된 줄이 강조 표시됩니다.

{{< img src="observability_pipelines/version_history/view_diff.png" alt="버전 1과 비교한 버전 2의 JSON 구성을 보여주는 View Diff 창" style="width:100%;" >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/observability-pipelines