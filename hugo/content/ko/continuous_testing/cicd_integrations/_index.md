---
aliases:
- /ko/synthetics/ci
- /ko/synthetics/cicd_testing
- /ko/synthetics/cicd_integrations
description: CI/CD 파이프라인에서 Continuous Testing 테스트를 온디맨드로 실행하거나 미리 정의된 간격으로 실행하세요.
further_reading:
- link: https://www.datadoghq.com/blog/datadog-synthetic-ci-cd-testing/
  tag: Blog
  text: CI/CD 파이프라인에 Datadog Synthetic 테스트 통합
- link: https://www.datadoghq.com/blog/shift-left-testing-best-practices/
  tag: Blog
  text: 시프트 레프트 테스트를 위한 모범 사례
- link: https://learn.datadoghq.com/courses/synthetic-tests-ci-cd-pipeline
  tag: 학습 센터
  text: CI/CD 파이프라인에서 Synthetic 테스트를 실행하는 방법
- link: /synthetics/api_tests/
  tag: Documentation
  text: API 테스트 구성 방법
- link: /synthetics/multistep
  tag: Documentation
  text: 다단계 API 테스트 구성 방법
- link: /synthetics/browser_tests/
  tag: 설명서
  text: 브라우저 테스트 구성 방법
title: Continuous Testing 및 CI/CD
---
<div class="alert alert-info">이 페이지에서는 지속적 통합(CI) 및 Continuous Delivery(CD) 파이프라인에서 Continuous Testing 테스트를 실행하는 방법을 설명합니다. CI/CD 메트릭과 데이터를 Datadog 대시보드로 가져오려면 <a href="/continuous_integration/" target="_blank">CI Visibility</a> 섹션을 참조하세요.</div>

{{< partial name="synthetics/access-token-enforcement.html" >}}

## Overview {#overview}

미리 정의된 간격으로 테스트를 실행하는 것 외에도 Datadog Synthetic 테스트를 재사용하고 `@datadog/datadog-ci` 패키지나 API를 사용하여 온디맨드로 실행할 수 있습니다. 지속적 통합(CI) 파이프라인에서 Datadog Continuous Testing 테스트를 실행하여 브랜치가 배포되어 프로덕션 환경의 애플리케이션을 중단시키는 것을 방지하세요.

Continuous Testing 및 CI/CD를 사용하여 Continuous Delivery(CD) 프로세스의 일부로도 테스트를 실행하고, 배포가 완료되거나 새 릴리스가 생성된 직후 프로덕션 환경의 애플리케이션 및 서비스 상태를 평가하세요. 사용자에게 영향을 줄 수 있는 잠재적인 회귀를 감지하고 중요한 테스트가 실패할 경우 자동으로 롤백을 트리거할 수 있습니다.

이 기능은 버그와 회귀를 프로세스 초기에 선제적으로 포착하여 프로덕션 환경의 문제를 해결하는 데 소요되는 시간을 줄여주며, 엔지니어링 팀이 긴급하지 않은 작업에 집중할 수 있도록 합니다. 

시작하려면 [Integrations](#integrations)를 참조하고 [API를 사용](#use-the-api)하거나 [오픈 소스 CLI 패키지](#use-the-cli)를 사용하세요. 

## Integrations {#integrations}

Continuous Testing 및 CI/CD를 사용하면 원하는 모든 CI 플랫폼 공급자에서 Continuous Testing 테스트를 실행할 수 있습니다. 다음 통합에 대한 정보:

{{< partial name="continuous_testing/ct-cicd-integrations.html" >}}

<br>

또는 [Datadog CI NPM 패키지 구성][3]에 대해 자세히 알아보세요.

## CLI 사용 {#use-the-cli}

[`@datadog/datadog-ci` 패키지][1]를 사용하면 CI/CD 파이프라인 내에서 직접 Continuous Testing 테스트를 실행할 수 있습니다. [`@datadog/datadog-ci` NPM 패키지][2]를 사용하려면 [구성][3]을 참조하세요.

태그로 검색하여 테스트를 트리거할 수 있습니다. 예를 들어, `"ci": "datadog-ci synthetics run-tests --config fileconfig.json -s 'tag:staging'"`를 사용하세요. 이 명령은 인수로 작동합니다. 구성 파일에는 이를 사용하지 마세요.

## API 사용 {#use-the-api}

Synthetics API 엔드포인트를 사용하면 스테이징 및 배포 수명 주기의 모든 스테이지에서 테스트를 시작할 수 있습니다. 예를 들어, 자동 롤백이 적용된 카나리 배포 후가 있습니다.

API 엔드포인트를 사용하여 새 배포가 회귀를 유발하지 않는지 빠르게 확인하세요. cURL 또는 지원되는 클라이언트를 통해 CI 내에서 사용하려면 [CI/CD 파이프라인에서 테스트 트리거하기][4] 및 [배치 세부 정보 가져오기][5] 엔드포인트를 참조하세요.

### CI/CD 파이프라인에서 테스트 트리거하기 {#trigger-tests-from-cicd-pipelines}

테스트 트리거 엔드포인트는 한 번의 요청으로 최대 100개의 테스트를 지원합니다.

* **엔드포인트**: `https://api.{{< region-param key="dd_site" >}}/api/v1/synthetics/tests/trigger/ci`
* **메서드**: `POST`
* **인수**: 트리거할 모든 테스트 목록과 해당 구성 재정의를 포함하는 JSON 객체입니다.

#### 요청 데이터 구조 {#request-data-structure}

```json
{
    "tests": [TEST_TO_TRIGGER, TEST_TO_TRIGGER, ...]
}
```

`TEST_TO_TRIGGER` 객체는 트리거하려는 테스트에 필요한 `public_id`와 선택적 구성 재정의로 구성됩니다. 각 필드에 대한 설명은 [테스트 구성][6]을 참조하세요.

테스트의 공개 식별자는 테스트 세부 정보 페이지의 URL에서 찾을 수 있는 테스트 식별자(예: `https://app.datadoghq.com/synthetics/details/abc-def-ghi`의 식별자는 `abc-def-ghi`)이거나 테스트 세부 정보 페이지의 전체 URL(예: `https://app.datadoghq.com/synthetics/details/abc-def-ghi`)입니다.

자세한 내용을 확인하려면 [Synthetics API 엔드포인트 문서][4]를 참조하세요.

### 배치 세부 정보 가져오기 {#get-details-of-batch}

배치 세부 정보 가져오기 엔드포인트는 CI/CD 파이프라인에서 트리거된 테스트 그룹(배치라고도 함)에 대한 결과를 검색합니다. 관련 CI 실행에 대한 `batch_id`을 제공해야 합니다.

* **엔드포인트**: `https://api.{{< region-param key="dd_site" >}}/api/v1/synthetics/ci/batch/{batch_id}`
* **메서드**: `GET`
* **매개변수**: 검사하려는 테스트 결과 배치에 대한 `batch_id`입니다.

자세한 내용을 확인하려면 [Synthetics API 엔드포인트 문서][5]를 참조하세요.

## Further Reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/datadog-ci
[2]: https://www.npmjs.com/package/@datadog/datadog-ci
[3]: /ko/continuous_testing/cicd_integrations/configuration
[4]: /ko/api/latest/synthetics/#trigger-tests-from-cicd-pipelines
[5]: /ko/api/latest/synthetics/#get-details-of-batch
[6]: /ko/continuous_testing/cicd_integrations/configuration#configure-tests