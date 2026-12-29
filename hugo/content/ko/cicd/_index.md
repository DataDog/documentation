---
aliases:
- /ko/continuous_integration/cicd_optimization/
cascade:
  site_support_id: cicd_optimization
description: Datadog에서 CI/CD 파이프라인과 테스트 모음을 모니터링하고 문제를 해결하며 최적화하세요.
further_reading:
- link: https://www.datadoghq.com/blog/ci-cd-optimization/
  tag: 블로그
  text: Datadog CI/CD Optimization으로 더 빠르게 배포하고, 안정성을 개선하며, CI 비용 관리하기
- link: https://app.datadoghq.com/release-notes?category=Software%20Delivery
  tag: 릴리스 노트
  text: 최신 Software Delivery 릴리스를 확인하세요! (앱 로그인 필요)
title: CI/CD 최적화
---
CI/CD Optimization은 Datadog의 CI Visibility 및 Test Optimization 경험을 하나의 통합 인터페이스로 결합합니다. 파이프라인 실행부터 개별 테스트 실행까지 전체 CI/CD 생태계를 이해, 모니터링 및 개선할 수 있는 단일 공간을 제공합니다.

<div class="alert alert-info">CI/CD Optimization의 모든 페이지 상단에 있는 {{< ui >}}Switch Back{{< /ui >}}를 클릭하여 이전 UI로 돌아갈 수 있습니다. 새로운 경험을 다시 활성화하려면 {{< ui >}}Try It Now{{< /ui >}}을 클릭하세요.</div>

## 통합 CI/CD 경험 {#unified-cicd-experience}

이 섹션에서는 CI Visibility 및 Test Optimization의 필수 기능을 유지하는 CI/CD Optimization의 주요 기능에 대한 개요를 제공합니다.

### CI/CD 개요 {#cicd-overview}

CI/CD {{< ui >}}Overview{{< /ui >}} 페이지에서 주요 CI 신뢰성 및 성능 메트릭을 살펴보세요. 대시보드에는 시간 경과에 따른 변화를 추적하는 위젯, 개선 제안, 모니터 상태 개요가 포함되어 있습니다.

{{< img src="cicd_optimization/cicd_overview.png" alt="CI/CD 개요 대시보드" style="width:100%;" >}}

### 통합 탐색기 {#unified-explorer}

[CI/CD {{< ui >}}Explorer{{< /ui >}}][1]에서 파이프라인 실행 및 테스트 실행을 단일 보기로 탐색하세요. 파이프라인과 테스트 간에 전환하고 각 데이터 유형을 검색, 필터링 및 분석하세요. 다음과 같은 특정 집계 수준으로 결과를 좁히세요.

- **Pipelines**: 파이프라인, 스테이지, 작업, 단계 또는 명령
- **Tests**: 세션, 모듈, 테스트 모음 또는 테스트

{{< img src="cicd_optimization/explorer-2.png" alt="파이프라인 및 테스트 데이터 전환 기능이 있는 통합 탐색기" style="width:100%;" >}}

### 불안정한 테스트 관리 {#flaky-management}

[{{< ui >}}Flaky Management Overview{{< /ui >}}][2]에서 리포지토리 전반의 테스트 불안정성을 한눈에 파악하세요. 이 페이지는 추세 차트, 우선순위 지정 제안 및 설정을 검증하기 위한 도구를 제공합니다.

{{< img src="cicd_optimization/flaky_overview-2.png" alt="추세 차트 및 우선순위 제안이 포함된 불안정한 테스트 관리 개요" style="width:100%;" >}}

{{< ui >}}Flaky Management Explorer{{< /ui >}}에서 직접 불안정한 테스트를 추적하고 수정하세요. 불안정한 테스트의 추세를 확인하고, 문제가 있는 테스트를 식별하며, 테스트 신뢰성을 개선하기 위한 조치를 취할 수 있습니다.

{{< img src="cicd_optimization/flaky_management-2.png" alt="불안정한 테스트의 추세와 조치를 보여주는 불안정한 테스트 관리 인터페이스" style="width:100%;" >}}

### 지속적인 설정 흐름 {#continuous-setup-flow}

하나의 연속적인 안내 절차에 따라 리포지토리에 CI/CD Optimization을 설정하세요. [CI 공급자를 Datadog에 연결][3]한 후, 바로 다음 단계로 이동하여 모니터링할 [테스트 모음을 설정][4]하세요.

{{< img src="cicd_optimization/setup_flow.png" alt="CI 공급자 및 테스트 모음을 위한 연속 설정 흐름" style="width:90%;" >}}

## CI/CD Optimization 시작 {#get-started-with-cicd-optimization}

{{< whatsnext desc="CI/CD Optimization 시작:" >}}
    {{< nextlink href="/continuous_integration/" >}}CI Visibility{{< /nextlink >}}
    {{< nextlink href="/tests/" >}}Test Optimization{{< /nextlink >}}
    {{< nextlink href="/continuous_integration/explorer/" >}}탐색기{{< /nextlink >}}
    {{< nextlink href="/cicd/features/" >}}기능{{< /nextlink >}}
    {{< nextlink href="/monitors/types/ci/?tab=pipelines" >}}모니터{{< /nextlink >}}
    {{< nextlink href="/cicd/guides/" >}}가이드{{< /nextlink >}}
    {{< nextlink href="/cicd/troubleshooting/" >}}문제 해결{{< /nextlink >}}
{{< /whatsnext >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/continuous_integration/explorer/
[2]: /ko/tests/flaky_management/
[3]: /ko/continuous_integration/#set-up-ci-visibility
[4]: /ko/tests/setup/