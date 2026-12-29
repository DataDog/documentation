---
aliases:
- /ko/source_code/features/
description: Datadog 제품 전반의 스택 트레이스, 프로필, 테스트 실행 및 코드 발견 사항에서 소스 코드에 대한 인라인 코드 스니펫과
  링크를 확인하세요.
further_reading:
- link: /tracing/error_tracking/
  tag: 설명서
  text: 백엔드 서비스 Error Tracking에 대해 알아보기
- link: /logs/error_tracking/
  tag: 설명서
  text: Error Tracking for Logs 살펴보기
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: 설명서
  text: Error Tracking for RUM 살펴보기
- link: /profiler/
  tag: 설명서
  text: Continuous Profiler 살펴보기
- link: /serverless/aws_lambda/configuration/?tab=datadogcli#link-errors-to-your-source-code
  tag: 설명서
  text: Serverless Monitoring 살펴보기
- link: /tests/developer_workflows/
  tag: 설명서
  text: Test Optimization에 대해 알아보기
- link: /security/code_security/
  tag: 설명서
  text: Code Security 살펴보기
- link: /security/application_security/
  tag: 문서
  text: Application Security Monitoring 살펴보기
- link: /dynamic_instrumentation/
  tag: 설명서
  text: Dynamic Instrumentation 살펴보기
- link: https://www.datadoghq.com/blog/live-debugging/
  tag: 블로그
  text: Datadog Live Debugging으로 프로덕션 버그를 효율적으로 수정하세요
title: 코드 스니펫 및 컨텍스트 링크
---
코드 스니펫과 컨텍스트 링크는 Datadog에서 보는 내용을 그 이면의 소스 코드와 연결합니다.

- **코드 스니펫**은 Datadog 내에 관련 코드 라인을 인라인으로 표시하므로 페이지를 떠나지 않고도 코드를 읽을 수 있습니다.
- **컨텍스트 링크**는 Datadog의 스택 프레임, 플레임 그래프, 테스트 실행 또는 코드 발견 사항에서 리포지토리의 파일, Git blame 또는 커밋으로 이동하게 해줍니다.

예를 들어 [Error Tracking][9]에서는 스택 트레이스에서 코드 스니펫을 미리 보거나 프레임의 {{< ui >}}View{{< /ui >}}를 클릭하여 리포지토리에서 파일을 열 수 있습니다.

코드 스니펫과 컨텍스트 링크를 사용하려면 [소스 코드 관리 공급자 통합][10]을 통해 Git 리포지토리를 연결하세요. 대부분의 제품은 데이터에 Git 정보가 첨부되어 있어야 합니다. 예를 들어 APM 기반 제품은 [서비스 매핑][11]을 사용하고, RUM은 Git 메타데이터와 함께 업로드된 소스 맵을 사용합니다.

## 제품별 코드 스니펫 및 컨텍스트 링크 보기 {#view-code-snippets-and-context-links-by-product}

제품을 선택하여 코드 스니펫과 컨텍스트 링크를 확인하는 방법을 알아보세요.

{{< tabs >}}
{{% tab "App and API Protection Monitoring" %}}

[App and API Protection Monitoring][102]에서 보안 신호와 관련된 스택 트레이스의 오류로부터 해당 소스 리포지토리로 연결되는 링크를 확인할 수 있습니다.

1. [{{< ui >}}Security{{< /ui >}} > {{< ui >}}App and API Protection{{< /ui >}}][101]로 이동하여 보안 신호를 선택합니다.
2. {{< ui >}}Related Signals{{< /ui >}} 탭의 {{< ui >}}Traces{{< /ui >}} 섹션으로 스크롤하여 연결된 스택 트레이스를 클릭합니다.
3. 소스 코드 관리 통합을 사용하는 경우 스택 프레임에서 {{< ui >}}Connect to preview{{< /ui >}}을 클릭합니다. 스택 트레이스에서 인라인 코드 스니펫을 직접 볼 수 있습니다. 그렇지 않으면 프레임 오른쪽에 있는 {{< ui >}}View{{< /ui >}} 버튼을 클릭하거나 {{< ui >}}View file{{< /ui >}}, {{< ui >}}View Git blame{{< /ui >}}, {{< ui >}}View commit{{< /ui >}} 중 하나를 선택하여 소스 코드 관리 도구로 이동할 수 있습니다.

{{< img src="source_code_integration/asm-signal-trace-blur.png" alt="App and API Protection Monitoring에서 GitHub로 연결" style="width:100%;">}}

[101]: https://app.datadoghq.com/security/appsec
[102]: /ko/security/application_security/

{{% /tab %}}
{{% tab "Code Security" %}}

[Code Security][102]에서 실패한 Static Analysis 및 Software Composition Analysis 스캔에서 소스 리포지토리로 연결되는 링크를 볼 수 있습니다.

1. [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Code Security{{< /ui >}}][101]로 이동하여 리포지토리를 선택합니다.
2. {{< ui >}}Code Vulnerabilities{{< /ui >}} 또는 {{< ui >}}Code Quality{{< /ui >}} 보기에서 코드 취약성 또는 위반을 클릭합니다. {{< ui >}}Details{{< /ui >}} 섹션에서 소스 코드 관리 통합을 사용하는 경우 {{< ui >}}Connect to preview{{< /ui >}}을 클릭합니다. 취약성 또는 위반을 트리거한 정확한 코드 줄을 강조 표시하는 인라인 코드 스니펫을 볼 수 있습니다. 그렇지 않으면 프레임 오른쪽에 있는 {{< ui >}}View{{< /ui >}} 버튼을 클릭하거나 {{< ui >}}View file{{< /ui >}}, {{< ui >}}View Git blame{{< /ui >}}, {{< ui >}}View commit{{< /ui >}} 중 하나를 선택하여 소스 코드 관리 도구로 이동할 수 있습니다.

{{< img src="source_code_integration/code-analysis-scan.png" alt="Code Security 코드 취약성 보기에서 GitHub로 연결" style="width:100%;">}}

자세한 내용은 [Code Security 설명서][102]를 참조하세요.

[101]: https://app.datadoghq.com/ci/code-analysis
[102]: /ko/security/code_security/

{{% /tab %}}
{{% tab "Continuous Profiler" %}}

[Continuous Profiler][1] 플레임 그래프에서 소스 코드 미리 보기를 직접 볼 수 있습니다.

1. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Profiles{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][2]로 이동합니다.
2. 조사하려는 서비스를 선택합니다.
3. 플레임 그래프의 메서드 위로 커서를 가져갑니다.
4. `Opt` (macOS의 경우) 또는 `Ctrl` (기타 운영 체제의 경우)를 눌러 툴팁을 고정하면 해당 내용과 상호 작용할 수 있습니다.
5. 메시지가 표시되면 {{< ui >}}Connect to preview{{< /ui >}}을(를) 클릭합니다. 리포지토리에 대해 이 작업을 처음 수행하는 경우, Datadog 애플리케이션을 {{< ui >}}Authorize{{< /ui >}}하기 위해 소스 코드 관리 공급자로 리디렉션될 수 있습니다.
6. 승인 후 툴팁에 소스 코드 미리 보기가 나타납니다.
7. 툴팁의 파일 링크를 클릭하여 리포지토리에서 전체 소스 코드 파일을 엽니다.

{{< img src="source_code_integration/profiler-source-code-preview-2.png" alt="Continuous Profiler의 소스 코드 미리 보기" style="width:100%;">}}

[1]: /ko/profiler/
[2]: https://app.datadoghq.com/profiling/explorer
{{% /tab %}}
{{% tab "Dynamic Instrumentation" %}}

계측(동적 로그, 메트릭, 스팬 또는 스팬 태그)을 생성하거나 편집할 때 [Dynamic Instrumentation][102]에서 전체 소스 코드 파일을 볼 수 있습니다.

### 새 계측 생성 {#create-new-instrumentation}

1. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Dynamic Instrumentation{{< /ui >}}][101]로 이동합니다.
2. {{< ui >}}Create New Instrumentation{{< /ui >}}을 선택하고 계측할 서비스를 선택합니다.
3. 소스 코드 파일 이름이나 메서드를 검색하여 선택합니다.

### 계측 보기 또는 편집 {#view-or-edit-instrumentation}

1. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Dynamic Instrumentation{{< /ui >}}][101]로 이동합니다.
2. 목록에서 기존 계측을 선택한 다음 {{< ui >}}View Events{{< /ui >}}을 클릭합니다.
3. 계측 카드를 선택하여 소스 코드 내 위치를 확인합니다.

{{< img src="source_code_integration/dynamic-instrumentation-create-new.png" alt="새 계측을 생성하는 동안 Dynamic Instrumentation에 표시된 소스 코드 파일" style="width:100%;">}}

자세한 내용은 [Dynamic Instrumentation 문서][102]를 참조하세요.

[101]: https://app.datadoghq.com/dynamic-instrumentation/events
[102]: /ko/dynamic_instrumentation/

{{% /tab %}}
{{% tab "Error Tracking" %}}
[Error Tracking][1]에서 스택 프레임에서 소스 리포지토리로 연결되는 링크를 확인할 수 있습니다.

1. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Error Tracking{{< /ui >}}][2]로 이동합니다.
2. 이슈를 클릭합니다. 오른쪽에 {{< ui >}}Issue Details{{< /ui >}} 패널이 나타납니다.
3. {{< ui >}}Latest Event{{< /ui >}} 아래에서 소스 코드 관리 통합을 사용하는 경우 스택 프레임의 {{< ui >}}Connect to preview{{< /ui >}}을 클릭합니다. 스택 트레이스에서 인라인 코드 스니펫을 직접 볼 수 있습니다. 그렇지 않으면 프레임 오른쪽에 있는 {{< ui >}}View{{< /ui >}} 버튼을 클릭하거나 {{< ui >}}View file{{< /ui >}}, {{< ui >}}View Git blame{{< /ui >}}, {{< ui >}}View commit{{< /ui >}} 중 하나를 선택하여 소스 코드 관리 도구로 이동할 수 있습니다.

{{< img src="source_code_integration/error-tracking-panel-full.png" alt="Error Tracking의 오류 스택 트레이스 오른쪽에 있는 세 가지 옵션(파일 보기, blame 보기, 커밋 보기)이 포함된 리포지토리 보기 버튼과 스택 트레이스의 인라인 코드 스니펫" style="width:100%;">}}

[1]: /ko/tracing/error_tracking/
[2]: https://app.datadoghq.com/apm/error-tracking

{{% /tab %}}
{{% tab "RUM" %}}

[Error Tracking for RUM][1]에서 스택 프레임에서 소스 리포지토리로 연결되는 링크를 확인할 수 있습니다.

Git 메타데이터와 함께 소스 맵 또는 디버그 심볼이 업로드된 경우 다음 RUM 플랫폼에서 소스 코드 통합이 지원됩니다.

- **Browser**: [`datadog-ci sourcemaps upload`][4] 명령을 사용하여 Git 정보와 함께 [JavaScript 소스 맵][3]을 업로드해야 합니다.
- **React Native**: Git 정보와 함께 [소스 맵 및 디버그 심볼][5]을 업로드해야 합니다.
- **Android**: Git 정보와 함께 [Proguard 매핑 파일][6]을 업로드해야 합니다.
- **Electron**: Git 정보와 함께 [소스 맵][7]을 업로드해야 합니다.

**참고**: iOS RUM 오류에 대해서는 소스 코드 통합이 지원되지 않습니다.

1. [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Error Tracking{{< /ui >}}][2]로 이동합니다.
2. 이슈를 클릭합니다. 오른쪽에 {{< ui >}}Issue Details{{< /ui >}} 패널이 나타납니다.
3. 소스 코드 관리 통합을 사용하는 경우, {{< ui >}}Latest Available Errors{{< /ui >}} 또는 오류 샘플 아래의 스택 프레임에서 {{< ui >}}Connect to preview{{< /ui >}}을 클릭합니다. 스택 트레이스에서 인라인 코드 스니펫을 직접 볼 수 있습니다. 그렇지 않으면 프레임 오른쪽에 있는 {{< ui >}}View{{< /ui >}} 버튼을 클릭하거나 {{< ui >}}View file{{< /ui >}}, {{< ui >}}View Git blame{{< /ui >}} 또는 {{< ui >}}View commit{{< /ui >}}을 선택하여 소스 코드 관리 도구로 리디렉션될 수 있습니다.

{{< img src="source_code_integration/error-tracking-panel-full.png" alt="Error Tracking의 RUM 오류 스택 트레이스 오른쪽에 표시되는 파일 보기, blame, 커밋 옵션이 있는 저장소 보기 버튼과 인라인 코드 스니펫" style="width:100%;">}}

[1]: /ko/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[2]: https://app.datadoghq.com/rum/error-tracking
[3]: /ko/real_user_monitoring/guide/upload-javascript-source-maps/
[4]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/sourcemaps#link-errors-with-your-source-code
[5]: /ko/real_user_monitoring/application_monitoring/react_native/error_tracking/#get-deobfuscated-stack-traces
[6]: /ko/error_tracking/frontend/mobile/android/
[7]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=electron#upload-source-maps

{{% /tab %}}
{{% tab "Serverless Monitoring" %}}

[Serverless Monitoring][102]에서 Lambda 함수의 관련 스택 트레이스에 있는 오류로부터 소스 저장소로 연결되는 링크를 확인할 수 있습니다.

1. [{{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Serverless{{< /ui >}}][101]로 이동하여 {{< ui >}}AWS{{< /ui >}} 탭을 클릭합니다.
2. Lambda 함수를 클릭하고 관련 스택 트레이스가 있는 호출에 대해 {{< ui >}}Open Trace{{< /ui >}} 버튼을 클릭합니다.
3. 소스 코드 관리 통합을 사용하는 경우 스택 프레임에서 {{< ui >}}Connect to preview{{< /ui >}} 항목을 클릭합니다. 스택 트레이스에서 인라인 코드 스니펫을 직접 볼 수 있습니다. 그렇지 않으면 프레임 오른쪽에 있는 {{< ui >}}View{{< /ui >}} 버튼을 클릭하거나 {{< ui >}}View file{{< /ui >}}, {{< ui >}}View Git blame{{< /ui >}} 또는 {{< ui >}}View commit{{< /ui >}} 항목을 선택하여 소스 코드 관리 도구로 이동할 수 있습니다.

{{< img src="source_code_integration/serverless-aws-function-errors.mp4" alt="Serverless Monitoring에서 GitHub로 연결하는 링크" video="true" >}}

[101]: https://app.datadoghq.com/functions?cloud=aws&entity_view=lambda_functions
[102]: /ko/serverless/

{{% /tab %}}
{{% tab "Test Optimization" %}}

[Test Optimization][103]에서 실패한 테스트 실행으로부터 소스 저장소로 연결되는 링크를 확인할 수 있습니다.

1. [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Test Optimization{{< /ui >}} > {{< ui >}}Test Runs{{< /ui >}}][101]로 이동하여 실패한 테스트 실행을 선택합니다.
2. 소스 코드 관리 통합을 사용하는 경우, 스택 프레임의 {{< ui >}}Connect to preview{{< /ui >}}을 클릭합니다. 스택 트레이스에서 인라인 코드 스니펫을 직접 볼 수 있습니다. 그렇지 않으면 프레임 오른쪽에 있는 {{< ui >}}View{{< /ui >}} 버튼을 클릭하거나 {{< ui >}}View file{{< /ui >}}, {{< ui >}}View Git blame{{< /ui >}} 또는 {{< ui >}}View commit{{< /ui >}}을 선택하여 소스 코드 관리 도구로 이동할 수 있습니다.

{{< img src="source_code_integration/test_run_blurred.png" alt="CI Visibility 탐색기에서 GitHub로 연결하는 링크" style="width:100%;">}}

자세한 내용은 [Datadog으로 개발자 워크플로 향상하기][102]를 참조하세요.

[101]: https://app.datadoghq.com/ci/test-runs
[102]: /ko/tests/developer_workflows/#open-tests-in-github-and-your-ide
[103]: /ko/tests/

{{% /tab %}}
{{< /tabs >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[9]: /ko/error_tracking/
[10]: /ko/source_code/source-code-management/
[11]: /ko/source_code/service-mapping/