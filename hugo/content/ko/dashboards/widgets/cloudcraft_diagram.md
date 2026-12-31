---
description: 대시보드에 실시간 Cloudcraft 아키텍처 다이어그램을 표시하세요.
further_reading:
- link: /datadog_cloudcraft/
  tag: 설명서
  text: Datadog의 Cloudcraft
- link: /datadog_cloudcraft/overlays/
  tag: 설명서
  text: Cloudcraft 오버레이
- link: /dashboards/graphing_json/
  tag: 설명서
  text: JSON을 사용하여 대시보드 구축하기
title: Cloudcraft 다이어그램 위젯
widget_type: cloud_graph
---
{{< img src="/dashboards/widgets/cloudcraft/cloudcraft_widget_2.png" alt="Observability 오버레이의 Agent 버전 보기가 포함된 클라우드 아키텍처 다이어그램을 표시하는 Cloudcraft 다이어그램 위젯 예시" style="width:100%;" >}}

Cloudcraft 다이어그램 위젯은 AWS, Azure 또는 GCP 인프라의 실시간 아키텍처 다이어그램을 대시보드에 직접 표시합니다. 다른 위젯과 함께 사용하여 인프라 컨텍스트를 메트릭, 로그 또는 경고와 연관시킵니다.

## 설정 {#setup}

### 구성 {#configuration}

1. 클라우드 공급자를 선택합니다. {{< ui >}}AWS{{< /ui >}}, {{< ui >}}Azure{{< /ui >}} 또는 {{< ui >}}GCP{{< /ui >}}.
1. 다이어그램에 표시할 정보를 결정하려면 [오버레이][1]를 선택합니다.
   - **Infrastructure**: 서비스와 리소스를 개괄적으로 보여 줍니다.
   - **Observability**: Datadog Agent가 설치된 호스트를 나타냅니다.
   - **Security**: IAM, 방화벽 및 보안 그룹에 대한 가시성을 제공합니다.
   - **Cost**: 리소스 지출을 추적하고 최적화합니다(AWS 및 Azure만 해당).
   - **APM**: 클라우드 리소스 간의 분산 추적을 시각화합니다(AWS만 해당, 미리 보기).
1. 다이어그램으로 표시할 계정(AWS), 구독(Azure) 또는 프로젝트(GCP)를 선택합니다.
1. 선택적으로 리소스 유형, 리전 또는 태그별로 다이어그램을 필터링합니다. 사용 가능한 필터는 공급자에 따라 다릅니다.
1. 선택적으로 **Group by**를 구성하여 리소스를 섹션으로 구성합니다. 공급자 네이티브 그룹화 또는 리소스 태그별로 그룹화할 수 있습니다.
1. 위젯의 제목을 입력합니다.
1. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

### 다이어그램 컨트롤 {#diagram-controls}

저장 후 다음 컨트롤을 위젯에서 직접 사용할 수 있습니다.

| 컨트롤 | 설명 |
|---------|-------------|
| Zoom in / Zoom out | 다이어그램의 확대/축소 수준을 조정합니다. |
| 2D / 3D 전환 | 평면(2D) 및 등각 투영(3D) 보기 간에 전환합니다. |
| Reset view | 다이어그램을 기본 확대/축소 및 위치로 되돌립니다. |
| Find in diagram | 이름 또는 ID로 리소스를 검색하여 강조 표시하고 확대합니다. |

**참고**: Cloudcraft 다이어그램 위젯은 [**Infrastructure** > **Resources** > **Cloudcraft**][2]의 전체 페이지 Cloudcraft 보기와 독립적입니다. 한쪽에서의 변경 사항이나 선택 사항은 다른 쪽에 영향을 주지 않습니다. 위젯에 동일한 보기를 표시하려면 동일한 공급자, 계정 및 필터 설정으로 위젯을 구성합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/datadog_cloudcraft/overlays/
[2]: https://app.datadoghq.com/cloud-maps