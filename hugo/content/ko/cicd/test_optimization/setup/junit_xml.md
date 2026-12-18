---
aliases:
- /ko/continuous_integration/setup_tests/junit_upload
- /ko/continuous_integration/tests/junit_upload
- /ko/continuous_integration/tests/setup/junit_xml
- /ko/tests/setup/junit_xml/
code_lang: junit_xml
code_lang_weight: 70
further_reading:
- link: /continuous_integration/tests
  tag: 설명서
  text: 테스트 결과 및 성능 확인
- link: /tests/troubleshooting/
  tag: 설명서
  text: Test Optimization 문제 해결
title: JUnit 테스트 보고서 파일의 Datadog 업로드
type: multi-code-lang
---
<div class="alert alert-danger">
  <strong>참고</strong>: Datadog은 JUnit XML 파일 업로드보다 테스트의 네이티브 계측을 권장합니다.
  네이티브 계측은 더 정확한 시간 결과를 제공하고, 통합 테스트에서 분산 트레이스를 지원하며,
  JUnit XML 업로드로는 사용할 수 없는 다른 기능을 지원하기 때문입니다.
  자세한 내용은 <a href="/continuous_integration/tests/#supported-features">지원되는 기능</a> 표를 참조하세요.
</div>

## 개요 {#overview}

JUnit 테스트 보고서 파일은 테스트 및 테스트 스위트 이름, 통과 또는 실패 상태, 실행 시간, 때로는 오류 로그와 같은 테스트 실행 정보가 포함된 XML 파일입니다. [JUnit][1] 테스트 프레임워크에서 도입되었지만, 다른 많은 인기 프레임워크도 이 형식을 사용하여 결과를 출력할 수 있습니다.

테스트 프레임워크가 JUnit XML 테스트 보고서를 생성할 수 있는 경우, 이를 Datadog SDK를 사용하여 [테스트를 네이티브로 계측][2]하는 것에 대한 가벼운 대안으로 사용할 수 있습니다. JUnit XML 보고서에서 가져온 테스트 결과는 트레이서가 보고한 테스트 데이터와 함께 표시됩니다.

## 호환성 {#compatibility}

지원되는 Datadog SDK:

| Datadog 라이브러리 | 버전 |
|---|---|
| `datadog-ci` | >= 2.17.0 |

## Datadog CI CLI 설치 {#installing-the-datadog-ci-cli}

`npm`을 사용하여 [`datadog-ci`][3] CLI를 전역으로 설치합니다.

{{< code-block lang="shell" >}}
npm install -g @datadog/datadog-ci
{{< /code-block >}}


### 독립형 바이너리 {#standalone-binary}

CI에서 Node.js를 설치하는 것이 문제라면 [Datadog CI 릴리스][4]와 함께 독립형 바이너리가 제공됩니다. _linux-x64_, _linux-arm64_, _darwin-x64_, _darwin-arm64_ (MacOS) 및 _win-x64_ (Windows)만 지원됩니다. 설치하려면 터미널에서 다음을 실행하세요.

{{< tabs >}}
{{% tab "Linux" %}}
{{< code-block lang="shell" >}}
curl -L --fail "https://github.com/DataDog/datadog-ci/releases/latest/download/datadog-ci_linux-x64" --output "/usr/local/bin/datadog-ci" && chmod +x /usr/local/bin/datadog-ci
{{< /code-block >}}

그런 다음 `datadog-ci`를 사용하여 원하는 명령을 실행하세요.
{{< code-block lang="shell" >}}
datadog-ci version
{{< /code-block >}}

{{% /tab %}}

{{% tab "macOS" %}}
{{< code-block lang="shell" >}}
curl -L --fail "https://github.com/DataDog/datadog-ci/releases/latest/download/datadog-ci_darwin-x64" --output "/usr/local/bin/datadog-ci" && chmod +x /usr/local/bin/datadog-ci
{{< /code-block >}}

그런 다음 `datadog-ci`를 사용하여 원하는 명령을 실행하세요.
{{< code-block lang="shell" >}}
datadog-ci version
{{< /code-block >}}

{{% /tab %}}

{{% tab "Windows" %}}
{{< code-block lang="powershell" >}}
Invoke-WebRequest -Uri "https://github.com/DataDog/datadog-ci/releases/latest/download/datadog-ci_win-x64" -OutFile "datadog-ci.exe"
{{< /code-block >}}

그런 다음 `Start-Process -FilePath "datadog-ci.exe"`를 사용하여 원하는 명령을 실행하세요.
{{< code-block lang="powershell" >}}
Start-Process -FilePath "./datadog-ci.exe" -ArgumentList version
{{< /code-block >}}

{{% /tab %}}

{{< /tabs >}}

## 테스트 보고서 업로드 {#uploading-test-reports}

JUnit XML 테스트 보고서를 Datadog에 업로드하려면 `--service` 매개변수로 테스트한 서비스 또는 라이브러리의 이름을 지정하고 XML 보고서 파일이나 해당 파일이 포함된 디렉터리의 파일 경로를 하나 이상 지정하여 다음 명령을 실행합니다.

{{< code-block lang="shell" >}}
datadog-ci junit upload --service <service_name> <path> [<path> ...]
{{< /code-block >}}

`DATADOG_API_KEY` 환경 변수에 유효한 [Datadog API 키][5]를 지정하고, `DD_ENV` 환경 변수에 테스트가 실행된 환경(예: 개발자 워크스테이션에서 결과를 업로드할 때는 `local`, CI 공급자에서 업로드할 때는 `ci`)을 지정합니다. 예를 들면 다음과 같습니다.

<pre>
<code>
DD_ENV=ci DATADOG_API_KEY=&lt;api_key&gt; DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci junit upload \
  --service my-api-service \
  unit-tests/junit-reports e2e-tests/single-report.xml
</code>
</pre>

<div class="alert alert-danger">테스트가 실패한 경우에도 CI에서 이 명령이 실행되도록 하세요. 일반적으로 테스트가 실패하면 CI 작업은 실행을 중단하며, 업로드 명령은 실행되지 않습니다.</div>

{{< tabs >}}

{{% tab "GitHub Actions" %}}
[상태 확인 함수][1]를 사용합니다.

{{< code-block lang="yaml" >}}
steps:
  - name: Run tests
    run: ./run-tests.sh
  - name: Upload test results to Datadog
    if: always()
    run: datadog-ci junit upload --service service_name ./junit.xml
{{< /code-block >}}

[1]: https://docs.github.com/en/actions/learn-github-actions/expressions#always
{{% /tab %}}

{{% tab "GitLab" %}}
[`after_script` 섹션][1]을 사용합니다.

{{< code-block lang="yaml" >}}
test:
  stage: test
  script:
    - ./run-tests.sh
  after_script:
    - datadog-ci junit upload --service service_name ./junit.xml
{{< /code-block >}}

[1]: https://docs.gitlab.com/ee/ci/yaml/#after_script
{{% /tab %}}

{{% tab "Jenkins" %}}
[`post` 섹션][1]을 사용합니다.

{{< code-block lang="groovy" >}}
pipeline {
  agent any
  stages {
    stage('Run tests') {
      steps {
        sh './run-tests.sh'
      }
      post {
        always {
          sh 'datadog-ci junit upload --service service_name ./junit.xml'
        }
      }
    }
  }
}
{{< /code-block >}}

[1]: https://www.jenkins.io/doc/book/pipeline/syntax/#post
{{% /tab %}}

{{% tab "Bash" %}}
CI 시스템에서 서브셸을 허용하는 경우:

{{< code-block lang="shell" >}}
$(./run-tests.sh); export tests_exit_code=$?
datadog-ci junit upload --service service_name ./junit.xml
if [ $tests_exit_code -ne 0 ]; then exit $tests_exit_code; fi
{{< /code-block >}}

{{% /tab %}}

{{% tab "CircleCI" %}}
[`when` 속성][1]을 사용합니다.

{{< code-block lang="yaml" >}}
steps:
  - run:
      name: Run tests
      command: ./run-tests.sh
  - run:
      name: Upload test results to Datadog
      when: always
      run: datadog-ci junit upload --service service_name ./junit.xml
{{< /code-block >}}

[1]: https://circleci.com/docs/configuration-reference/#the-when-attribute
{{% /tab %}}

{{< /tabs >}}

250 MiB보다 큰 보고서는 완전히 처리되지 않을 수 있으며, 이로 인해 테스트나 로그가 누락될 수 있습니다. 최상의 환경을 위해 보고서 크기가 250 MiB 미만인지 확인하세요.

## 구성 설정 {#configuration-settings}

`datadog-ci junit upload` 명령을 사용할 때 사용 가능한 전체 옵션 목록입니다.

`--service` (필수)
: 테스트 중인 서비스 또는 라이브러리의 이름입니다.<br/>
**환경 변수**: `DD_SERVICE`<br/>
**예시**: `my-api-service`

`--env`
: 테스트가 실행된 환경입니다.<br/>
**환경 변수**: `DD_ENV`<br/>
**예시**: `ci`

`--tags`
: 모든 테스트에 첨부할 `key:value` 형식의 키-값 쌍입니다(`--tags` 매개변수는 여러 번 지정할 수 있습니다). `DD_TAGS`을 사용하여 태그를 지정할 때는 쉼표로 구분합니다(예: `team:backend,priority:high`).<br/>
**환경 변수**: `DD_TAGS`<br/>
**기본값**: (없음)<br/>
**예시**: `team:backend`<br/>
**참고**: `--tags`을 사용하여 지정한 태그와 `DD_TAGS` 환경 변수로 지정한 태그가 병합됩니다. `--tags`와 `DD_TAGS` 모두에 동일한 키가 나타나면 환경 변수 `DD_TAGS`의 값이 우선합니다.

`--measures`
: 모든 테스트에 첨부할 `key:number` 형식의 숫자 키-값 쌍입니다(`--measures` 매개변수는 여러 번 지정할 수 있습니다). `DD_MEASURES`을 사용하여 측정값을 지정할 때는 쉼표로 구분합니다(예: `memory_allocations:13,test_importance:2`).<br/>
**환경 변수**: `DD_MEASURES`<br/>
**기본값**: (없음)<br/>
**Example**: `memory_allocations:13`<br/>
**참고**: `--measures`를 사용하여 지정한 측정값과 `DD_MEASURES` 환경 변수로 지정한 측정값이 병합됩니다. `--measures`와 `DD_MEASURES` 모두에 동일한 키가 나타나면 환경 변수 `DD_MEASURES`의 값이 우선합니다.

`--report-tags`
: `key:value` 형식의 키-값 쌍. `--tags` 매개변수와 유사하게 작동하지만, 이 태그들은 세션 수준에서만 적용되며 환경 변수 `DD_TAGS`<br/>와는 **병합되지** 않습니다.
**기본값**: (없음)<br/>
**예시**: `test.code_coverage.enabled:true`<br/>

`--report-measures`
: `key:123` 형식의 키-값 쌍. `--measures` 매개변수와 유사하게 작동하지만, 이 태그들은 세션 수준에서만 적용되며 환경 변수 `DD_MEASURES`<br/>와는 **병합되지** 않습니다.
**기본값**: (없음)<br/>
**예시**: `test.code_coverage.lines_pct:82`<br/>

`--xpath-tag`
: `key=expression` 형식의 키 및 xpath 표현식. 파일 내 테스트에 대한 태그를 사용자 지정하는 방법을 제공합니다(`--xpath-tag` 매개변수는 여러 번 지정할 수 있습니다).<br/>
지원되는 표현식에 대한 자세한 내용은 [XPath 표현식으로 메타데이터 제공](#providing-metadata-with-xpath-expressions)을 참조하세요.<br/>
**기본값**: (없음)<br/>
**예시**: `test.suite=/testcase/@classname`<br/>
**참고**: `--xpath-tag`을 사용하여 지정한 태그와 `--tags` 또는 `DD_TAGS` 환경 변수로 지정한 태그가 병합됩니다. xpath-tag는 각 테스트마다 값이 일반적으로 다르기 때문에 가장 높은 우선순위를 갖습니다.

`--logs`
: XML 보고서의 콘텐츠를 [로그][6]로 전달하도록 활성화합니다. `<system-out>`, `<system-err>` 및 `<failure>` 내부의 콘텐츠는 로그로 수집됩니다. `<testcase>` 내부 요소의 로그는 자동으로 테스트에 연결됩니다.<br/>
**환경 변수**: `DD_CIVISIBILITY_LOGS_ENABLED`<br/>
**기본값**: `false`<br/>
**참고**: 로그는 Test Optimization과 별도로 청구됩니다.

`--max-concurrency`
: API에 대한 동시 업로드 수입니다.<br/>
**기본값**: `20`

`--dry-run`
: 실제로 Datadog에 파일을 업로드하지 않고 명령을 실행합니다. 다른 모든 검사가 수행됩니다.<br/>
**기본값**: `false`

`--skip-git-metadata-upload`
: git 메타데이터 업로드를 건너뛰는 데 사용되는 부울 플래그입니다.<br/>
**기본값**: `false`<br/>

`--git-repository-url`
: git 메타데이터를 검색할 리포지토리 URL입니다. 전달되지 않으면 로컬 git 리포지토리에서 URL을 가져옵니다.<br/>
**기본값**: 로컬 git 리포지토리<br/>
**예시**: `git@github.com:DataDog/documentation.git`<br/>

`--verbose`
: 명령 출력에 추가적인 상세 정보를 추가하는 데 사용되는 플래그<br/>
**기본값**: `false`<br/>

위치 인수
: JUnit XML 보고서가 위치한 파일 경로 또는 디렉터리입니다. 디렉터리를 전달하면 CLI는 해당 디렉터리 내의 모든 `.xml` 파일을 찾습니다.

`service` 및 `env` 예약 태그에 대한 자세한 내용은 [Unified Service Tagging][7]을 참조하세요.

다음 환경 변수가 지원됩니다.

`DATADOG_API_KEY` (필수)
: 요청을 인증하는 데 사용되는 [Datadog API 키][5]입니다.<br/>
**기본값**: (없음)

또한 선택한 사이트를 사용하도록 Datadog 사이트를 구성하세요({{< region-param key="dd_site_name" >}}):

`DATADOG_SITE` (필수)
: 결과를 업로드할 [Datadog 사이트][8]입니다.<br/>
**기본값**: `datadoghq.com`<br/>
**선택된 사이트**: {{< region-param key="dd_site" code="true" >}}

## Git 메타데이터 수집 {#collecting-git-metadata}

{{% ci-git-metadata %}}

## 환경 구성 메타데이터 수집 {#collecting-environment-configuration-metadata}

Datadog은 테스트가 실행되는 환경의 구성을 식별하기 위해 운영 체제, 런타임, 장치 정보(해당되는 경우)를 포함한 특별한 전용 태그를 사용합니다. 동일한 커밋에 대한 동일한 테스트가 둘 이상의 구성에서 실행될 때(예: Windows 및 Linux), 이 태그는 실패 및 불안정성 감지 시 테스트를 구분하는 데 사용됩니다.

`datadog-ci junit upload`를 호출할 때 `--tags` 매개변수를 사용하거나 `DD_TAGS` 환경 변수를 설정하여 이러한 특수 태그를 지정할 수 있습니다.

이 모든 태그는 선택 사항이며, 지정한 태그만 환경 구성을 구분하는 데 사용됩니다.

`os.platform`
: 운영 체제 이름입니다.<br/>
**예시**: `windows`, `linux`, `darwin`

`os.version`
: 운영 체제 버전입니다.<br/>
**예시**: `10.15.4`, `14.3.2`, `95`

`os.architecture`
: 운영 체제의 아키텍처입니다.<br/>
**예시**: `x64`, `x86`, `arm64`

`runtime.name`
: 언어 인터프리터 또는 프로그래밍 런타임의 이름입니다.<br/>
**예시**: `.NET`, `.NET Core`, `OpenJDK Runtime Environment`, `Java(TM) SE Runtime Environment`, `CPython`

`runtime.version`
: 런타임의 버전입니다.<br/>
**예시**: `5.0.0`, `3.1.7`

`runtime.vendor`
: 해당하는 경우 런타임 공급업체의 이름입니다. 예를 들어, Java 런타임을 사용하는 경우입니다.<br/>
**예시**: `AdoptOpenJDK`, `Oracle Corporation`

`runtime.architecture`
: 런타임의 아키텍처입니다.<br/>
**예시**: `x64`, `x86`, `arm64`

모바일 앱(Swift, Android)의 경우:

`device.model`
: 테스트 중인 장치의 모델입니다.<br/>
**예시**: `iPhone11,4`, `AppleTV5,3`

`device.name`
: 테스트 중인 장치의 이름입니다.<br/>
**예시**: `iPhone 12 Pro Simulator`, `iPhone 13 (QA team)`

## 코드 소유자 추가 {#adding-code-owners}
JUnit XML 테스트에 [codeowners][9] 정보를 추가하려면 [GitHub 통합][10]을 사용하여 리포지토리의 `CODEOWNERS` 파일을 읽거나 수동으로 추가 정보를 제공할 수 있습니다.

결과적으로 JUnit XML 테스트에는 해당 테스트의 소유자를 나타내는 `test.codeowners` 태그가 있습니다.

### GitHub 통합 사용 {#using-the-github-integration}

테스트에 `test.codeowners` 태그를 자동으로 추가하려면 다음을 수행해야 합니다.
1. 리포지토리의 [허용된 위치 중 하나][11]에 `CODEOWNERS` 파일이 있어야 합니다.
2. JUnit XML 보고서에 테스트 소스 파일을 제공합니다. 다음 플러그인은 이를 자동으로 수행하며 XML 보고서의 `<testcase>` 또는 `<testsuite>` 요소에 `file` 속성을 추가합니다.

    * phpunit
    * 대부분의 Python 플러그인(pytest, unittest)
    * 대부분의 Ruby 플러그인(ruby minitest)

    XML에 `file` 속성이 없는 경우 [소스 파일을 수동으로 제공](#manually-providing-the-testsourcefile-tag)해야 합니다.
   유효한 보고서 예시:

  {{< code-block lang="xml" >}}
  <?xml version="1.0" encoding="UTF-8"?>
  <testsuite name="suite">
    <testcase name="test_with_file" file="src/commands/junit" />
  </testsuite>
  {{< /code-block >}}

3. [GitHub 앱][12]을 활성화합니다. GitHub 앱이 없는 경우 다음 섹션의 단계를 따르세요. 이미
   GitHub 앱이 있다면 Datadog이 `CODEOWNERS` 파일을 읽을 수 있도록 `Contents: Read` 권한을 활성화합니다. 활성화되면 변경 사항이 적용될 때까지 몇 분 정도 기다립니다.

**참고:** GitHub는 지원되는 유일한 Git 공급자입니다.

#### GitHub 앱 구성 {#configure-a-github-app}

JUnit XML은 `CODEOWNERS` 파일을 읽기 위해 비공개 [GitHub 앱][12]을 사용합니다.

1. [GitHub 통합 타일][13]로 이동합니다.
2. {{< ui >}}Link GitHub Account{{< /ui >}}을 클릭합니다.
3. 지침에 따라 개인 또는 조직 계정에 대한 통합을 구성합니다.
4. {{< ui >}}Edit Permissions{{< /ui >}}에서 `Contents: Read` 액세스 권한을 부여합니다.
5. {{< ui >}}Create App in GitHub{{< /ui >}}를 클릭하여 GitHub에서 앱 생성 프로세스를 완료합니다.
6. 앱 이름을 지정합니다(예: `Datadog Test Optimization`).
7. {{< ui >}}Install GitHub App{{< /ui >}}을 클릭하고 GitHub의 지침을 따릅니다.

#### `test.source.file` 태그를 수동으로 제공 {#manually-providing-the-testsourcefile-tag}

XML 보고서에서 `file` 속성을 제공하지 않는 플러그인의 경우 `test.source.file` 태그를 제공할 수 있습니다.
특정 파일에 대한 정확한 경로를 제공할 필요는 없으며, [CODEOWNERS 파일에서 사용하는 구문은 무엇이든 사용할 수 있습니다][14]
`src/myTeamFolder` 또는 `*.md` 등이 있습니다.

`test.source.file` 태그를 제공하는 방법에는 여러 가지가 있습니다:
* [`--tags` 매개변수 또는 `DD_TAGS` 환경 변수 사용](#configuration-settings).

   ```shell
   datadog-ci junit upload --service service-name --tags test.source.file:src/myTeamFolder my_report.xml
   ```

   이 작업은 보고서의 모든 테스트에 `test.source.file` 태그를 추가합니다. 모든 테스트가 동일한 소유자를 갖게 됩니다.
* 동일한 XML 보고서에 대해 서로 다른 소스 파일을 제공하려면 [property 요소](#Providing-metadata-through-property-elements)를 사용하거나 개별 `<testcase>` 또는 `<testsuite>` 요소에 `file` 속성을 수동으로 설정할 수 있습니다.

## XPath 표현식으로 메타데이터 제공 {#providing-metadata-with-xpath-expressions}

업로드된 XML 보고서에 포함된 모든 테스트에 전역적으로 사용자 지정 태그를 적용하는 `--tags` CLI 매개변수 및 `DD_TAGS` 환경 변수 외에도, `--xpath-tag` 매개변수는 XML 내의 서로 다른 속성에서 각 테스트에 태그를 추가하는 사용자 지정 규칙을 제공합니다.

제공되는 매개변수는 `key=expression` 형식을 따라야 하며, 여기서 `key`는 추가할 사용자 지정 태그의 이름이고 `expression`는 지원되는 [XPath][15] 표현식 중 유효한 표현식입니다.

익숙한 XPath 구문을 사용하지만 다음 표현식만 지원됩니다.

`/testcase/@attribute-name`
: `<testcase attribute-name="value">`의 XML 속성.

`/testcase/../@attribute-name`
: 현재 `<testcase>`의 상위 `<testsuite attribute-name="value">`에 있는 XML 속성.

`/testcase/..//property[@name='property-name']`
: 현재 `<testcase>`의 상위 `<testsuite>` 내부에 있는 `<property name="property-name" value="value">`의 `value` 속성.

`/testcase//property[@name='property-name']`
: 현재 `<testcase>` 내부에 있는 `<property name="property-name" value="value">`의 `value` 속성.

예:

{{< tabs >}}

{{% tab "@classname의 테스트 모음" %}}
기본적으로 테스트의 `test.suite` 태그는 `<testsuite name="suite name">`에서 읽어옵니다. 하지만 일부 플러그인은 `<testcase classname="TestSuite">`에서 더 나은 값을 보고할 수도 있습니다.

`value 1`, `value 2`에서 `test.suite` 태그를 `SomeTestSuiteClass`, `OtherTestSuiteClass`로 변경하려면.

{{< code-block lang="xml" >}}
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite tests="1" failures="0" time="0.030000" name="value 1">
    <testcase classname="SomeTestSuiteClass" name="test_something" time="0.030000"></testcase>
  </testsuite>
  <testsuite tests="1" failures="0" time="0.021300" name="value 2">
    <testcase classname="OtherTestSuiteClass" name="test_something" time="0.021300"></testcase>
  </testsuite>
</testsuites>
{{< /code-block >}}

{{< code-block lang="shell" >}}
datadog-ci junit upload --service service_name \
  --xpath-tag test.suite=/testcase/@classname ./junit.xml
{{< /code-block >}}

{{% /tab %}}

{{% tab "속성에서 태그 지정" %}}
`value 1`, `value 2` 값을 사용하여 각 테스트에 `custom_tag`을 추가하려면.

{{< code-block lang="xml" >}}
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite tests="1" failures="0" time="0.020000" name="SomeTestSuiteClass">
    <testcase name="test_something" time="0.010000" attr="value 1"></testcase>
    <testcase name="test_other" time="0.010000" attr="value 2"></testcase>
  </testsuite>
</testsuites>
{{< /code-block >}}

{{< code-block lang="shell" >}}
datadog-ci junit upload --service service_name \
  --xpath-tag custom_tag=/testcase/@attr ./junit.xml
{{< /code-block >}}

{{% /tab %}}

{{% tab "테스트 스위트 속성에서 태그 지정" %}}
`value 1`, `value 2` 값을 사용하여 각 테스트에 `custom_tag`을 추가하려면.

{{< code-block lang="xml" >}}
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite tests="1" failures="0" time="0.030000" name="SomeTestSuiteClass">
    <properties>
      <property name="prop" value="value 1"></property>
    </properties>
    <testcase name="test_something" time="0.030000" attr="value 1"></testcase>
  </testsuite>
  <testsuite tests="1" failures="0" time="0.021300" name="OtherTestSuiteClass">
    <properties>
      <property name="prop" value="value 1"></property>
    </properties>
    <testcase name="test_something" time="0.021300" attr="value 1"></testcase>
  </testsuite>
</testsuites>
{{< /code-block >}}

{{< code-block lang="shell" >}}
datadog-ci junit upload --service service_name \
  --xpath-tag custom_tag=/testcase/..//property[@name=\'prop\'] ./junit.xml
{{< /code-block >}}

**참고:** 이름은 따옴표로 묶어야 합니다. Bash에서는 백슬래시를 사용하여 따옴표를 이스케이프해야 하므로, 예를 들어 `[@name='prop']`은 `[@name=\'prop\']`로 입력해야 합니다.
{{% /tab %}}

{{< /tabs >}}

<div class="alert alert-danger">
  Git for Windows에서 bash를 사용할 때는 <strong>MSYS_NO_PATHCONV=1</strong> 환경 변수를 정의합니다.
  그렇지 않으면 <strong>/</strong>로 시작하는 모든 인수가 Windows 경로로 확장됩니다.
</div>

## 속성 요소를 통해 메타데이터 제공{#providing-metadata-through-property-elements}

특정 테스트에 추가 태그를 제공하는 또 다른 방법은 `<testsuite>` 또는 `<testcase>` 요소 내에 `<property name="dd_tags[key]" value="value">` 요소를 포함하는 것입니다. 이 태그를 `<testcase>` 요소에 추가하면 해당 테스트 스팬에 저장됩니다. 태그를 `<testsuite>` 요소에 추가하면 해당 테스트 스위트의 모든 테스트 스팬에 저장됩니다.

처리되려면 `<property>` 요소의 `name` 속성이 `dd_tags[key]` 형식을 가져야 하며, 여기서 `key`은 추가할 사용자 지정 태그의 이름입니다. 다른 속성은 무시됩니다.

**예시**: `<testcase>` 요소에 태그 추가

{{< code-block lang="xml" >}}
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite tests="1" failures="0" time="0.030000" name="SomeTestSuiteClass">
    <testcase classname="SomeTestSuiteClass" name="test_something" time="0.010000">
      <properties>
        <property name="dd_tags[custom_tag]" value="some value"></property>
        <property name="dd_tags[runtime.name]" value="CPython"></property>
      </properties>
    </testcase>
  </testsuite>
</testsuites>
{{< /code-block >}}

**예시**: `<testsuite>` 요소에 태그 추가

{{< code-block lang="xml" >}}
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite tests="1" failures="0" time="0.030000" name="SomeTestSuiteClass">
    <properties>
      <property name="dd_tags[custom_tag]" value="some value"></property>
      <property name="dd_tags[runtime.name]" value="CPython"></property>
    </properties>
    <testcase classname="SomeTestSuiteClass" name="test_something" time="0.010000"></testcase>
  </testsuite>
</testsuites>
{{< /code-block >}}

Datadog으로 보내는 값은 문자열이므로 패싯은 사전순으로 표시됩니다. 문자열 대신 정수를 보내려면 `--measures` 플래그와 `DD_MEASURES` 환경 변수를 사용합니다.


## 코드 적용 범위 보고 {#reporting-code-coverage}

<div class="alert alert-warning">
이 Test Optimization 기능은 레거시입니다. 대신 새로운 전용 <a href="https://docs.datadoghq.com/code_coverage/">Code Coverage</a> 제품을 사용하세요.
</div>

`--report-measures` 옵션으로 `test.code_coverage.lines_pct` 측정값을 설정하여 특정 JUnit 보고서의 Code Coverage를 보고할 수 있습니다.

```shell
datadog-ci junit upload --service my-api-service --report-measures test.code_coverage.lines_pct:82 unit-tests/junit-reports e2e-tests/single-report.xml
```

자세한 내용은 [Code Coverage][16]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://junit.org/junit5/
[2]: https://docs.datadoghq.com/ko/continuous_integration/tests/#setup
[3]: https://www.npmjs.com/package/@datadog/datadog-ci
[4]: https://github.com/DataDog/datadog-ci/releases
[5]: https://app.datadoghq.com/organization-settings/api-keys
[6]: /ko/logs/
[7]: /ko/getting_started/tagging/unified_service_tagging
[8]: /ko/getting_started/site/
[9]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners
[10]: https://docs.datadoghq.com/ko/integrations/github/
[11]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners#codeowners-file-location
[12]: https://docs.github.com/developers/apps/getting-started-with-apps/about-apps
[13]: https://app.datadoghq.com/integrations/github/
[14]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners#codeowners-syntax
[15]: https://www.w3schools.com/xml/xpath_syntax.asp
[16]: /ko/continuous_integration/tests/code_coverage/?tab=junitreportuploads