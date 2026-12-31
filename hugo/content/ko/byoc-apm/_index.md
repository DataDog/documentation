---
description: Datadog APM UI를 사용하는 동안 사용자의 AWS 계정에 APM 스팬을 저장하고 쿼리하세요.
further_reading:
- link: /byoc-logs/
  tag: 설명서
  text: BYOC Logs
- link: /tracing/
  tag: 설명서
  text: APM
- link: /opentelemetry/
  tag: 설명서
  text: Datadog의 OpenTelemetry
title: BYOC APM
---
{{< callout url="#" btn_hidden="true" header="BYOC APM은 미리 보기 상태입니다." >}}
액세스를 요청하려면 Datadog 계정 팀에 문의하세요. 미리 보기 기간에는 셀프 서비스 설치를 사용할 수 없습니다.
{{< /callout >}}

## Overview {#overview}

Bring Your Own Cloud(BYOC) APM은 사용자의 클라우드 계정에서 APM 스팬을 수집, 처리 및 저장합니다. 사용자는 Datadog APM UI에서 해당 스팬을 조사합니다.

BYOC APM을 사용하면 인프라와 트레이스 데이터의 위치를 제어할 수 있습니다. Datadog을 사용하여 스팬을 검색하고, 서비스를 탐색하며, 애플리케이션 성능을 모니터링할 수 있습니다.

BYOC APM은 로그용 BYOC 제품을 확장합니다. 자세한 내용은 [BYOC Logs][1]를 참조하세요.

## 사용 사례 {#use-cases}

BYOC APM은 다음 사용 사례를 지원합니다.

- **대규모 추적**: 비용 문제로 인해 추적 범위나 보존 기간이 제한되는 경우, 사용자의 클라우드 인프라에서 스팬 처리 및 저장을 실행하세요. BYOC APM은 객체 스토리지를 내구성 있는 데이터 계층으로 사용합니다. 기존 클라우드 공급자 약정을 이 인프라에 적용할 수 있습니다.
- **데이터 상주 및 제어**: 트레이스 데이터를 사용자의 클라우드 계정이나 승인된 지역에 저장하세요. 규정, 회사 정책 또는 애플리케이션의 민감도로 인해 필요한 경우 이 옵션을 사용하세요.

<div class="alert alert-info">BYOC APM은 스팬 스토리지를 사용자의 클라우드 계정에 유지하지만, 일부 데이터는 Datadog으로 전송됩니다. 쿼리 결과는 표시를 위해 Datadog으로 전송되며, 트레이스 메트릭, 메트릭 및 프로필은 Datadog에 저장됩니다. 스팬 스토리지 외에도 이러한 데이터 흐름을 데이터 상주 검토에 포함하세요.</div>

## 작동 방식 {#how-it-works}

BYOC APM은 두 부분으로 구성됩니다.

- **데이터 플레인**: 사용자의 클라우드 계정에서 실행됩니다. 스팬을 수집, 처리 및 저장합니다.
- **컨트롤 플레인 및 APM UI**: Datadog에서 실행됩니다. APM UI는 사용자의 클라우드 계정에 있는 스팬 스토리지로 쿼리를 전송합니다.

### 구성 요소 {#components}

| 구성 요소 | 위치 | 기능 |
| --- | --- | --- |
| [Datadog Operator][2] | 사용자의 Kubernetes 클러스터 | 데이터 플레인을 배포하고 업그레이드합니다. |
| OpenTelemetry Collector | 사용자의 환경 | OpenTelemetry 프로토콜(OTLP)을 통해 트레이스 및 트레이스 메트릭을 전송합니다. |
| [Observability Pipelines][3] Worker | 사용자의 클라우드 계정 | 스팬을 수신하여 Datadog BYOC Traces 대상으로 전송합니다. 이 대상 내에서 Datadog은 스팬을 저장 및 쿼리할 수 있도록 준비하는 고정 수집 파이프라인을 실행합니다. 이 파이프라인은 편집할 수 없습니다. |
| 트레이스 데이터베이스 클러스터 | 사용자의 클라우드 계정 | 객체 스토리지에 스팬을 저장합니다. 이 클러스터는 트레이스 전용이며 BYOC Logs 클러스터와는 별개입니다. |
| 메트릭, 트레이스 메트릭 및 프로필 | Datadog | 처리 없이 트레이스 메트릭을 수신하고 메트릭과 프로필을 저장합니다. |
| APM UI 및 컨트롤 플레인 | Datadog | 사용자의 클라우드 계정에 있는 트레이스 데이터베이스 클러스터로 쿼리를 전송하고 APM UI에 결과를 표시합니다. |

### 데이터 흐름 {#data-flows}

BYOC APM은 다음 경로를 따라 데이터를 이동합니다.

- **스팬**: OpenTelemetry SDK로 계측된 애플리케이션이 OTLP를 통해 OpenTelemetry Collector로 스팬을 전송합니다. Collector는 스팬을 Observability Pipelines Worker로 전송하며, Worker는 이를 사용자의 클라우드 계정에 있는 트레이스 데이터베이스 클러스터에 기록합니다.
- **트레이스 메트릭**: OpenTelemetry Collector는 RED 메트릭(요청 속도, 오류 및 지연 시간)을 포함한 [트레이스 메트릭][4]을 Observability Pipelines Worker로 전송합니다. Worker는 이를 처리하지 않고 Datadog으로 전송하므로 메트릭은 사용자의 클라우드 계정에 저장된 스팬과 일치합니다. 트레이스 메트릭은 [서비스 페이지][5], [리소스 페이지][6], [Catalog][7] 항목 및 [트레이스 메트릭 모니터][8]에 대한 데이터를 제공합니다.
- **쿼리**: Datadog의 APM UI는 사용자의 클라우드 계정에 있는 트레이스 데이터베이스 클러스터를 쿼리합니다. 쿼리 결과가 Datadog에 표시됩니다.

### 샘플링 및 스팬 속성 {#sampling-and-span-attributes}

BYOC APM은 스팬을 샘플링하지 않습니다. 스팬 볼륨을 제어하려면 OpenTelemetry SDK 또는 OpenTelemetry Collector에서 샘플링을 구성하세요.

BYOC APM은 이러한 핵심 OpenTelemetry 스팬 속성을 Datadog 스팬 필드에 매핑합니다.

- 서비스
- 작업 이름
- 리소스 이름
- 스팬 유형
- 상태 및 오류

### 조직 설정 {#organization-setup}

BYOC APM을 사용하는 Datadog 조직의 경우:

- 모든 트레이스는 사용자의 클라우드 계정에 있는 트레이스 데이터베이스 클러스터 하나에 저장됩니다.
- 로그는 Datadog 또는 [BYOC Logs][1]에 저장할 수 있습니다.

## 요구 사항 {#requirements}

BYOC APM을 사용하려면 다음이 필요합니다.

- AWS 계정 및 Amazon EKS 클러스터
- [Datadog Operator][2] 설치 및 운영을 포함하여 데이터 플레인을 운영할 수 있는 플랫폼 팀
- 데이터 플레인이 사용하는 컴퓨팅 및 객체 스토리지에 대한 예산
- APM UI 및 메트릭을 위한 Datadog 조직. 동일한 조직에서 Datadog 호스팅 APM과 BYOC APM을 함께 사용할 수 없습니다.
- OpenTelemetry Collector를 통해 OTLP로 트레이스를 전송하는 [OpenTelemetry][9]로 계측된 애플리케이션

미리 보기는 Amazon EKS만 지원합니다. 다른 클라우드 제공업체 및 온프레미스 배포는 지원되지 않습니다.

BYOC APM 설치는 BYOC Logs 설치와 유사합니다. 최소 버전 및 생성할 클라우드 리소스와 같은 필수 구성 요소는 [Amazon EKS에 BYOC Logs 설치][10]를 참조하세요.

## 미리 보기 기능 {#preview-capabilities}

다음 표는 미리 보기에서 BYOC APM이 지원하는 기능과 지원하지 않는 기능을 나열합니다.

| 영역 | 지원됨 | 지원되지 않음 |
| --- | --- | --- |
| 수집 | 귀하의 클라우드 계정에서의 OTLP 트레이스 수집 및 스팬 스토리지 | Datadog Agent 수집, 파이프라인 사용자 지정 |
| 검색 및 분석 | 과거 스팬 쿼리 | 트레이스 쿼리, 라이브 검색, DDSQL, 둘 이상의 속성으로 그룹화, 문자열 속성으로 정렬, 계산된 필드, [Trace Explorer][11]에서의 클러스터 선택 |
| 시각화 | | [Scatter Plot][12] 및 [Point Plot][13] 위젯 |
| 메트릭 | RED 메트릭: 요청률, 오류 및 지연 시간 | 오류율 기준 정렬, 백분위수, 분포 위젯, [스팬에서 생성된 사용자 지정 메트릭][14] |
| 서비스 | [서비스 페이지][5], [리소스 페이지][6], [Catalog][7] 항목 | 서비스 종속성 그래프, 서비스 리매핑 구성, [Error Tracking][15] |
| 모니터 및 SLO | [APM 메트릭 모니터][8](임계값 및 이상), [메트릭 기반 SLO][16] | 트레이스 분석 모니터 |
| 로그 | [로그 및 트레이스 상관관계][17], 각 로그의 트레이스 ID 사용 | |
| AI 에이전트 | 스팬 검색, 트레이스 가져오기 및 트레이스 요약을 수행하는 [Datadog MCP Server][18] 도구 | |
| 스팬 데이터 | | 스팬 링크, 스팬 이벤트, 보강 |
| 데이터 관리 | | 보존 필터, Sensitive Data Scanner |

Datadog은 트레이스 패턴, 지연 시간 세부 분석, Generate Metrics, APM 설정 페이지와 같이 지원되지 않는 기능을 UI에서 숨깁니다.

## 책임 {#responsibilities}

귀하와 Datadog은 BYOC APM 배포에 대한 책임을 공유합니다. 데이터 플레인은 귀하의 클라우드 계정에서 실행되므로, 귀하의 팀이 이를 운영하고 해당 계정에서 문제가 발생하면 가장 먼저 대응합니다. Datadog은 데이터 플레인에서 실행되는 소프트웨어를 제공하며, 제어 플레인과 APM UI를 운영합니다.

| 소유자 | 책임 |
| --- | --- |
| 귀하 | Kubernetes 클러스터, 클라우드 인프라 및 버전 관리를 포함한 데이터 플레인을 운영합니다. Datadog Operator를 사용하여 배포 및 업그레이드를 자동화합니다. 데이터 플레인이 사용하는 컴퓨팅 및 객체 스토리지 비용을 지불합니다. |
| Datadog | Datadog Operator 및 수집 파이프라인을 제공합니다. 제어 플레인과 APM UI를 운영합니다. |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/byoc-logs/
[2]: /ko/containers/datadog_operator/
[3]: /ko/observability_pipelines/
[4]: /ko/tracing/metrics/
[5]: /ko/tracing/services/service_page/
[6]: /ko/tracing/services/resource_page/
[7]: /ko/internal_developer_portal/catalog/
[8]: /ko/monitors/types/apm/
[9]: /ko/opentelemetry/
[10]: /ko/byoc-logs/install/aws_eks/#prerequisites
[11]: /ko/tracing/trace_explorer/
[12]: /ko/dashboards/widgets/scatter_plot/
[13]: /ko/dashboards/widgets/point_plot/
[14]: /ko/tracing/trace_pipeline/generate_metrics/
[15]: /ko/tracing/error_tracking/
[16]: /ko/service_level_objectives/metric/
[17]: /ko/tracing/other_telemetry/connect_logs_and_traces/
[18]: /ko/mcp_server/