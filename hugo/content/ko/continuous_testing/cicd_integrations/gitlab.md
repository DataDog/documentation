---
aliases:
- /ko/synthetics/cicd_integrations/gitlab
description: CI/CD 파이프라인에서 Continuous Testing 테스트를 실행하도록 GitLab 인스턴스를 구성합니다.
further_reading:
- link: https://www.datadoghq.com/blog/monitor-ci-pipelines/
  tag: Blog
  text: GitLab 파이프라인에서 Datadog Synthetic 테스트 실행
- link: /continuous_integration/pipelines/gitlab/
  tag: Documentation
  text: GitLab 파이프라인에서 추적 설정
title: GitLab
---
## Overview {#overview}

[GitLab][1] 파이프라인에서 Continuous Testing 테스트를 실행하고, 배포를 차단하고, 롤백을 트리거하여 필수 비즈니스 워크플로가 예상대로 작동할 때 코드가 프로덕션에 추가되도록 합니다.

Continuous Testing 테스트를 [GitLab 파이프라인][2]과 통합하려면 [datadog-ci npm 패키지][3]를 사용할 수 있습니다.

## 설정 {#setup}

시작하려면 다음 단계를 따르세요.

1. 서비스 계정에 대한 [서비스 액세스 토큰][5]을 생성하고 이를 GitLab 프로젝트의 마스킹된 `DD_ACCESS_TOKEN` 변수로 추가합니다.
2. GitLab 러너에 Node.js 버전 10.24.1 이상이 설치되어 있는지 확인합니다.

이 페이지의 예시에서는 `--accessToken` 플래그를 사용하며, 이 플래그를 사용하려면 `datadog-ci` v5.29.0 이상이 필요합니다. 이전 버전의 경우 `--appKey`을 사용하여 애플리케이션 키 대신 액세스 토큰을 전달합니다.

{{< partial name="synthetics/access-token-enforcement.html" >}}

자세한 내용은 [CI/CD Integrations 구성][4]을 참조하세요.

## 간단한 구성 {#simple-configuration}

### 테스트 ID를 사용하여 테스트 실행 {#run-tests-using-test-ids}

{{< code-block lang="yaml" >}}
stages:
  - test
synthetic-tests:
  stage: test
  script:
    - npm install -g @datadog/datadog-ci
    - datadog-ci synthetics run-tests --accessToken "$DD_ACCESS_TOKEN" --public-id xtf-w5p-z5n --public-id eif-van-tu7
{{< /code-block >}}

### 태그를 사용하여 테스트 실행 {#run-tests-using-tags}

{{< code-block lang="yaml" >}}
stages:
  - test
synthetic-tests:
  stage: test
  script:
    - npm install -g @datadog/datadog-ci
    - datadog-ci synthetics run-tests --accessToken "$DD_ACCESS_TOKEN" -s 'tag:e2e-tests'
{{< /code-block >}}

### 변수 재정의를 사용하여 테스트 실행 {#run-tests-using-variable-overrides}

CI/CD 환경에 따라 다른 테스트 사용자나 데이터가 있는 경우 `-v` 명령을 사용하여 이러한 변수를 재정의할 수 있습니다. 자세한 내용은 `datadog-ci` NPM 패키지의 [Synthetics 명령](https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-synthetics)을 참조하세요.

{{< code-block lang="yaml" >}}
stages:
  - test
synthetic-tests:
  stage: test
  script:
    - npm install -g @datadog/datadog-ci
    - datadog-ci synthetics run-tests --accessToken "$DD_ACCESS_TOKEN" -s 'tag:e2e-tests' -v PASSWORD="$PASSWORD"
{{< /code-block >}}

## 고급 구성 {#advanced-configuration}

### 사용자 지정 구성 파일을 사용하여 테스트 실행 {#run-tests-using-a-custom-configuration-file}

파이프라인 저장소에 사용자 지정 `config.json` 파일을 추가하고 파이프라인 구성에서 해당 파일에 액세스합니다.

{{< code-block lang="yaml" >}}
stages:
  - test
synthetic-tests:
  stage: test
  script:
    - npm install -g @datadog/datadog-ci
    - datadog-ci synthetics run-tests --accessToken "$DD_ACCESS_TOKEN" --config synthetics_global.json -f synthetic_test.json
{{< /code-block >}}

### 테스트 출력 {#test-output}

이 예시는 파이프라인이 구성 파일을 식별하고 테스트를 실행 중임을 보여줍니다.

{{< img src="synthetics/cicd_integrations/gitlab/synthetic_test_run.png" alt="GitLab에서 실행 중인 Synthetic 테스트" style="width:100%;" >}}

GitLab에서 성공한 테스트의 출력은 다음과 같습니다.

{{< img src="synthetics/cicd_integrations/gitlab/successful_test_run.png" alt="GitLab 파이프라인에서의 성공적인 Synthetic 테스트 실행 결과" style="width:100%;" >}}


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/integrations/gitlab/
[2]: https://docs.gitlab.com/ee/ci/pipelines/
[3]: https://www.npmjs.com/package/@datadog/datadog-ci
[4]: /ko/synthetics/cicd_integrations/configuration
[5]: /ko/account_management/service-access-tokens/