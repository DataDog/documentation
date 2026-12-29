---
description: Product Analytics 퍼널 메트릭이 임계값을 넘으면 알림을 받습니다.
further_reading:
- link: /product_analytics/charts/funnel_analysis/
  tag: 설명서
  text: 퍼널 분석
- link: /monitors/notify/
  tag: 설명서
  text: 모니터 알림
title: 경보
---
## 개요 {#overview}

Product Analytics 경보는 결제 전환율과 같은 주요 비즈니스 메트릭이 임계값을 넘을 때 알려줍니다. Alerts는 퍼널 차트에서만 사용할 수 있습니다. [퍼널][1]에서 직접 경보를 생성하고, 임계값을 설정하고, 알림 대상을 선택합니다.

## 경보 생성 {#create-an-alert}

Product Analytics의 모든 퍼널 차트나 대시보드의 퍼널 위젯에서 경보를 생성할 수 있습니다.

1. 경보를 설정할 퍼널을 엽니다.
2. 오른쪽 상단 모서리에 있는 {{< ui >}}Share{{< /ui >}} 옆의 종 아이콘을 클릭합니다.
3. 방향({{< ui >}}is above{{< /ui >}} 또는 {{< ui >}}is below{{< /ui >}})을 선택하고 임계값을 입력합니다.
4. {{< ui >}}Preview{{< /ui >}} 차트를 사용하여 임계값과 최근 값을 비교합니다. [임계값 선택](#choose-a-threshold) 섹션을 참조하세요.
5. (선택 사항) {{< ui >}}Deliver to{{< /ui >}}에서 수신자를 선택한 다음 알림 메시지를 검토합니다.
6. {{< ui >}}Create{{< /ui >}}를 클릭합니다.

{{< img src="product_analytics/alerts/alerts-create-alert.png" alt="고유 전환 사용자 비율이 임계값 미만일 때 트리거되는 기준, 미리 보기 차트, 수신자 및 메시지가 포함된 알림 설정을 갖춘 경보 패널을 만듭니다." style="width:100%;">}}

### 경보에 저장되는 항목 {#what-the-alert-stores}

경보를 생성하면 Datadog은 경보와 함께 퍼널 구성의 복사본을 저장합니다.

- 단계 및 단계 순서
- 전역 필터 및 단계별 필터
- {{< ui >}}Viewing{{< /ui >}} 막대의 메트릭 설정: 집계 대상(예: {{< ui >}}Unique converted users{{< /ui >}}), 측정 방식(예: {{< ui >}}Rate{{< /ui >}}), 포함 단계(예: {{< ui >}}All steps{{< /ui >}})
- 전환 기간({{< ui >}}Converted within{{< /ui >}} 설정)
- 경보의 평가 기간이 되는 차트의 시간 범위

이 정의는 차트가 아닌 경보에 속하므로 하나의 퍼널로 서로 다른 메트릭에 대한 여러 경보를 지원할 수 있습니다. 예를 들어, 결제 퍼널은 종단 간 전환율에 대한 경보 하나와 전환 시간(time to convert)에 대한 경보 하나를 가질 수 있습니다. 각 경보는 독립적으로 평가됩니다.

## 평가 기간 및 빈도 {#evaluation-window-and-frequency}

Datadog이 경보를 평가할 때마다 퍼널의 시간 범위와 동일한 길이의 가장 최근 기간에 대해 메트릭을 계산합니다. Datadog이 경보를 평가하는 빈도는 시간 범위의 길이에 따라 다릅니다.

| 퍼널 시간 범위               | 평가 빈도 |
|---------------------------------|----------------------|
| 24시간 미만              | 1분마다         |
| 24시간 이상 48시간 미만  | 10분마다     |
| 48시간 이상                | 30분마다     |

예를 들어 퍼널에 최근 일주일이 표시되는 경우 Datadog은 30분마다 경보를 평가합니다. 각 평가는 가장 최근 7일간의 데이터를 살펴봅니다.

메트릭이 임계값을 넘으면 경보가 {{< ui >}}Alert{{< /ui >}} 상태로 전환되고 Datadog이 알림을 보냅니다.

## 임계값 선택 {#choose-a-threshold}

임계값이 정상 성능과 너무 가까우면 경보가 자주 발생하여 팀이 이를 무시하게 됩니다. 임계값이 너무 멀면 경보가 전혀 발생하지 않습니다.

{{< ui >}}Preview{{< /ui >}} 차트는 경보의 평가 기간을 사용해 최근 데이터에서 메트릭을 샘플링하고 해당 값들 위에 임계값을 표시합니다. 일반적인 평일 및 주말 변동을 포함하여 퍼널의 정상 범위 밖에 위치하도록 임계값을 조정하세요. 임계값은 즉각적인 주의가 필요한 변경 사항을 여전히 포착해야 합니다.

{{< img src="product_analytics/alerts/alerts-evaluation-preview.png" alt="장바구니 담기에서 결제까지의 고유 전환 사용자 비율에 대한 경보 기준, 방향 및 임계값 필드, 지난 7일간의 비율을 보여주는 미리 보기 차트" style="width:100%;">}}

## 알림 사용자 지정 {#customize-the-notification}

Datadog은 각 경보에 대한 기본 알림 메시지를 생성합니다. 메시지를 편집하여 팀에 필요한 세부 정보를 추가하고 {{< ui >}}Deliver to{{< /ui >}}에서 수신자를 선택하세요. 경보에 수신자가 없더라도 Datadog은 경보가 발생한 시점을 기록하지만 누구에게도 알림을 보내지 않습니다. Alerts는 Slack, 이메일, PagerDuty 및 웹후크를 포함하여 Datadog 모니터에서 사용할 수 있는 모든 [알림 채널][2]을 지원합니다.

반복 알림을 줄이려면 {{< ui >}}Send notification{{< /ui >}}에서 알림 전송 빈도를 선택하세요.

- {{< ui >}}Once{{< /ui >}}
- {{< ui >}}Hourly{{< /ui >}}
- {{< ui >}}Daily{{< /ui >}}

## Alerts 관리 {#manage-alerts}

조직의 모든 Product Analytics 경보를 보려면 [{{< ui >}}Product Analytics > Settings > Alerts{{< /ui >}}][3]으로 이동하세요. 목록에는 각 경보의 상태, 이름, 조건, 유형, 연결된 차트, 작성자 및 마지막 수정 시간이 표시됩니다. {{< ui >}}Needs attention{{< /ui >}}, {{< ui >}}Healthy{{< /ui >}}, {{< ui >}}Muted{{< /ui >}} 탭을 사용하여 목록을 필터링하세요.

{{< img src="product_analytics/alerts/alerts-list.png" alt="각 경보의 상태, 이름, 조건, 연결된 차트, 작성자 및 마지막 수정 시간이 포함된 3개의 Product Analytics 퍼널 경보를 보여주는 Alerts 목록 페이지입니다." style="width:100%;">}}

경보를 선택하여 세부 정보 패널을 열면 현재 값, 경보 임계값 및 경보 평가 기록이 표시됩니다. 세부 정보 패널에서 다음을 수행할 수 있습니다.

- {{< ui >}}Edit{{< /ui >}} 방향, 임계값 및 알림 메시지. 퍼널 정의는 변경할 수 없습니다. 다른 퍼널 구성을 추적하려면 경보를 삭제하고 새 경보를 생성하세요.
- {{< ui >}}Mute alert{{< /ui >}} 예를 들어 계획된 릴리스나 알려진 서비스 중단 기간에 경보를 삭제하지 않고 알림을 중지하려면 사용합니다.
- {{< ui >}}Delete{{< /ui >}} 경보.

{{< img src="product_analytics/alerts/alerts-details-panel.png" alt="현재 고유 전환 사용자 비율 54.78%가 55% 미만의 임계값에 해당하며 평가 기록 차트와 임계값을 표시하는 점선이 있는 경보 세부 정보 패널입니다." style="width:100%;">}}

저장된 퍼널 또는 대시보드 위젯에서 활성 경보를 보려면 해당 항목을 열고 종 아이콘을 클릭하세요.

### 경보가 있는 퍼널 편집 {#edit-a-funnel-that-has-alerts}

각 경보는 퍼널 정의의 자체 복사본을 유지하므로 차트를 편집해도 경보가 평가하는 내용은 변경되지 않습니다.

정의에 영향을 주는 퍼널 변경 사항을 저장하면 Datadog은 연결된 경보를 어떻게 처리할지 묻습니다. 정의에 영향을 주는 변경 사항은 다음과 같습니다.

- 단계 추가, 제거, 재정렬 또는 단계 필터 변경
- 전역 필터 변경
- 전환 기간 변경
- 평가 기간인 시간 범위의 길이 변경

Choose one of the following options:

- **Unlink**: 경보는 활성 상태로 유지되며 저장된 정의를 계속 평가하지만, 더 이상 차트에 연결되지 않습니다.
- **Delete**: Datadog이 경보를 삭제합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/product_analytics/charts/funnel_analysis/
[2]: /ko/monitors/notify/
[3]: https://app.datadoghq.com/product-analytics/settings/alerts