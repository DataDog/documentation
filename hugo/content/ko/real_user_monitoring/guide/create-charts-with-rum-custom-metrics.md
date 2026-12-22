---
description: 대시보드와 노트북에서 RUM Custom Metrics를 차트로 시각화하는 방법을 알아보세요.
further_reading:
- link: /real_user_monitoring/measure_health_with_metrics/create_custom_metrics
  tag: 설명서
  text: RUM 이벤트에서 Custom Metrics 생성
- link: /real_user_monitoring/guide/alerting-with-rum
  tag: 설명서
  text: RUM 데이터로 경보 생성
- link: /real_user_monitoring/administer_and_extend_rum/dashboards/
  tag: 설명서
  text: RUM 대시보드
- link: /dashboards/
  tag: 설명서
  text: Dashboards
title: RUM Custom Metrics로 차트 생성
---
## 개요 {#overview}

[RUM 기반 Custom Metrics][1]를 사용하면 브라우저 및 모바일 애플리케이션의 이벤트 데이터를 요약하고 최대 15개월까지의 추세를 시각화할 수 있습니다. [Custom Metrics를 생성][1]한 후에는 대시보드, 노트북, SLO 등 Datadog 메트릭이 표시되는 모든 곳에서 사용할 수 있습니다.

## 대시보드에 RUM Custom Metrics 추가 {#add-a-rum-custom-metric-to-a-dashboard}

1. 기존 대시보드를 열거나 [대시보드를 생성][2]합니다.
2. **Add Widgets**를 클릭하고 위젯 유형을 선택합니다. 지침은 [적절한 위젯 선택](#choose-the-right-widget)을 참조하세요.
3. 위젯 편집기에서 데이터 소스를 **Metrics**로 설정합니다.
4. 예를 들어 `rum.sessions.count_by_geography`와 같은 사용자 지정 메트릭 이름을 입력합니다.
5. 예를 들어 `env:prod`와 같은 태그 필터를 적용하여 데이터 범위를 지정합니다.
6. 예를 들어 `@application.name`와 같은 **group by** 태그를 선택하여 데이터를 분류합니다.
7. **Save**를 클릭하여 대시보드에 위젯을 추가합니다.

## 적절한 위젯 선택 {#choose-the-right-widget}

다음 표는 일반적인 RUM 사용 사례와 위젯 유형을 매핑한 것입니다.

| 사용 사례 | 권장 위젯 |
|---|---|
| 시간에 따른 오류율 또는 세션 수 | 시계열 |
| 로드 시간별 상위 페이지 | 상위 목록 |
| 크래시 없는 비율과 같은 단일 KPI | Query Value |
| 로드 시간 분포([백분위수 집계][3] 필요) | Distribution |
| 국가 또는 버전별 분석 | Geomap 또는 상위 목록 |

## 수식으로 메트릭 결합 {#combine-metrics-with-formulas}

수식을 사용하여 단일 위젯에서 여러 RUM 사용자 지정 메트릭을 결합할 수 있습니다. 이는 발생률과 비율 같은 파생 값을 계산하는 데 유용합니다.

예를 들어 크래시 없는 비율을 계산하려면 두 개의 사용자 지정 메트릭을 만듭니다.
- **`rum.sessions.crash_free`**: 크래시 없이 완료된 세션 수.
- **`rum.sessions.total`**: 모든 세션 수.

위젯 편집기에서 두 메트릭을 별도의 쿼리로 추가한 다음, 수식 `a / b * 100`을 입력하여 백분율을 계산합니다.

{{< img src="real_user_monitoring/guide/create-charts-with-custom-metrics/custom-metrics-formulas-example.png" alt="크래시 없는 비율을 백분율로 계산하기 위해 두 개의 RUM 사용자 지정 메트릭 쿼리를 수식으로 결합한 모습을 보여주는 위젯 편집기" style="width:100%;" >}}

## 재사용 가능한 차트에 템플릿 변수 사용 {#use-template-variables-for-reusable-charts}

템플릿 변수를 사용하면 위젯을 복제하지 않고도 여러 애플리케이션, 환경 또는 버전에서 작동하는 대시보드를 만들 수 있습니다.

대시보드에 템플릿 변수를 추가하는 방법:

1. 대시보드 상단에서 **Add Variable**를 클릭합니다.
2. 데이터 소스로 **Metrics**를 선택합니다.
3. `application.name`, `env` 또는 `version`와 같은 태그 키를 선택합니다.

변수를 추가한 후 `$variable_name` 구문을 사용하여 위젯 쿼리에서 참조합니다. 예를 들어 `application.name:$application` 필터를 적용하면 보는 사람이 표시할 애플리케이션을 선택할 수 있습니다.

## 차트 작성 예시 {#charting-examples}

### 국가별 전환 퍼널 이탈 추적 {#track-conversion-funnel-drop-off-by-country}

국가별로 그룹화된 완료된 결제 세션을 집계하는 사용자 지정 메트릭과 함께 **Geomap** 위젯을 사용하세요. `@session.type:user`로 필터링하여 시뮬레이션 트래픽을 제외하고, `@geo.country` 태그로 그룹화하여 전환 퍼널에서 사용자가 이탈하는 지점을 시각화하세요.

### 릴리스 버전별 크래시 없는 비율 모니터링 {#monitor-crash-free-rate-by-release-version}

[수식으로 메트릭 결합](#combine-metrics-with-formulas) 섹션의 수식 패턴을 사용하는 **시계열** 위젯으로 시간 경과에 따른 크래시 없는 비율을 추적하세요. `version`로 그룹화하여 릴리스 간 안정성을 비교하고 특정 빌드에서 발생한 회귀를 감지하세요.

### 페이지 로드 성능 추세 시각화 {#visualize-page-load-performance-trends}

백분위수 집계가 활성화된 분포 메트릭과 함께 **Distribution** 위젯을 사용하여 P50, P75, P90 및 P99 값을 표시하세요. 특정 뷰 이름으로 필터링하여 결제 또는 가입 흐름과 같은 중요한 페이지에 집중하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/measure_health_with_metrics/create_custom_metrics
[2]: https://app.datadoghq.com/dashboard/lists
[3]: /ko/real_user_monitoring/measure_health_with_metrics/create_custom_metrics#percentile-aggregation