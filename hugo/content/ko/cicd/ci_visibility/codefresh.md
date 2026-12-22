---
aliases:
- /ko/continuous_integration/setup_pipelines/codefresh
- /ko/continuous_integration/pipelines/codefresh/
further_reading:
- link: /continuous_integration/pipelines
  tag: 설명서
  text: 파이프라인 실행 결과 및 성능 탐색
- link: /continuous_integration/troubleshooting/
  tag: 설명서
  text: CI Visibility 문제 해결
title: Codefresh용 CI Visibility 설정
---
## 개요 {#overview}

[Codefresh][1]은 Kubernetes용으로 구축된 지속적 통합 및 배포 플랫폼으로, 애플리케이션 빌드, 테스트 및 배포를 간소화하는 자동화 기능을 제공합니다.

Codefresh용 CI Visibility를 설정하여 파이프라인의 각 단계에 대한 데이터를 수집하고, 성능 병목 현상을 분석하고, 운영 문제를 해결하며, 배포 워크플로우를 모니터링하세요.

### 호환성 {#compatibility}

| Pipeline Visibility | 플랫폼 | 정의 |
|---|---|---|
| [부분 재시도][7] | 부분 파이프라인 | 부분적으로 재시도된 파이프라인 실행을 조회합니다. |
| [수동 단계][8] | 수동 단계 | 수동으로 트리거된 파이프라인을 조회합니다. |
| [매개변수][9] | 매개변수 | 파이프라인이 트리거될 때 사용자 지정 매개변수(예: [Codefresh 변수][6])를 설정합니다. |
| [파이프라인 실패 원인][10] | 파이프라인 실패 원인 | 오류 메시지에서 파이프라인 실패 원인을 파악합니다. |
| [임계 경로의 CI 작업 필터링][12] | 임계 경로의 CI 작업 필터링 | 임계 경로에 있는 작업별로 필터링합니다. |
| [실행 시간][13] | 실행 시간  | 파이프라인이 작업을 실행하는 데 걸린 시간을 조회합니다. |

## Datadog 통합 구성 {#configure-the-datadog-integration}

[Codefresh][1]에 대한 Datadog 통합을 설정하려면 다음 단계를 따릅니다.

1. Codefresh에서 **[Account Settings > Configuration > Integrations][2]**로 이동한 다음 Datadog 행에서 {{< ui >}}Configure{{< /ui >}}을 클릭합니다.
2. {{< ui >}}Add Integration{{< /ui >}}을 클릭합니다.
3. 양식에 다음 정보를 입력합니다.
   * {{< ui >}}Datadog site{{< /ui >}}: 드롭다운에서 `{{< region-param key="dd_site" code="true" >}}`를 선택합니다.
   * {{< ui >}}Token{{< /ui >}}: 귀하의 [Datadog API 키][3]를 추가합니다.
4. {{< ui >}}Save{{< /ui >}}을 클릭하여 통합을 저장합니다.

## Datadog에서 파이프라인 데이터 시각화 {#visualize-pipeline-data-in-datadog}

파이프라인이 완료되면 [**CI Pipeline List**][4]와 [**Executions**][5] 페이지에 데이터가 표시됩니다.

{{< ui >}}CI Pipeline List{{< /ui >}} 페이지에는 각 리포지토리의 기본 브랜치 데이터만 표시됩니다. 자세한 내용은 [CI Pipelines 검색 및 관리][11]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://codefresh.io/
[2]: https://g.codefresh.io/account-admin/account-conf/integration/datadog
[3]: https://app.datadoghq.com/organization-settings/api-keys
[4]: https://app.datadoghq.com/ci/pipelines
[5]: https://app.datadoghq.com/ci/pipeline-executions
[6]: https://codefresh.io/docs/docs/codefresh-yaml/variables/#user-provided-variables
[7]: /ko/glossary/#partial-retry
[8]: /ko/glossary/#manual-step
[9]: /ko/glossary/#parameter
[10]: /ko/glossary/#pipeline-failure
[11]: /ko/continuous_integration/search/#search-for-pipelines
[12]: /ko/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
[13]: /ko/glossary/#pipeline-execution-time