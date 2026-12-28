---
aliases:
- /ko/synthetics/cicd_integrations/jenkins
description: CI/CD 파이프라인에서 Continuous Testing 테스트를 실행하도록 Jenkins 인스턴스를 구성합니다.
further_reading:
- link: https://www.datadoghq.com/blog/jenkins-testing/
  tag: Blog
  text: Jenkins 파이프라인에서 Datadog Synthetic 테스트 실행
- link: /continuous_integration/setup_pipelines/jenkins/
  tag: Documentation
  text: Jenkins 파이프라인에서 추적 설정
title: Jenkins
---
## Overview {#overview}

Jenkins 환경에 Continuous Testing 테스트를 추가합니다.

Datadog은 SRE 및 Infrastructure 팀과 논의하여 기존 Jenkins 아키텍처를 모델링하고 비즈니스 요구 사항에 맞는 설치를 사용자 지정할 수 있는 솔루션을 결정할 것을 권장합니다.

## 설정 {#setup}

Jenkins 환경에서 Docker를 사용하려면 [파이프라인과 Docker 사용][1]을 참조하세요.

### 전제 조건 {#prerequisites}

* Node.js v10.24.1+
* [Config File Provider][2]를 통해 Jenkins 인스턴스에 업로드된 전역 JSON 구성 파일입니다. Synthetics 테스트 설정을 위한 전역 속성을 정의하려면 이 파일이 필요합니다.

환경 변수를 전역 구성 파일 내에 직접 저장하거나 [자격 증명을 사용][3]할 수 있습니다. 테스트 구성에 대한 자세한 내용은 [테스트 구성][4]을 참조하세요.

이 페이지의 예제는 `datadog-access-token`라는 이름의 Jenkins 자격 증명에서 [Service Access Token][6]을 읽어 `DD_ACCESS_TOKEN` 환경 변수로 노출합니다. 이 기능을 사용하려면 `datadog-ci` v5.29.0 이상이 필요합니다. 이전 버전의 경우 대신 `DATADOG_APP_KEY`에 액세스 토큰을 설정합니다.

{{< partial name="synthetics/access-token-enforcement.html" >}}

### `@datadog/datadog-ci` 패키지 실행 {#run-the-datadogdatadog-ci-package}

Jenkins Node.js 플러그인을 사용하여 Jenkins 환경 내에서 Node.js 및 npm 패키지를 설치하고 실행합니다.

기존 Datadog-Jenkins 통합에 대한 자세한 내용은 [Jenkins 파이프라인에서 추적 설정][5]을 참조하세요.

### Node.js 설치 추가 {#add-a-nodejs-installation}

전역 Jenkins {{< ui >}}Configuration{{< /ui >}} 패널로 이동하여 {{< ui >}}Node.js{{< /ui >}} 설치를 추가합니다.

{{< img src="synthetics/cicd_integrations/jenkins/nodejs-installation.png" alt="Jenkins의 Node.js 설치" style="width:80%;">}}

모든 관련 Node.js 설치에 `@datadog/datadog-ci`을 전역적으로 설치합니다.

#### 태그 {#tags}

Jenkins 선언적 파이프라인에서 태그와 함께 Continuous Testing 테스트를 실행하려면 다음과 같이 합니다.

{{< code-block lang="groovy" disable_copy="false" collapsible="true" >}}
pipeline {
   agent any
   stages {
       stage('Run e2e tests') {
           steps {
               withCredentials([string(credentialsId: 'datadog-access-token', variable: 'DD_ACCESS_TOKEN')]) {
                   nodejs(nodeJSInstallationName: 'Node 10.24.x') {
                       configFileProvider(
                           [configFile(fileId: 'config-file-id', variable: 'DATADOG_CI_CONFIG')]) {
                           sh 'datadog-ci synthetics run-tests -s "tag:e2e" --config $DATADOG_CI_CONFIG'
                       }
                   }
               }
           }
       }
   }
{{< /code-block >}}

#### 사용자 지정 테스트 파일 {#custom-test-file}

Jenkins 선언적 파이프라인에서 사용자 지정 테스트 파일과 함께 Continuous Testing 테스트를 실행하려면 다음과 같이 합니다.

{{< code-block lang="groovy" disable_copy="false" collapsible="true" >}}
pipeline {
   agent any
   stages {
       stage('Run e2e tests') {
           steps {
               withCredentials([string(credentialsId: 'datadog-access-token', variable: 'DD_ACCESS_TOKEN')]) {
                   nodejs(nodeJSInstallationName: 'Node 10.24.x') {
                       configFileProvider(
                           [configFile(fileId: 'config-file-id', variable: 'DATADOG_CI_CONFIG'), configFile(fileId: 'test-file-id', variable: 'DATADOG_CI_TEST_FILE')]) {
                           sh 'datadog-ci synthetics run-tests -f $DATADOG_CI_TEST_FILE --config $DATADOG_CI_CONFIG'
                       }
                   }
               }
           }
       }
   }
}
{{< /code-block >}}

다음과 같은 출력이 표시됩니다.

{{< img src="synthetics/cicd_integrations/jenkins/example-test-run.png" alt="Jenkins의 테스트 실행 예시" style="width:80%;">}}

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.jenkins.io/doc/book/pipeline/docker/#using-docker-with-pipeline
[2]: https://plugins.jenkins.io/config-file-provider/
[3]: https://www.jenkins.io/doc/book/using/using-credentials/#adding-new-global-credentials
[4]: /ko/continuous_testing/cicd_integrations/configuration#configure-tests
[5]: /ko/continuous_integration/pipelines/jenkins/
[6]: /ko/account_management/service-access-tokens/