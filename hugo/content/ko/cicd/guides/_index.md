---
aliases:
- /ko/continuous_integration/guides/
- /ko/tests/guides/
cascade:
  algolia:
    category: Guide
    rank: 20
    subcategory: CI/CD Optimization Guides
disable_toc: true
private: true
title: CI/CD 최적화 가이드
---
이 섹션에는 CI 파이프라인 및 테스트 최적화를 위한 가이드가 포함되어 있습니다. 이 가이드는 배경 지식, 고급 사용 사례를 위한 단계 또는 특정 시나리오를 위한 워크플로우를 제공합니다.

## CI Pipeline Visibility 가이드 {#ci-pipeline-visibility-guides}

{{< whatsnext desc=" " >}}
    {{< nextlink href="/continuous_integration/guides/ingestion_control" >}}Ingestion Control에 필요한 제외 필터 생성하기{{< /nextlink >}}
    {{< nextlink href="/continuous_integration/guides/pipeline_data_model" >}}파이프라인 데이터 모델 및 실행 유형 이해하기{{< /nextlink >}}
    {{< nextlink href="/continuous_integration/guides/infrastructure_metrics_with_gitlab" >}}Datadog에서 GitLab 작업으로 인프라 메트릭 상호 연관시키기{{< /nextlink >}}
    {{< nextlink href="/account_management/billing/ci_visibility/" >}}CI Visibility 청구 고려 사항{{< /nextlink >}}
    {{< nextlink href="/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/" >}}임계 경로상의 CI 작업 식별을 통한 파이프라인 소요 시간 단축{{< /nextlink >}}
    {{< nextlink href="/continuous_integration/guides/use_ci_jobs_failure_analysis/" >}}Logs Analysis를 통한 실패한 CI 작업의 근본 원인 식별{{< /nextlink >}}
    {{< nextlink href="/continuous_integration/guides/track_reusable_workflows/" >}}사용자 지정 태그로 GitHub 재사용 가능한 워크플로 사용량 추적하기{{< /nextlink >}}
{{< /whatsnext >}}

## Test Optimization 가이드 {#test-optimization-guides}

{{< whatsnext desc=" " >}}
    {{< nextlink href="/tests/guides/add_custom_measures" >}}테스트에 사용자 지정 측정값 추가{{< /nextlink >}}
    {{< nextlink href="/tests/guides/setup_new_flaky_pr_gate" >}}신규 불안정한 테스트 PR 게이트 설정{{< /nextlink >}}
    {{< nextlink href="/tests/guides/validate_optimizations" >}}최적화 검증{{< /nextlink >}}
    {{< nextlink href="/continuous_testing/guide/view-continuous-testing-test-runs-in-test-optimization" >}}Test Optimization에서 Continuous Testing 테스트 실행 조회{{< /nextlink >}}
{{< /whatsnext >}}