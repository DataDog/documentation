---
description: 모든 CI 작업이 실행되지 않을 때 상위 커밋의 커버리지 데이터를 재사용하여 모든 풀 요청에서 전체 커버리지가 정확하게 유지되도록
  합니다.
further_reading:
- link: /code_coverage
  tag: 설명서
  text: Code Coverage
- link: /code_coverage/setup
  tag: 설명서
  text: Code Coverage 설정
- link: /code_coverage/configuration
  tag: 설명서
  text: Code Coverage 구성
- link: /code_coverage/flags
  tag: 설명서
  text: 플래그로 커버리지 데이터 구성
title: Code Coverage Carryforward
---
## 개요 {#overview}

대규모 저장소에서는 CI 파이프라인이 풀 요청에서 변경된 파일과 관련된 테스트 작업의 하위 집합만 실행하는 경우가 많습니다. 예를 들어, 프론트엔드 코드만 수정하는 PR은 백엔드 단위 테스트와 통합 테스트를 건너뛸 수 있습니다. 이런 경우 커밋에 대해 일부 커버리지 보고서만 업로드되며, 건너뛴 작업의 데이터가 누락되어 전체 커버리지 메트릭이 하락합니다.

Carryforward는 이 문제를 해결합니다. 커밋에 대한 커버리지 보고서가 누락되면 Datadog은 상위 커밋에서 가장 최근의 일치하는 보고서를 재사용하여, 모든 CI 작업이 실행되었을 경우의 결과가 전체 커버리지에 반영되도록 합니다.

Carryforward는 [플래그][1] 수준에서 작동합니다. 대상 커밋에 업로드된 보고서가 없는 각 플래그에 대해 Datadog은 커밋의 상위 커밋을 살펴보고 해당 플래그로 태그가 지정된 최신 보고서를 재사용합니다.

{{< img src="code_coverage/carryforward_overview.png" alt="커밋 A에는 두 개의 업로드된 보고서가 있고, 커밋 B에는 하나의 업로드된 보고서와 커밋 A에서 이월된 하나의 보고서가 있음을 보여주는 다이어그램입니다." style="width:80%" >}}

## 전제 조건 {#prerequisites}

Carryforward는 [Code Coverage 플래그][1]를 기반으로 합니다. 이월을 활성화하기 전에 다음을 수행합니다.

- `datadog-ci coverage upload`에서 `--flags` 옵션을 사용하여 모든 커버리지 보고서에 하나 이상의 플래그로 태그를 지정합니다. [커버리지 보고서에 플래그 추가][2]를 참조하세요.
- CI 실행 전반에 걸쳐 일관된 플래그 세트를 사용합니다. 해당 테스트나 테스트된 코드가 변경될 때마다 동일한 플래그가 생성되어야 합니다. CI가 작업자 간에 테스트를 무작위로 분산하거나 실행할 때마다 다른 보고서 세트를 생성하는 경우, 이월 결과는 의미가 없습니다.

일관성 요구 사항을 충족하려면 커버리지 보고서당 하나의 CI 작업을 할당합니다. 예를 들어, 단위 테스트, 백엔드 통합 테스트, UI 테스트에 별도의 작업을 사용하고 각 작업이 보고서에 일관된 플래그로 태그를 지정하도록 합니다.

## 이월 활성화 {#enable-carryforward}

이월은 저장소 루트에 있는 `code-coverage.datadog.yml` 파일에서 구성됩니다.

### 모든 플래그에 대해 이월 활성화 {#enable-carryforward-for-all-flags}

저장소의 모든 플래그에 대해 이월을 활성화하려면 최상위 `carryforward` 필드를 `true` 값으로 설정합니다.

{{< code-block lang="yaml" filename="code-coverage.datadog.yml" >}}
schema-version: v1
carryforward: true
{{< /code-block >}}

### 특정 플래그에 대해 이월 활성화 {#enable-carryforward-for-specific-flags}

일부 플래그에 대해서만 이월을 활성화하려면 최상위 `carryforward` 필드를 설정하지 않거나 `false`로 두고 `flags` 맵을 사용하여 플래그별로 이월을 활성화합니다.

{{< code-block lang="yaml" filename="code-coverage.datadog.yml" >}}
schema-version: v1
flags:
  unit-tests:
    carryforward: true
  integration-tests:
    carryforward: true
{{< /code-block >}}

### 특정 플래그에 대해 이월 비활성화 {#disable-carryforward-for-specific-flags}

저장소 수준에서 이월이 활성화된 경우 개별 플래그에 대해 이를 비활성화할 수 있습니다. 이는 불안정한 테스트 제품군이나 상위 커밋의 데이터를 재사용하는 것이 적절하지 않은 보고서 유형에 유용합니다.

{{< code-block lang="yaml" filename="code-coverage.datadog.yml" >}}
schema-version: v1
carryforward: true
flags:
  nightly-tests:
    carryforward: false
{{< /code-block >}}

이 예에서 이월은 `nightly-tests` 외의 모든 플래그에 적용됩니다.

## 이월 작동 방식 {#how-carryforward-works}

이월이 활성화된 저장소에 새 커밋이 푸시되면 Datadog은 다음 단계를 따릅니다.

1. 커밋의 상위 커밋을 역추적합니다.
2. 이월이 활성화된 모든 플래그에 대해 해당 플래그로 태그가 지정된 가장 최근 보고서를 찾습니다.
3. 해당 플래그에 대한 새 보고서가 업로드될 때까지 새 커밋에 상위 커밋의 해당 보고서에서 가져온 커버리지 데이터를 재사용합니다.

이월된 데이터는 새 커밋의 동일한 플래그에 대해 실제 보고서가 업로드되는 즉시 자동으로 대체됩니다. 커밋의 병합된 총 커버리지는 항상 다음의 조합을 반영합니다.

- 해당 커밋에 새로 업로드된 보고서
- 새 보고서가 업로드되지 않은 플래그에 대해 이월된 보고서

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/code_coverage/flags
[2]: /ko/code_coverage/flags#add-flags-to-coverage-reports