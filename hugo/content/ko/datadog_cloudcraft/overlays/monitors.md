---
description: Cloudcraft의 모니터 오버레이를 사용하여 리소스 및 서비스의 모니터 상태를 확인하고, Bits Investigation으로
  경고 상태인 모니터를 조사하세요.
further_reading:
- link: /bits_ai/bits_investigation/
  tag: 설명서
  text: Bits Investigation
site_support_id: cloudcraft_monitors_overlay
title: 모니터
---
{{< callout btn_hidden="true" header="" >}}
모니터 오버레이는 미리 보기 상태입니다.
{{< /callout >}}

## 개요 {#overview}

모니터 오버레이는 클라우드 리소스 및 서비스와 관련된 모니터와 현재 상태(`Alert`, `Warn` 또는 `OK`)를 보여줍니다. 이 오버레이를 사용하여 인프라 다이어그램에서 직접 프로덕션 문제를 식별하고 조사하세요.

## 모니터 상태 보기 {#view-monitor-status}

모니터가 연결된 각 리소스나 서비스에는 다음을 보여주는 아이콘이 표시됩니다:

- 가장 높은 상태의 모니터 수(`Alert`가 `Warn`보다 우선하며, 은 `OK`보다 우선함)
- 가장 높은 우선순위 모니터의 제목

가장 높은 상태의 모니터가 하나만 있는 경우, 다이어그램에는 개수 대신 모니터 아이콘이 표시됩니다.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_monitors_overlay_diagram_2.png" alt="리소스에 모니터 아이콘과 모니터 수가 표시된 Cloudcraft 다이어그램의 모니터 오버레이" style="width:100%;" >}}

## 모니터 필터링 {#filter-monitors}

다이어그램 하단의 범례를 사용하여 경고 상태 및 모니터 우선순위별로 모니터를 필터링하세요.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_monitors_overlay_legend_2.png" alt="경고 상태 및 모니터 우선순위에 대한 필터 옵션이 포함된 Cloudcraft의 모니터 오버레이 범례" style="width:50%;" >}}

## 모니터 조사 {#investigate-monitors}

### 미니 패널 {#mini-panel}

모니터가 있는 리소스나 서비스를 클릭하여 미니 패널을 여세요. 리소스의 경우, 미니 패널에는 해당 리소스의 모니터와 계정, 리전 및 태그가 나열됩니다. 서비스의 경우, 서비스의 상태와 서비스 정보가 표시됩니다. {{< ui >}}Investigate with Bits{{< /ui >}}를 클릭하여 [Bits Investigation][1]을 시작하거나 기존 조사를 확인하세요.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_monitors_overlay_mini_panel.png" alt="EC2 인스턴스의 모니터, 계정, 리전, 태그와 Investigate with Bits 및 View Full Details 버튼이 표시된 Cloudcraft 모니터 오버레이 미니 패널" style="width:80%;" >}}

자세한 내용은 [Bits Investigation][1]을 참조하세요.

### 사이드 패널 {#side-panel}

미니 패널에서 {{< ui >}}View Full Details{{< /ui >}}을 클릭하면 해당 리소스나 서비스와 연결된 모든 모니터와 해당 상태 요약이 나열된 사이드 패널이 열립니다. 리소스 모니터의 경우, 이 패널에서 경고 상태인 모든 모니터에 대해 [Bits Investigation][1] 조사를 시작하거나 확인할 수도 있습니다.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_monitors_overlay_side_panel_2.png" alt="모니터링 요약과 서비스에 연결된 모니터 목록을 보여주는 Cloudcraft 모니터 오버레이 사이드 패널" style="width:100%;" >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/bits_ai/bits_investigation/