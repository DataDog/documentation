---
aliases:
- /ko/developers/ide_integrations/idea/
- /ko/developers/ide_plugins/idea/
- /ko/developers/ide_plugins/idea/continuous_profiler/
- /ko/developers/ide_plugins/idea/logs/
- /ko/ide_plugins/idea/logs/
disable_toc: false
further_reading:
- link: /security/code_security/
  tag: 설명서
  text: Code Security에 대해 자세히 알아보기
- link: /integrations/guide/source-code-integration/
  tag: 설명서
  text: Source Code Integration에 대해 더 알아보기
is_beta: true
title: JetBrains IDE용 Datadog 플러그인
---
## 개요 {#overview}

JetBrains IDE용 Datadog 플러그인은 실시간 관측성 데이터를 기반으로 IDE 내에서 코드 인사이트를 제공하여 소프트웨어 성능을 개선하도록 돕습니다. 이 플러그인은 [Code Security][24]와 같은 Datadog 제품을 사용하여 서비스를 모니터링하는 개발자를 위한 것입니다. IntelliJ IDEA, GoLand, PyCharm, RubyMine, WebStorm 및 PhpStorm에서 사용할 수 있습니다.

{{< img src="/ide_plugins/idea/overview1.png" alt="IDEA에서 열린 Datadog 도구 창" style="width:100%;" >}}

## 요구 사항 {#requirements}

- **Datadog 계정**: 플러그인을 사용하려면 Datadog 계정이 필요합니다. Datadog을 처음 사용하는 경우 [Datadog 웹사이트][3]로 이동하여 Datadog의 관측성 도구에 대해 알아보세요. 그곳에서 무료 평가판을 신청할 수 있습니다.

## 설정 {#setup}

### Datadog 플러그인 설치 {#install-the-datadog-plugin}

1. IDE의 **Settings**에서 **Plugins**를 선택하고 **Marketplace** 탭에서 `Datadog`를 검색합니다.
1. **Install**을 클릭하여 IDE에 플러그인을 다운로드하고 설치합니다.
1. **Restart IDE**를 클릭합니다.

또는 [JetBrains Marketplace][4]에서 플러그인을 설치할 수 있습니다.

<span id="datadog_plugin_install_button"></span>

### Datadog 로그인 {#log-in-to-datadog}

Datadog 플러그인을 설치하고 IDE를 다시 시작한 후 Datadog에 로그인합니다.
1. IDE에서 파일이나 프로젝트를 연 상태로 **Datadog** 도구 창을 클릭합니다.
1. **Log in...**을 클릭합니다.
1. 열리는 브라우저 창에서 사이트와 조직을 선택한 다음 플랫폼에 대한 액세스를 승인합니다.

**참고**: 대부분의 사용자는 한 번의 로그인만으로 충분합니다. 다중 조직 설정을 사용하는 경우 올바른 계정이 활성화되어 있는지 확인하세요. IDE에서 어떤 계정으로 로그인했는지 확인하려면 **설정** -> **도구** -> **Datadog**을 클릭하고 활성 계정을 확인하세요.

### 서비스 연결 {#link-a-service}

Datadog 플랫폼에서 관련 데이터를 제공하려면 프로젝트에 관련 서비스를 추가하세요.
1. IDE에서 프로젝트를 연 상태로 **Datadog** 도구 창을 열고 **Manage Linked Services...**를 선택하세요. **Options** 메뉴에서.
1. 설정 대화 상자가 열리면 더하기 아이콘(**+**)을 클릭하세요.
1. 현재 프로젝트에 추가하려는 서비스를 검색하고 선택하세요.

서비스를 제거하려면 **Services** 표에서 해당 서비스를 선택하고 빼기 아이콘(**-**)을 클릭하세요.

<div class="alert alert-info">연결된 서비스의 이름은 프로젝트를 닫아도 유지됩니다.</div>

## 핵심 기능 {#core-features}

### Code Security {#code-security}
[**Code Security**][24] 통합은 라이브러리 취약점과 런타임 코드 취약점을 표시하여 보안을 강화합니다. 로컬 코드 분석기는 편집 중에 코드 변경 사항을 확인하여 커밋 전에 품질 및 보안 문제를 감지합니다.

{{< img src="/ide_plugins/idea/code_security/library-vulnerability.png" alt="소스 편집기에서 강조 표시된 라이브러리 취약점" style="width:80%;" >}}

[Code Security][24] 하위 섹션에서 자세히 알아보세요.

### View in IDE {#view-in-ide}

**View in IDE** 기능은 Datadog 플랫폼에서 IDE의 소스 파일로 직접 연결되는 링크를 제공합니다. 플랫폼에 표시된 스택 트레이스의 프레임 옆에 있는 버튼을 찾으세요(예: [Error Tracking][6]).

{{< img src="/ide_plugins/idea/view-in-idea.png" alt="View in IntelliJ 버튼이 표시된 Datadog 플랫폼의 스택 트레이스" style="width:100%;" >}}

<div class="alert alert-info">이 기능을 최대한 활용하려면 서비스에 대한 Source Code Integration을 구성하세요.</div>

## 기타 기능 {#other-features}

### 스팬의 Code Origin{#code-origin-for-spans}

<div class="alert alert-info">이 기능은 제한적으로 지원됩니다.</div>

[**Code Origin for Spans**][22] 통합은 소스 코드의 해당 위치에서 엔트리 스팬에 대한 메트릭을 보여줍니다.

{{< img src="/ide_plugins/idea/apm-span.png" alt="소스 편집기의 APM 스팬" style="width:80%;" >}}

인레이를 클릭하여 Datadog 도구 창을 열고 스팬 세부 정보를 확인하세요.

### 불안정한 테스트 {#flaky-tests}

<div class="alert alert-info">이 기능은 제한적으로 지원됩니다.</div>

[**Flaky Tests**][7] 통합은 [Test Optimization][2]에서 감지한 불안정한 테스트를 보여줍니다.

{{< img src="/ide_plugins/idea/flaky-test-in-editor.png" alt="소스 편집기의 APM 스팬" style="width:80%;" >}}

인레이를 클릭하여 Datadog 도구 창을 열고 테스트 세부 정보를 확인하세요.

### CI 테스트 실행 {#ci-test-runs}

<div class="alert alert-info">이 기능은 제한적으로 지원됩니다.</div>

소스 파일에서 직접 이동하여 [CI Visibility 탐색기][12]에서 최근 테스트 실행을 볼 수 있습니다. 소스 코드의 테스트 메서드 선언 위에 있는 **CI Test Run** 인레이를 찾으세요.

{{< img src="/ide_plugins/idea/ci-test-in-editor.png" alt="CI Test Run 인레이가 표시된 소스 파일" style="width:80%;" >}}

링크를 클릭하면 하나의 테스트 케이스에 대한 최근 기록을 보여주는 **Test Runs** 탭이 열립니다.

## 데이터 및 텔레메트리 {#data-and-telemetry}
Datadog은 이 IDE의 사용 방식에 대한 정보를 수집합니다. 여기에는 IDE와 상호 작용하는 방식, 오류 발생 여부 및 오류의 원인이 포함됩니다. 수집은 [Datadog 개인정보 처리방침][16] 및 [Datadog EULA][17]를 따릅니다.

이 데이터를 Datadog으로 보내지 않으려면 설정에서 수집을 끄세요. `Settings > Tools > Datadog > Data Sharing`로 이동하여 `Send usage statistics` 옵션을 비활성화하세요.

## 피드백 {#feedback}

[토론 포럼][1]에서 피드백을 제공하거나 [team-ide-integration@datadoghq.com][11]으로 이메일을 보낼 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<script src="https://plugins.jetbrains.com/assets/scripts/mp-widget.js"></script>
<script>
  // Please, replace #yourelement with a real element id on your webpage
  MarketplaceWidget.setupMarketplaceWidget('install', 19495, "#datadog_plugin_install_button");
</script>

[1]: https://github.com/DataDog/datadog-for-intellij/discussions
[2]: /ko/tests/
[3]: https://www.datadoghq.com/
[4]: https://plugins.jetbrains.com/plugin/19495-datadog
[6]: /ko/tracing/error_tracking/
[7]: /ko/tests/flaky_tests
[8]: /ko/security/code_security/software_composition_analysis/
[9]: /ko/continuous_integration/explorer/
[11]: mailto:team-ide-integration@datadoghq.com
[12]: /ko/continuous_integration/explorer/?tab=testruns
[13]: /ko/static_analysis/?tab=githubactions
[14]: /ko/static_analysis/rules/#python-rules
[16]: https://www.datadoghq.com/legal/privacy/
[17]: https://www.datadoghq.com/legal/eula/
[18]: /ko/tests/
[19]: /ko/continuous_integration/
[22]: /ko/tracing/code_origin?tab=java
[24]: /ko/ide_plugins/idea/code_security/