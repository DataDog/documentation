---
description: Observability Pipelines Worker가 로그에서 이상을 탐지하는 방법을 알아보세요.
disable_toc: false
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: 로그 이상 탐지
---
{{< product-availability >}}

{{< callout url="#" btn_hidden="true" header="미리 보기에 참여하세요!">}}
로그 이상 탐지는 미리 보기 상태입니다. 액세스 권한을 요청하려면 계정 관리자에게 문의하세요.
{{< /callout >}}

## 개요 {#overview}

Observability Pipelines Worker는 목적지로 전송되는 로그에서 이상을 탐지할 수 있습니다. Worker가 탐지하는 이상에는 다음 두 가지 유형이 있습니다.

- 경고 또는 오류 상태인 새로운 로그 패턴
- 경고 또는 오류 상태인 로그의 급격한 증가

Worker는 로그가 모든 프로세서를 통과한 후 목적지로 전송되기 전에 이러한 이상을 찾습니다. 이상 탐지는 이상에 대한 집계된 보기를 제공하여 사용자가 이에 대응할 수 있도록 합니다. 예를 들어, 많은 수의 집계된 `status:warn` 로그가 보이면 [Sample processor][1]를 추가하여 로그가 목적지로 전송되기 전에 샘플링할 수 있습니다.

**참고**: 로그 이상 탐지는 Worker 버전 2.25.0 이상에서 사용할 수 있습니다.

## 이상 탐지 방법 {#how-anomalies-are-detected}

Worker가 Datadog으로 전송하는 데이터는 다음과 같습니다.

- **로그 서명**: 실제 로그 데이터를 포함하지 않고 로그의 구조를 설명하는 토큰화된 로그 표현입니다.
- **샘플 로그**: 매분 전송되는 각 [로그 패턴](#how-logs-are-grouped-by-patterns)에 대한 샘플 로그입니다. 서명과 달리 샘플 로그에는 로그 데이터가 포함됩니다.

Datadog은 로그를 패턴별로 그룹화하여 비정상적인 동작을 판단합니다. 자세한 내용은 [로그가 패턴별로 그룹화되는 방법](#how-logs-are-grouped-by-patterns) 섹션을 참조하세요.

**참고**: 새 서비스에서 로그를 전송하거나 새 파이프라인으로 로그를 전송할 때 Datadog은 먼저 기준선을 설정하므로 첫 번째 이상을 탐지하는 데 최대 24시간이 걸릴 수 있습니다.

### 로그가 패턴별로 그룹화되는 방법 {#how-logs-are-grouped-by-patterns}

로그의 다음 값이 같으면 동일한 패턴을 갖습니다.

- 서명(토큰화된 `message` 필드)
- `env`
- `source`
- `service`
- `status`
- 파이프라인 ID
- 목적지

예를 들어, 동일한 로그가 두 목적지로 전송되면 두 개의 별도 패턴이 형성됩니다.

### 이상 상태 {#anomaly-statuses}

각 이상의 상태는 다음 중 하나입니다.

- {{< ui >}}Ongoing{{< /ui >}}: Worker가 여전히 이상 패턴이 있는 로그를 수신하고 있습니다.
- {{< ui >}}Resolved{{< /ui >}}: Worker가 10분 동안 이상 패턴이 있는 로그를 수신하지 않았습니다.
- {{< ui >}}Expired{{< /ui >}}: 이상에 대해 [Sample processor][1] 추가 등의 조치가 취해지지 않은 채 {{< ui >}}Ongoing{{< /ui >}} 상태가 48시간 넘게 지속되었습니다. 해당 패턴을 가진 로그는 더 이상 이상 징후로 간주되지 않습니다.

## 로그 이상 탐지 활성화 {#enable-log-anomaly-detection}

로그 이상 탐지 활성화:

1. [Observability Pipelines][2]로 이동합니다.
1. 파이프라인을 선택합니다.
1. 파이프라인 페이지 오른쪽 상단의 톱니바퀴를 클릭하고 {{< ui >}}Pipeline Settings{{< /ui >}}를 선택합니다.
1. {{< ui >}}Anomaly Detection{{< /ui >}} 토글을 활성화합니다.
1. 변경 사항을 적용하려면 {{< ui >}}Done{{< /ui >}}를 클릭하고 파이프라인을 재배포합니다.

## 로그 이상 보기 {#view-log-anomalies}

로그 이상 확인:

1. [Observability Pipelines][2]로 이동합니다.
1. {{< ui >}}Watchdog Insights{{< /ui >}}를 확장합니다.
1. 목록에서 이상을 클릭하여 측면 패널을 열고 오류 로그 수와 같은 세부 정보를 확인합니다.

### Datadog Logs 목적지로 전송된 로그의 패턴 보기 {#view-patterns-for-logs-sent-to-the-datadog-logs-destination}

Datadog Logs 목적지로 전송되어 Datadog에 [인덱싱][3]된 로그의 경우, 발견된 로그 패턴의 시각적 분석 결과를 확인할 수 있습니다. 패턴 확인:

1. 이상 사이드 패널에서 {{< ui >}}Next steps{{< /ui >}} 섹션으로 이동하여 패턴 목록을 확인합니다.
1. {{< ui >}}Message{{< /ui >}} 열에서 집계 값 위에 마우스를 올려 {{< ui >}}Distribution of values by Pattern Inspector{{< /ui >}}을 열고 해당 값의 분포를 미리 봅니다.
1. 패턴을 클릭하여 샘플 로그 목록을 확인합니다.

{{< img src="observability_pipelines/log_anomaly_detection/pattern_distribution.png" alt="로그 패턴 목록과 강조 표시된 집계 값의 분포를 보여주는 Next steps 섹션" style="width:100%;" >}}

[1]: /ko/observability_pipelines/processors/sample/
[2]: https://app.datadoghq.com/observability-pipelines
[3]: /ko/logs/log_configuration/indexes/