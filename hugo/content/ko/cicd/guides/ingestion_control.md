---
aliases:
- /ko/continuous_integration/guides/ingestion_control/
description: CI Visibility에서 특정 이벤트를 처리하지 않도록 제외할 조건을 정의하는 방법을 알아보세요.
further_reading:
- link: https://www.datadoghq.com/blog/streamline-ci-testing-with-datadog-intelligent-test-runner/
  tag: 블로그
  text: Datadog Test Impact Analysis로 CI 테스트 간소화
- link: /continuous_integration/pipelines
  tag: 설명서
  text: Pipeline Visibility에 대해 알아보기
title: CI Visibility에 대한 Ingestion Control 설정
---
## 개요 {#overview}

제외 필터를 사용하면 하나 이상의 조건을 정의하여 특정 이벤트가 Datadog에서 처리되지 않도록 제외할 수 있으므로 CI Visibility 예산을 세밀하게 제어할 수 있습니다.

### 호환성 {#compatibility}
필터는 Pipeline Visibility에서 사용할 수 있습니다.

## 제외 필터 추가 {#adding-an-exclusion-filter}
Pipeline Visibility를 설정하는 데 제외 필터는 필요하지 않습니다. 기본적으로 모든 데이터는 수집 및 처리됩니다.

조직에 대한 필터를 생성하려면 사용자 계정에 `ci_ingestion_control_write` [권한][1]이 있어야 합니다.

1. Datadog에서 [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Ingestion{{< /ui >}}][6]을 엽니다.
2. {{< ui >}}Add an Exclusion Filter{{< /ui >}}을 선택합니다.

{{< img src="ci/add-ci-exclusion-filter.png" alt="Add an Exclusion Filter 버튼" style="width:90%;">}}

3. 필터의 이름을 지정하고 쿼리를 정의합니다. 쿼리를 정의하면 입력 필드 위의 미리보기에 쿼리와 일치하는 수집된 데이터가 표시됩니다. 필터가 생성되고 활성화되면 미리보기에 표시된 것과 같은 이벤트가 수집에서 제외됩니다.

{{< img src="ci/exclusion-filter-pipeline.png" alt="특정 파이프라인에 대한 제외 필터 생성" style="width:100%;">}}

필터를 추가하면 이 페이지의 각 행에 다음이 표시됩니다.
- {{< ui >}}Filter name{{< /ui >}} - 필터의 이름
- {{< ui >}}Exclusion query{{< /ui >}} - 해당 필터에 대해 정의된 쿼리
- 토글을 사용해 [필터 활성화/비활성화](#enabling-and-disabling-filters) - 새로 생성된 필터는 기본적으로 켜져 있습니다.

하나 이상의 필터와 일치하는 모든 스팬은 Datadog에서 수집되거나 처리되지 않습니다.

## 제외 필터에 대한 쿼리 정의 {#defining-queries-for-an-exclusion-filter}
필터는 쿼리 편집기 인터페이스를 통해 유연하게 정의됩니다. [태그][3]와 속성을 사용하여 필터를 만드세요.

### 제외 필터 예시 {#example-exclusion-filters}
다음은 제외 필터를 사용하여 CI Visibility 사용량 및 청구 비용을 최적화하는 방법에 대한 예시입니다.

#### git 작성자 이메일 주소별 필터링 {#filter-by-git-author-email-address}
git 작성자 이메일 주소(`@git.commit.author.email`)로 필터를 정의하여 하나 이상의 특정 커밋 작성자가 모니터링되지 않도록 제외할 수 있습니다. 아래 스크린샷은 이 특정 git 작성자 이메일의 커밋과 관련된 모든 스팬이 수집되지 않는 필터를 보여줍니다.

{{< img src="ci/exclusion-filter-email.png" alt="이메일 주소에 대한 Ingestion Control 제외 필터" style="width:100%;">}}

#### git 작성자 이메일 도메인별 필터링 {#filter-by-git-author-email-domain}
이메일 도메인별로 여러 커밋 작성자를 한 번에 제외할 수도 있습니다(예: 모니터링되는 저장소에 커밋하는 외부 기여자를 제외하려는 경우). 아래 스크린샷은 쿼리의 도메인과 일치하지 않는 이메일 주소 도메인의 커밋과 관련된 모든 스팬이 수집되지 않는 필터를 보여줍니다.

{{< img src="ci/exclusion-filter-domain.png" alt="이메일 도메인에 대한 Ingestion Control 제외 필터" style="width:100%;">}}

#### 저장소별 필터링 {#filter-by-repository}
저장소 이름(`@git.repository.name`) 또는 ID(`@git.repository.id`)로 필터를 정의하여 특정 저장소(예: 내부 테스트 저장소)가 모니터링되지 않도록 제외할 수 있습니다. 아래 스크린샷은 이 저장소에 대한 커밋과 관련된 모든 스팬이 수집되지 않는 필터를 보여줍니다.

{{< img src="ci/exclusion-filter-repo.png" alt="저장소에 대한 Ingestion Control 제외 필터" style="width:100%;">}}

## 제외 필터 업데이트 {#updating-exclusion-filters}
제외 필터는 `ci_ingestion_control_write` [권한][4]을 가진 사용자가 활성화/비활성화, 업데이트 및 삭제할 수 있습니다. 이 필터는 조직 수준에서 적용됩니다. Datadog [Audit Trail][5]을 사용하여 누가 제외 필터를 수정했는지에 대한 자세한 정보를 확인할 수 있습니다.

### 필터 활성화 및 비활성화 {#enabling-and-disabling-filters}
각 필터 오른쪽에 있는 토글을 사용하여 언제든지 필터를 활성화하거나 비활성화할 수 있습니다. 새로 생성된 필터는 기본적으로 활성화되어 있습니다.

**참고**: 대부분의 경우 필터는 활성화된 후 <1초(p95) 이내에 수집된 데이터에 적용됩니다. 그러나 활성화된 필터가 적용되기까지 최대 몇 분 정도 걸릴 수 있습니다.

### 필터 업데이트 {#updating-filters}
[{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Ingestion{{< /ui >}}][6] 페이지에서 언제든지 필터 이름을 변경하거나 제외 필터에 대한 쿼리를 수정할 수 있습니다.

{{< img src="ci/exclusion-filter-edit.png" alt="Ingestion Control 제외 필터 편집 버튼" style="width:90%;">}}

### 필터 삭제 {#deleting-filters}
삭제 아이콘을 클릭하여 필터를 삭제할 수 있습니다.

{{< img src="ci/exclusion-filter-delete.png" alt="Ingestion Control 제외 필터 삭제 버튼" style="width:90%;">}}

## 추가 자료 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/rbac/permissions/#ci-visibility
[3]: /ko/getting_started/tagging/
[4]: /ko/account_management/rbac/permissions/#ci-visibility
[5]: /ko/account_management/audit_trail/events/#ci-visibility-events
[6]: https://app.datadoghq.com/ci/settings/ci-cd/ingestion