---
aliases:
- /ko/graphing/faq/how-can-i-set-up-custom-units-for-custom-metrics
- /ko/graphing/metrics/summary/
- /ko/metrics/summary/
- /ko/metrics/volume/
description: Datadog으로 보고되는 모든 메트릭을 검색, 필터링 및 관리하고 사용자 지정 메트릭 볼륨을 모니터링하세요.
further_reading:
- link: /metrics/explorer/
  tag: 설명서
  text: Metrics Explorer
- link: /metrics/distributions/
  tag: 설명서
  text: Metrics Distributions
- link: /metrics/metrics-without-limits/
  tag: 설명서
  text: Metrics without Limits™
- link: /metrics/custom_metrics/
  tag: 설명서
  text: Custom Metrics
title: Metrics Catalog
---
## 개요 {#overview}

[메트릭 카탈로그 페이지][1]에는 지정된 기간 동안 Datadog으로 보고된 모든 메트릭(사용자 지정 및 표준 모두)이 나열됩니다. 기본 기간은 지난 4시간입니다.

{{< img src="metrics/catalog/catalog_overview_2026-11-04.png" alt="사용자 지정 메트릭 사용량 그래프, 메트릭 및 태그 검색 필드, 패싯 패널, 메트릭 표를 보여주는 메트릭 카탈로그 페이지." style="width:100%;" >}}

메트릭 카탈로그 페이지를 사용하여 메트릭을 검색 및 이해하고 사용자 지정 메트릭 볼륨을 관리하세요.

메트릭을 검색하고 이해하려면 다음을 수행할 수 있습니다.
- 퍼지 매칭 및 부울 태그 필터를 사용하여 메트릭 이름 또는 태그별로 메트릭을 검색합니다.
- 메트릭 유형, 메트릭 출처, 쿼리 활동과 같은 패싯으로 메트릭을 필터링합니다.
- 메트릭의 메타데이터, 태그, 소스 코드 및 이를 사용하는 자산을 봅니다.

사용자 지정 메트릭 볼륨을 관리하려면 다음을 수행할 수 있습니다.
- 계정에서 인덱싱되고 수집된 사용자 지정 메트릭의 예상 사용량을 실시간으로 모니터링합니다.
- 규모가 가장 큰 메트릭의 이름과 볼륨 변화가 가장 큰 메트릭의 이름을 찾습니다.
- 쿼리되지 않거나 자산에서 사용되지 않는 메트릭을 식별합니다.
- 메트릭에 대한 태그, 백분위수 및 기록 메트릭 수집을 구성합니다.

## 메트릭 검색 {#discover-metrics}

검색, 패싯, 메트릭 표 및 메트릭 세부 정보 측면 패널을 사용하여 메트릭을 찾고 구성 및 사용 방법을 이해하세요.

### 검색 및 필터링 {#search-and-filter}

{{< ui >}}Metric{{< /ui >}} 또는 {{< ui >}}Tag{{< /ui >}} 검색 필드를 사용하여 메트릭 이름 또는 태그로 메트릭을 검색합니다.

{{< img src="metrics/catalog/tag_advanced_filtering_2026-11-12.png" alt="메트릭 검색 필드에 shopist가 있고 태그 검색 필드의 NOT team:*이 !로 표시된 메트릭 카탈로그 페이지 team:*." style="width:100%;">}}

**참고**: 태그 값은 {{< ui >}}Tag{{< /ui >}} 검색 필드에 28시간 동안 유지됩니다. 지난 28시간 동안 제출되지 않은 값은 메트릭 세부 정보 측면 패널에 계속 표시되더라도 검색 옵션으로 나타나지 않습니다.

메트릭 검색 필드에서 향상된 퍼지 매칭 지원을 사용하여 관련 메트릭을 찾을 수도 있습니다.

{{< img src="metrics/catalog/metric_advanced_filtering_fuzzy_2026-11-12.png" alt="메트릭 검색 필드에서 shopist checkout에 대한 퍼지 검색이 수행된 메트릭 카탈로그 페이지." style="width:100%;">}}

부울 연산과 와일드카드 구문을 지원하는 태그 필터링으로 다음을 파악할 수 있습니다. 
* 특정 태그 키로 태그된 메트릭(예: `team`: `team:*`)
* 특정 태그 키가 누락된 메트릭(예: `team`: `NOT team:*`)

**참고**: {{< ui >}}Tag{{< /ui >}} 검색 필드에는 `NOT`가 `!`로 표시됩니다. 예를 들어, `NOT team:*`가 `! team:*`로 표시됩니다.

### 패싯 패널 {#facet-panel}

검색 필드는 메트릭 목록을 필터링하기 위한 가장 포괄적인 작업 세트를 제공합니다. {{< ui >}}Core{{< /ui >}}, {{< ui >}}Usage{{< /ui >}}, {{< ui >}}Configuration{{< /ui >}} 섹션으로 그룹화된 패싯을 사용하여 메트릭을 필터링할 수도 있습니다.

#### 코어 패싯 {#core-facets}

- {{< ui >}}Metric Category{{< /ui >}}: 메트릭이 사용자 지정 메트릭인지 표준 통합 메트릭인지 여부.
- {{< ui >}}Metric Type{{< /ui >}}: 메트릭이 분포 메트릭인지 비분포 메트릭(카운트, 게이지 또는 비율)인지 여부.
- {{< ui >}}Metric Origin{{< /ui >}}: 메트릭이 생성된 제품(예: 로그 또는 APM 스팬에서 생성된 메트릭) 다양한 메트릭 출처 유형에 대해 자세히 알아보려면 [메트릭 출처 정의](#metric-origin-definitions) 섹션을 참조하세요.

#### 사용량 패싯 {#usage-facets}

- {{< ui >}}Query Activity{{< /ui >}}: 지난 30일, 60일 또는 90일 동안 Datadog이나 API를 통해 쿼리되지 않은 메트릭.
- {{< ui >}}Related Assets{{< /ui >}}: 대시보드, 노트북, 모니터 및 SLO에서 사용 중인 메트릭.
- {{< ui >}}First Submitted{{< /ui >}}: 메트릭이 Datadog에 처음 제출된 후 경과한 시간({{< ui >}}Less than 1 week ago{{< /ui >}}에서 {{< ui >}}Over 1 year ago{{< /ui >}}까지).

메트릭이 지난 30일, 60일 또는 90일 동안 모니터, SLO, 실행된 노트북, 열린 대시보드, Metrics Explorer 쿼리에서 사용되지 않았거나 API 호출을 통해 액세스되지 않은 경우 **쿼리되지 않음**으로 간주됩니다.

메트릭은 활발하게 쿼리되었는지 여부와 관계없이 자산에 존재하는 한 **사용됨**으로 간주됩니다.

#### 구성 패싯 {#configuration-facets}

- {{< ui >}}Tag Configuration{{< /ui >}}: 태그 구성이 있는 메트릭.
- {{< ui >}}Percentiles{{< /ui >}}: 백분위수 및 고급 쿼리 기능이 활성화된 분포 메트릭.
- {{< ui >}}Historical Metrics{{< /ui >}}: 기록 메트릭 수집이 활성화된 메트릭.

{{< img src="metrics/catalog/facet_panel_2026-11-03.png" alt="코어, 사용량 및 구성 패싯 그룹이 확장된 패싯 패널." style="width:40%;" >}}

### 메트릭 표 {#metrics-table}

메트릭 표에는 메트릭과 해당 구성 및 볼륨 세부 정보가 나열됩니다. {{< ui >}}Metric Name{{< /ui >}} 외의 모든 열을 숨길 수 있습니다. 기본적으로 표에는 다음 열이 표시됩니다:

| 열 | 설명 |
|--------|-------------|
| {{< ui >}}Metric Name{{< /ui >}} | 메트릭의 이름입니다. 메트릭 이름을 클릭하면 세부 정보 사이드 패널이 열립니다. 자세한 내용은 [메트릭 세부 정보 사이드 패널](#metric-details-sidepanel) 섹션을 참조하세요. |
| {{< ui >}}First Submitted{{< /ui >}} | 메트릭이 처음 제출된 후 경과된 시간입니다. |
| {{< ui >}}Last Tag Configuration{{< /ui >}} | 메트릭의 태그 구성이 마지막으로 변경된 시점입니다. |
| {{< ui >}}Est. Ingested Metrics{{< /ui >}} | 메트릭 이름이 내보내는 수집된 사용자 지정 메트릭의 예상 수입니다. |
| {{< ui >}}Est. Indexed Metrics{{< /ui >}} | 메트릭 이름이 내보내는 인덱싱된 사용자 지정 메트릭의 예상 수입니다. |
| {{< ui >}}Change in Volume{{< /ui >}} | 선택한 기간 동안 메트릭 이름의 인덱싱된 사용자 지정 메트릭 볼륨 변화량입니다. |

볼륨 열은 사용자 지정 메트릭에만 적용됩니다. 표준 메트릭의 경우 {{< ui >}}Est. Ingested Metrics{{< /ui >}}, {{< ui >}}Est. Indexed Metrics{{< /ui >}}, {{< ui >}}Change in Volume{{< /ui >}} 열에 대시(—)가 표시됩니다.

**참고**: Metric Name Pricing 모델을 사용하는 고객의 경우 볼륨 열 이름에서 Metrics가 Points로 대체됩니다.

목록을 정렬하려면 열 헤더를 클릭하세요.

#### 열 사용자 지정 {#customize-columns}

메트릭 표에서 열을 표시하거나 숨기고, 순서를 바꾸거나 크기를 조정할 수 있습니다. Datadog은 사용자의 열 선택 사항을 사용자 계정에 저장합니다.

열을 표시하거나 숨기거나 재정렬하려면 다음 단계를 따릅니다.
1. 메트릭 표 위의 {{< ui >}}Columns{{< /ui >}}를 클릭합니다.
2. {{< ui >}}Manage Columns{{< /ui >}} 메뉴에서 토글을 사용하여 열을 표시하거나 숨깁니다. {{< ui >}}Metric Name{{< /ui >}} 열은 항상 표시됩니다.
3. 메뉴에서 열을 드래그하여 재정렬합니다.

열 크기를 조정하려면 메트릭 표에서 헤더의 가장자리를 드래그합니다.

기본 열을 복원하려면 {{< ui >}}Reset default columns{{< /ui >}}을 클릭합니다.

{{< img src="metrics/catalog/manage_columns_2026-11-04.png" alt="각 열을 표시하거나 숨길 수 있는 토글과 기본 열 재설정 옵션이 있는 열 관리 메뉴입니다." style="width:40%;" >}}

#### CSV로 다운로드 {#download-as-csv}

메트릭 표를 다운로드하려면 {{< ui >}}Columns{{< /ui >}} 옆에 있는 다운로드 아이콘({{< ui >}}Download as CSV{{< /ui >}})을 클릭합니다. CSV 파일에는 표에 표시된 열만 포함됩니다.

### 메트릭 세부 정보 사이드 패널 {#metric-details-sidepanel}

메트릭 이름을 클릭하면 메트릭의 메타데이터와 태그가 표시되는 세부 정보 사이드 패널이 열립니다.

{{< img src="metrics/summary/mwl_sidepanel.jpg" alt="수집된 사용자 지정 메트릭과 인덱싱된 사용자 지정 메트릭, 호스트, 태그 값, 메타데이터 및 태그 표를 보여주는 메트릭 세부 정보 사이드 패널." style="width:75%;">}}

사이드 패널에는 메트릭에 대한 다음 세부 정보가 표시됩니다.

| 필드 | 설명 |
|-------|-------------|
| 메트릭 이름 | [Metrics Explorer][2], [대시보드][3] 등의 메트릭 이름입니다. |
| 수집된 사용자 지정 메트릭 | 메트릭 이름은 연결된 태그 값 조합에 따라 여러 개의 수집된 사용자 지정 메트릭을 생성할 수 있습니다. 수집된 Custom Metrics은 코드와 함께 원래 제출된 모든 데이터를 나타냅니다. [Custom Metrics][4] 설명서에서 자세히 알아보세요. |
| 인덱싱된 사용자 지정 메트릭 | 수집된 사용자 지정 메트릭과 달리, 인덱싱된 사용자 지정 메트릭은 Datadog 플랫폼 전반에서 쿼리 가능한 상태로 유지되는 메트릭을 나타냅니다. 이 숫자는 백분위수 집계를 추가하거나 제거하거나 Metrics without Limits™를 사용하여 영향을 받을 수 있습니다. [Metrics without Limits™][0] 설명서에서 자세히 알아보세요. |
| 호스트 | 메트릭을 보고하는 총 호스트 개수입니다. |
| 태그 값 | 메트릭에 연결된 고유한 태그 값의 총 수입니다. [태깅에 대해 자세히 알아보세요][5]. |

#### 메트릭 메타데이터 {#metrics-metadata}

메트릭에 첨부된 메타데이터입니다. Metrics Catalog 페이지 또는 [Datadog API][6]를 사용하여 대부분의 메타데이터를 편집할 수 있습니다.

##### 메트릭 단위 {#metric-unit}

메트릭의 단위(바이트, 초, 요청, 쿼리 등)입니다. 자세한 내용은 [메트릭 단위][7] 페이지를 참조하세요.

Datadog에 커스텀 메트릭을 제출할 때 그래프에서 메트릭 위로 마우스를 가져가면 표시되는 [측정 단위][7]를 변경할 수 있습니다.

**참고**: 이는 메트릭 그래프가 표시되는 방식에는 영향을 주지 않습니다. 메트릭 위에 마우스를 올렸을 때 원시 값이 간주되는 측정 단위만 변경됩니다. 가독성을 위해 서식이 자동으로 적용됩니다. 예를 들어, 바이트(`B`)는 킬로바이트(`KiB`)로 표시될 수 있습니다.

##### 메트릭 유형 {#metric-type}

메트릭의 종류(게이지, 비율, 카운트, 분포)입니다. 자세한 내용은 [메트릭 종류][8] 페이지를 참조하세요.

**경고**: 메트릭 종류를 편집하면 **모든** 대시보드와 모니터에 대한 해당 메트릭의 행동이 변경됩니다.

##### 통합 이름 {#integration-name}

메트릭이 지원되는 [통합][9]에서 온 경우, 메타데이터는 통합 이름을 나열합니다. 이 정보는 편집할 수 없습니다.

##### 간격 {#interval}

메트릭의 수집 간격은 초 단위입니다.

##### 메트릭 설명 {#metric-description}

메트릭 설명은 메트릭이 무엇을 나타내는지, 왜 존재하는지, 일반적으로 어떻게 사용되는지 이해하는 데 도움이 됩니다. 이 필드를 사용하여 [Custom Metrics][4]에 대한 설명을 보고 업데이트하세요. 설명은 지원되는 [통합][9]에서 제공되는 메트릭에 대해 미리 채워집니다.

##### AI 생성 설명 {#ai-generated-description}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-info">선택한 Datadog 사이트에서 AI 생성 메트릭 설명을 사용할 수 없습니다({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Custom Metrics의 경우, Datadog은 메트릭 이름, 의미 있는 태그, 쿼리 활동 및 연결된 소스 코드를 포함하여 사용 가능한 컨텍스트를 사용하여 설명을 자동으로 생성할 수 있습니다. 소스 코드를 추가 컨텍스트로 사용하려면 Datadog의 [GitHub][36], [GitLab][37] 또는 [Azure DevOps][38] 통합을 설치하고 [리포지토리][39]를 연결하세요.

{{< img src="metrics/summary/metric_ai_generated_descriptions_03062026.png" alt="메트릭 세부 정보 사이드 패널의 AI 생성 메트릭 설명입니다." style="width:80%;">}}


#### 소스 코드 {#source-code}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-info">선택한 Datadog 사이트에서 메트릭 소스 코드를 사용할 수 없습니다({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

메트릭 사이드 패널의 소스 코드 섹션은 모든 커스텀 메트릭과 그 기본 컨텍스트를 중앙 집중식으로 보여줍니다.

메트릭 사이드 패널의 소스 코드 섹션을 사용하여 메트릭의 소스 코드를 식별하고, 생성 방식을 이해하며, 소유권을 확인하세요. 컨텍스트와 소유권에 대한 가시성을 제공하여 메트릭의 소스 파일, 커밋 기록 및 blame 데이터로 직접 연결함으로써 더 빠르게 문제를 해결하고 최적화할 수 있도록 돕습니다.

{{< img src="metrics/summary/metric_source_code_03262026.png" alt="메트릭 세부 정보 사이드 패널의 소스 코드 섹션으로, 메트릭의 소스 파일로 연결됩니다." style="width:80%;">}}

##### 누락된 메트릭 문제 해결 {#troubleshooting-missing-metrics}

메트릭이 소스 코드에 나타나지 않는 경우, 정의 방식 때문일 수 있습니다.

Datadog은 이름이 명시적인 문자열로 작성될 때 메트릭을 가장 잘 감지합니다. 변수, 상수 또는 사용자 지정 도우미를 사용하여 빌드된 메트릭은 감지되지 않을 수 있습니다.

메트릭이 누락되는 일반적인 이유는 다음과 같습니다.
- 메트릭 이름이 동적으로 생성됨  
- 메트릭이 사용자 지정 래퍼를 통해 전송됨  
- 리포지토리가 완전히 인덱싱되지 않음  

모범 사례:
- 가능한 경우 메트릭 이름을 명시적 문자열로 정의  

예시:

변수를 사용하여 메트릭을 전송하는 것은 권장하지 않습니다.

```java
public static final String METRIC_NAME = "my.metric.name";
statsEmitter.distribution(METRIC_NAME, value, tags);
```

명시적 문자열로 메트릭을 전송하는 것이 권장됩니다.

```java
timer = meterRegistry.timer("my.metric.name");
```

메트릭 소스 코드를 빠짐없이 확인할 수 있도록 Datadog의 [GitHub][36], [GitLab][37] 또는 [Azure DevOps][38] 통합을 설치하고 모든 [리포지토리][39]를 연결하세요.

#### 태그 표 {#tags-table}

태그 표는 메트릭 데이터에서 활성 보고하는 모든 태그 키와 값을 살펴볼 수 있는 다양한 방법을 제공합니다.

태그 표를 사용하여 다음을 수행하세요.

- 태그 키를 {{< ui >}}Count{{< /ui >}} 열(고유한 태그 값 개수)로 정렬합니다.
- 특정 태그 키에 대해 페이지 매긴 태그 표를 검색합니다.
- 태그 표를 다운로드 가능한 CSV 파일로 내보냅니다.
- 메트릭에서 설정한 태그와 원래 제출된 태그 간에 전환합니다.

특정 키에 대해 다음을 수행하세요.

- 해당 태그 키의 모든 태그 값을 검사합니다.
- 특정 태그 `key:value`를 사용하여 Metrics Catalog 페이지에 표시된 메트릭 목록을 추가로 필터링하세요.
- Metrics Explorer에서 태그 `key:value` 페어별로 필터링한 메트릭 그래프를 엽니다.
- 애플리케이션 전반에서 필터링하기 위해 `key:value` 태그를 복사합니다.

{{< img src="metrics/summary/updated_tags_table.mp4" alt="태그 표" video=true style="width:75%;">}}

[태깅에 대해 자세히 알아보세요][5].

#### 메트릭 관련 에셋 {#metrics-related-assets}

{{< img src="metrics/summary/related_assets_dashboards_08_05_2025.png" alt="지정된 메트릭 이름에 대한 관련 에셋" style="width:80%;">}}

조직에서 특정 메트릭 이름의 가치를 확인하려면 메트릭 관련 에셋을 사용하세요. 메트릭 관련 에셋은 특정 메트릭을 쿼리하는 모든 대시보드, 노트북, 모니터 또는 SLO를 의미합니다. 

1. 메트릭 상세 정보 사이드 패널 하단의 {{< ui >}}Related Assets{{< /ui >}} 섹션으로 스크롤합니다.
2. 드롭다운 버튼을 클릭하여 원하는 관련 자산 유형(대시보드, 모니터링, 노트북, SLO)을 조회합니다. 검색 창을 추가로 사용하여 특정 에셋을 조회할 수 있습니다.
3. {{< ui >}}Tags{{< /ui >}} 열은 각 에셋에 사용된 태그를 정확하게 보여줍니다.
   
## 커스텀 메트릭 볼륨 관리 {#manage-custom-metrics-volume}

다음 도구를 사용하여 커스텀 메트릭 사용량을 모니터링하고, 사용량을 유발하는 메트릭을 찾고, 볼륨을 줄이세요.

커스텀 메트릭만 보려면 {{< ui >}}Metric Category{{< /ui >}} 패싯으로 목록을 필터링하세요.

<div class="alert alert-info"><a href="/account_management/billing/metric_name_pricing/">Metric Name 요금제</a>를 사용하는 고객은 <a href="/metrics/guide/metric_name_pricing_experience/">Metric Name 요금제를 위한 메트릭 경험 변경 가이드</a>를 참조하여 메트릭 사용량을 최적화하세요.</div>

### 커스텀 메트릭 사용량 그래프 {#custom-metrics-usage-graphs}

Metrics Catalog 페이지 상단의 사용량 그래프는 계정의 예상 커스텀 메트릭 사용량을 실시간으로 보여줍니다. 그래프는 요금제에 따라 서로 다른 청구 차원을 표시합니다.

- **카디널리티 요금제**: {{< ui >}}Total Estimated Indexed Custom Metrics{{< /ui >}} (Datadog에서 쿼리 가능한 상태로 유지되는 메트릭 및 태그) 및 {{< ui >}}Total Estimated Ingested Custom Metrics{{< /ui >}} (Metrics without Limits™로 구성된 모든 메트릭의 원래 볼륨).
- **Metric Name 요금제**: 계정의 예상 고유 메트릭 이름, 청구 가능한 인덱싱된 포인트 볼륨, 수집된 포인트 대비 인덱싱된 포인트 비율입니다. 자세한 내용은 [Metric Name 요금제를 위한 메트릭 경험 변경][41] 가이드를 참조하세요.

그래프의 기반이 되는 쿼리를 탐색하려면 {{< ui >}}Open in Metrics Explorer{{< /ui >}}를 클릭하세요.

{{< img src="metrics/catalog/usage_graphs_2026-11-04.png" alt="카디널리티 요금제의 총 예상 인덱싱된 커스텀 메트릭 및 총 예상 수집된 커스텀 메트릭 사용량 그래프입니다." style="width:100%;" >}}

### 볼륨별로 메트릭 정렬 {#sort-metrics-by-volume}

볼륨 열을 기준으로 메트릭 표를 정렬하세요. 예를 들면 다음과 같습니다.
- 인덱싱된 커스텀 메트릭 볼륨을 기준으로 가장 큰 메트릭 이름을 찾으려면 {{< ui >}}Est. Indexed Metrics{{< /ui >}} 기준으로 정렬하세요.
- 볼륨 변화가 가장 큰 메트릭 이름을 찾으려면 {{< ui >}}Change in Volume{{< /ui >}} 기준으로 정렬하세요. 이러한 메트릭은 선택한 기간에 의도치 않게 급증했을 수 있습니다. 계정의 예상 실시간 커스텀 메트릭 사용량에 대한 경보를 받으면 이 보기를 사용하여 급증을 조사하세요.

### 시간 경과에 따른 메트릭 볼륨 비교 {#compare-a-metrics-volume-over-time}

{{< img src="metrics/catalog/change_in_volume_popover_2026-11-03.png" alt="Change in Volume 팝오버에는 시간 경과에 따른 메트릭의 인덱싱된 커스텀 메트릭과 선택한 기간의 볼륨 변화를 보여 주는 그래프가 표시됩니다." style="width:70%;" >}}

{{< ui >}}Change in Volume{{< /ui >}} 열을 사용하여 시간 경과에 따른 메트릭 이름의 인덱싱된 커스텀 메트릭 수(카디널리티)를 비교하세요. 단일 메트릭 이름에서 인덱싱된 커스텀 메트릭이 여러 개 생성될 수 있습니다. 자세한 내용은 [Custom Metrics 청구][42]를 참조하세요.

급증하는 메트릭의 시간 경과에 따른 카디널리티를 비교하려면 다음 단계를 따르세요.
1. 페이지 오른쪽 상단에서 기간을 선택하세요. Datadog은 {{< ui >}}Past 1 Day{{< /ui >}} 또는 {{< ui >}}Past 4 Weeks{{< /ui >}}를 권장합니다.
2. 카디널리티를 확인하려는 메트릭의 행에서 {{< ui >}}Change in Volume{{< /ui >}} 열의 값을 클릭하세요. 팝오버가 열리며 시간 경과에 따른 메트릭의 카디널리티를 비교하고 급증률을 보여 주는 그래프가 표시됩니다.
3. (선택 사항) 급증하는 메트릭에 대해 경고하도록 `% change`에 대한 변경 모니터를 생성하세요. 자세한 내용은 [변경 경보 모니터][43] 설명서를 참조하세요.

### 쿼리되지 않는 메트릭 식별 {#identify-unqueried-metrics}

커스텀 메트릭 비용을 줄이려면 활발하게 쿼리되지 않는 볼륨이 가장 큰 메트릭 이름부터 확인하세요. 이러한 메트릭을 찾으려면 {{< ui >}}Query Activity{{< /ui >}} 패싯에서 기간을 선택하세요. 목록에는 대시보드, 노트북, 모니터, SLO, Metrics Explorer 또는 API에서 쿼리되지 않는 메트릭 이름만 표시되도록 필터링됩니다. {{< ui >}}Est. Indexed Metrics{{< /ui >}}별로 정렬하여 이러한 메트릭 중 가장 큰 메트릭을 먼저 확인하세요.

이러한 메트릭의 볼륨과 비용을 줄이려면 태그를 대량으로 구성하세요. 자세한 내용은 [여러 메트릭 구성](#configuration-of-multiple-metrics) 섹션을 참조하세요. 전체 비용 최적화 워크플로를 보려면 [커스텀 메트릭 거버넌스를 위한 모범 사례][44]를 참조하세요.

### Custom Metrics 태그 카디널리티 탐색기 {#custom-metrics-tags-cardinality-explorer}

{{< img src="metrics/tagsexplorer.png" alt="급증하는 메트릭 항목에 대한 Custom Metrics Tags Cardinality Explorer" style="width:80%;">}}
특정 메트릭 이름이 왜 많은 수의 Custom Metrics를 생성하거나 급증하는지 확인하려면 Custom Metrics Tags Cardinality Explorer를 사용하세요. 이를 통해 급증의 원인이 되는 태그 키를 정확히 찾아낼 수 있으며, Metrics without Limits™를 사용하여 즉시 제외함으로써 비용을 절감할 수 있습니다.

### 여러 메트릭 구성 {#configuration-of-multiple-metrics}

메트릭 표 위의 {{< ui >}}Actions{{< /ui >}}를 클릭하여 한 번에 여러 메트릭을 구성하세요.

{{< img src="metrics/catalog/actions_menu_2026-11-04.png" alt="Actions 메뉴에는 Manage Metric Name Filtering Rules, Manage Agent-Side Tag Aggregation Rules, Manage Percentile Aggregations 및 Manage Historical Metrics 옵션이 있습니다." style="width:60%;" >}}

* {{< ui >}}Manage Metric Name Filtering Rules{{< /ui >}} (미리 보기): 수집 전에 Datadog Agent에서 이름을 기준으로 커스텀 메트릭을 제외합니다. 자세한 내용은 [커스텀 메트릭에 대한 Agent 측 필터링][47] 가이드를 참조하세요.
* {{< ui >}}Manage Agent-Side Tag Aggregation Rules{{< /ui >}} (미리 보기): Datadog으로 전송되기 전에 Datadog Agent에서 태그를 제거하고 커스텀 메트릭을 재집계합니다. 자세한 내용은 [Agent 측 태그 집계][48] 가이드를 참조하세요.
* {{< ui >}}Manage Percentile Aggregations{{< /ui >}}: 여러 분포 메트릭에 걸쳐 백분위수, 임계값 및 표준 편차 쿼리를 활성화하거나 비활성화합니다. 자세한 내용은 [분포 페이지][31]를 참조하세요.

{{< img src="metrics/summary/percentile_aggregations_toggle_2025-04-16.png" alt="백분위수 집계를 관리하는 토글" style="width:100%;">}}

* {{< ui >}}Manage Historical Metrics{{< /ui >}}: 과거 메트릭 데이터를 백필하거나 수정하기 위해 과거 메트릭 수집을 활성화하거나 비활성화합니다. 자세한 내용은 [Historical Metrics Ingestion 페이지][30]를 참조하세요.

여러 메트릭에서 태그를 구성하려면 [Tag Indexing Rules][45]를 사용하세요. 규칙은 메트릭 이름, 네임스페이스 또는 모든 커스텀 메트릭에 적용되며, 일치하는 새 메트릭을 자동으로 관리합니다. 예를 들어, 규칙을 사용하여 쿼리되지 않거나 에셋에서 사용되지 않는 태그의 인덱스를 해제할 수 있습니다. 인덱싱 해제된 태그는 더 이상 쿼리할 수 없지만, Datadog은 해당 태그를 계속 수집합니다. 기존 Metrics without Limits™ 구성은 Tag Indexing Rules보다 우선합니다.

규칙을 생성하려면 [{{< ui >}}Metrics → Settings{{< /ui >}}][46]으로 이동하여 {{< ui >}}+ Create Rule{{< /ui >}}를 클릭하세요. 단일 메트릭에서 태그를 구성하려면 [Metrics without Limits™](#metrics-without-limits) 섹션을 참조하세요.

### Metrics without Limits™ {#metrics-without-limits}
Metrics without Limits™는 에이전트나 코드 수준의 변경 없이 Custom Metrics의 크기를 제어할 수 있도록 해줍니다. 

**참고**: Metrics without Limits™는 Custom Metrics에 대해서만 사용할 수 있습니다.

단일 메트릭에서 태그를 구성하려면 다음 단계를 따르세요. 여러 메트릭에서 태그를 구성하려면 [여러 메트릭 구성](#configuration-of-multiple-metrics) 섹션을 참조하세요.

{{< img src="metrics/distributions/managetags.png" alt="분포에 태그 구성하기" style="width:80%;">}}

1. 메트릭 표에서 사용자 지정 메트릭 이름을 클릭하여 메트릭 세부 정보 측면 패널을 엽니다.
2. {{< ui >}}Manage Tags{{< /ui >}} 버튼을 클릭하여 태그 구성 모달을 엽니다.
3. 쿼리할 태그 또는 쿼리하지 않을 태그를 사용자 지정하려면 {{< ui >}}Include tags...{{< /ui >}} 또는 {{< ui >}}Exclude tags...{{< /ui >}}를 선택합니다. 태그 구성에 대한 자세한 내용은 [Metrics without Limits][0] 설명서를 참조하세요.
4. 카디널리티 추정 도구를 사용하여 제안된 태그 구성의 영향을 미리 확인한 후 {{< ui >}}Save{{< /ui >}}를 선택합니다.

**참고**: 카디널리티 추정 도구를 사용하려면 메트릭이 48시간보다 오래되어야 합니다.

#### 쿼리 가능한 태그 {#queryable-tags}

Metrics without Limits™로 메트릭을 구성한 후, 쿼리 가능한 태그를 확인할 수 있습니다. 이 태그들은 _Indexed Custom Metrics_ 볼륨에 기여하는 태그입니다. 또한 _Ingested Custom Metrics_ 볼륨에 기여하는, 원래 제출 및 수집된 모든 태그로 다시 전환할 수 있습니다.

## 메트릭 출처 정의 {#metric-origin-definitions}

이 표는 패싯에서 볼 수 있는 메트릭 출처와 해당 메트릭이 제출된 위치 간의 매핑을 보여줍니다.

| 메트릭 출처           | 제출 위치                                                                |
| ------------------------| ----------------------------------------------------------------------------- |
| API Catalog             | APIM 엔드포인트에서 Datadog [Catalog][13] 제품이 전송한 시계열입니다.
| APM                     | 트레이스 및 스팬 메트릭에서 생성된 메트릭에 대해 Datadog APM 제품이 전송한 시계열입니다.
| Agent                   | [Agent integrations][10], [built-in integrations][9], [DogStatsD][32] 또는 [custom Agent checks][33]에서 수집되어 Datadog Agent가 전송한 시계열입니다.
| Cloud Security                     | Datadog [Cloud Security][14] 제품이 전송한 시계열입니다.
| Cloud Integrations      | AWS, Azure, Google Cloud 등 클라우드 제공업체의 각 Integrations에서 수집된 시계열입니다. 
| DBM                     | MySQL, Oracle, Postgres 활동/쿼리/잠금에 대한 인사이트를 포함하여 Datadog [Database Monitoring][15] 제품이 전송한 시계열입니다.
| DSM                     | DSM 스팬 및 트레이스에서 생성된 메트릭에 대해 Datadog [Data Streams Monitoring][16] 제품이 전송한 시계열입니다.
| Datadog Exporter        | [OpenTelemetry Collector][17] 또는 [Datadog Exporter][18]가 전송한 시계열입니다.
| Datadog Platform        | [메트릭 사용량 보고][11]에 사용되는 메트릭 수집기에서 전송한 시계열입니다.
| Events                  | Datadog Events 플랫폼에서 생성된 시계열입니다.
| Agent Observability       | Agent Observability 제품에서 `llmobs_to_metrics` 서비스를 사용하여 생성된 시계열입니다.
| Logs                    | Datadog [Logs][28] 플랫폼에서 생성된 시계열입니다.
| 메트릭 API             | Datadog의 [OTLP 수집 엔드포인트][21] 및 OTel 수신기, Datadog 통합 대응 항목, 추정 사용량 메트릭을 위한 포인트 또는 Datadog API 클라이언트를 사용하여 전송된 시계열입니다.
| CNM                     | Datadog [Cloud Network Monitoring][19] 제품에서 전송된 시계열입니다.
| Observability Pipelines | 오류 및 성능 메트릭을 포함하여 Datadog [Observability Pipelines][20]에서 전송된 시계열입니다.
| 기타                   | Datadog 통합 대응 항목이 없는 시계열입니다.
| Processes               | Datadog [Processes][22] 제품에서 생성된 시계열입니다.
| RUM                     | Datadog [Real User Monitoring][23] 제품에서 생성된 시계열입니다.
| SAAS Integrations       | Slack, Docker, PagerDuty 등과 같은 인기 있는 SAAS 플랫폼에서 수집된 시계열입니다.
| 서버리스              | Function, App Services, Cloud Run 및 Container App 메트릭을 포함하여 Datadog [Serverless][24] 플랫폼에서 전송된 시계열입니다.
| 카탈로그         | Datadog [Catalog][25] 제품에서 전송된 시계열은 [Scorecard][29] 메트릭을 포함합니다.
| Synthetic Monitoring    | Datadog [Synthetic Monitoring][26] 제품에서 생성된 합성 모니터링 및 지속적 테스트 메트릭입니다. 
| USM                     | Datadog [Universal Service Monitoring][27] 제품에서 생성된 시계열입니다. 

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[0]: /ko/metrics/metrics-without-limits
[1]: https://app.datadoghq.com/metric/catalog
[2]: /ko/metrics/explorer/
[3]: /ko/dashboards/
[4]: /ko/metrics/custom_metrics/
[5]: /ko/getting_started/tagging/
[6]: /ko/api/latest/metrics/#edit-metric-metadata
[7]: /ko/metrics/units/
[8]: /ko/metrics/types/
[9]: /ko/integrations/
[10]: /ko/integrations/agent_metrics/
[11]: /ko/account_management/billing/usage_metrics/
[13]: /ko/internal_developer_portal/catalog/endpoints/
[14]: /ko/security/cloud_security_management/
[15]: /ko/database_monitoring/
[16]: /ko/data_streams/
[17]: /ko/opentelemetry/setup/collector_exporter/
[18]: /ko/opentelemetry/collector_exporter/
[19]: /ko/network_monitoring/cloud_network_monitoring/
[20]: /ko/observability_pipelines/
[21]: /ko/opentelemetry/setup/otlp_ingest_in_the_agent/
[22]: /ko/integrations/process/
[23]: /ko/monitors/types/real_user_monitoring/
[24]: /ko/serverless/
[25]: /ko/internal_developer_portal/catalog/
[26]: /ko/synthetics/
[27]: /ko/universal_service_monitoring/
[28]: /ko/logs/
[29]: /ko/internal_developer_portal/scorecards/
[30]: /ko/metrics/custom_metrics/historical_metrics/#bulk-configuration-for-multiple-metrics
[31]: /ko/metrics/distributions/#bulk-configuration-for-multiple-metrics
[32]: /ko/metrics/custom_metrics/dogstatsd_metrics_submission/
[33]: /ko/metrics/custom_metrics/agent_metrics_submission/
[36]: https://app.datadoghq.com/integrations/github/configuration
[37]: https://app.datadoghq.com/integrations/gitlab-source-code
[38]: https://app.datadoghq.com/integrations/azure-devops-source-code?subPath=configuration
[39]: https://app.datadoghq.com/source-code/repositories
[41]: /ko/metrics/guide/metric_name_pricing_experience/
[42]: /ko/account_management/billing/custom_metrics/
[43]: /ko/monitors/types/change-alert/
[44]: /ko/metrics/guide/custom_metrics_governance/
[45]: /ko/metrics/guide/tag-indexing-rules/
[46]: https://app.datadoghq.com/metric/settings
[47]: /ko/metrics/guide/agent-filtering-for-custom-metrics/
[48]: /ko/metrics/guide/agent-side-tag-aggregation/