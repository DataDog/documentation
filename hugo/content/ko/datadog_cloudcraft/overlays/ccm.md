---
description: Cloudcraft의 Cloud Cost Management 오버레이를 사용하여 아키텍처 다이어그램에서 직접 리소스 수준의
  비용을 확인하고 비용 절감 기회를 찾아보세요.
further_reading:
- link: /datadog_cloudcraft/overlays/infrastructure/
  tag: 설명서
  text: 인프라 오버레이
- link: /datadog_cloudcraft/overlays/observability/
  tag: 설명서
  text: Agent 오버레이
- link: /datadog_cloudcraft/overlays/security/
  tag: 설명서
  text: 보안 오버레이
- link: /cloud_cost_management/
  tag: 설명서
  text: Cloud Cost Management
title: Cloud Cost Management
---
## 개요 {#overview}

<div class="alert alert-info">Cloud Cost Management 오버레이는 vSphere 계정에서 사용할 수 없습니다.</div>

Cloud Cost 오버레이를 사용하면 클라우드 아키텍처 다이어그램 내에서 리소스 수준의 비용을 시각화하고 비용 절감 기회를 식별할 수 있습니다. 이 오버레이는 [{{< ui >}}Cost{{< /ui >}}](#cost-view) 및 [{{< ui >}}Recommendations{{< /ui >}}](#recommendations-view)의 두 가지 보기를 제공합니다.

**참고**: GCP 및 OCI 계정의 경우 권장 사항 보기만 사용할 수 있습니다.

## 비용 보기 {#cost-view}

비용 보기는 지난 30일간의 리소스 수준 클라우드 비용을 보여주므로 아키텍처 전반의 지출 패턴을 이해할 수 있습니다.

### 비용으로 필터링 {#filter-by-cost}

화면 하단의 슬라이더 필터를 사용하여 비용 범위를 설정합니다. 다이어그램이 동적으로 업데이트되어 선택한 범위 내의 리소스를 강조 표시합니다.

지역별로 필터링하여 인프라의 특정 부분에 집중할 수도 있습니다.

### 리소스 세부 정보 {#resource-details}

리소스를 클릭하여 미니 패널을 연 다음 {{< ui >}}View Full Details{{< /ui >}}를 클릭하여 다음 항목이 표시되는 측면 패널을 엽니다.

- 지난 30일간의 비용 내역
- 리소스와 관련된 태그 정보
- {{< ui >}}Top Cost Changes{{< /ui >}} 섹션(해당되는 경우): 중요한 비용 변동 강조 표시

**참고**: 기간은 기본적으로 지난 30일로 설정되며 구성할 수 없습니다.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_ccm_cost_view_3.png" alt="리소스 수준의 비용을 보여주는 비용 보기가 포함된 Cloudcraft의 Cloud Cost Management 오버레이" style="width:100%;" >}} 

## 권장 사항 보기 {#recommendations-view}

권장 사항 보기에서는 사용하지 않는 RDS 인스턴스 종료, 스토리지 클래스 마이그레이션 등 예상 월별 절감액과 함께 리소스에 대한 절감 기회를 직접 보여줍니다.

화면 하단의 필터를 사용하여 다음 기준으로 권장 사항을 좁힐 수 있습니다.

- 잠재적 월별 절감액 범위
- 권장 유형: {{< ui >}}Terminate{{< /ui >}}, {{< ui >}}Migrate{{< /ui >}}, {{< ui >}}Downsize{{< /ui >}} 또는 {{< ui >}}Purchase{{< /ui >}}

### 리소스 세부 정보 {#resource-details-1}

리소스를 클릭하면 미니 패널이 열립니다. {{< ui >}}View Full Details{{< /ui >}}을 클릭하면 다음 정보가 포함된 상세 사이드 패널이 열립니다:

- 현재 및 예상 월별 비용
- 권장 변경 사항에 대한 설명
- Jira 이슈 또는 지원 케이스를 생성하기 위한 빠른 작업
- 권장 사항을 설명하는 지표 및 사용 패턴

이를 통해 보기를 전환하지 않고도 더 빠르고 상황에 맞는 비용 최적화가 가능합니다.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_ccm_overlay_7.png" alt="절감 기회가 강조 표시된 권장 사항 보기가 포함된 Cloudcraft의 Cloud Cost Management 오버레이" style="width:100%;" >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}