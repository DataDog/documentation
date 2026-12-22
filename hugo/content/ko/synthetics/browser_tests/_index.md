---
aliases:
- /ko/synthetics/browser_check
- /ko/synthetics/browser_test
description: 특정 위치에서 사용자 여정을 시뮬레이션 및 모니터링하세요.
further_reading:
- link: /getting_started/synthetics/browser_test
  tag: 설명서
  text: 브라우저 테스트 시작하기
- link: /real_user_monitoring/application_monitoring/browser/optimizing_performance/#lighthouse-audits
  tag: 설명서
  text: Lighthouse 감사 실행 및 RUM으로 점수 전송
- link: /synthetics/guide/synthetic-test-monitors
  tag: 설명서
  text: Synthetic 테스트 모니터링에 대해 알아보기
- link: /synthetics/guide/version_history/
  tag: 가이드
  text: Synthetic Monitoring 버전 기록
- link: https://learn.datadoghq.com/courses/getting-started-with-synthetic-browser-testing
  tag: 학습 센터
  text: 'Datadog 학습 센터: Synthetic 브라우저 테스트 시작하기'
- link: https://www.datadoghq.com/blog/test-creation-best-practices/
  tag: 블로그
  text: 엔드투엔드 테스트 생성 모범 사례
- link: https://www.datadoghq.com/blog/simplifying-troubleshooting-with-synthetic-monitoring
  tag: 블로그
  text: Datadog Synthetic Monitoring을 통한 사용자 여정 전반의 문제 해결 간소화하기
- link: https://www.datadoghq.com/blog/ambassador-browser-tests/
  tag: 블로그
  text: Datadog을 통해 고객의 브라우저 테스트 확장을 지원한 사례
- link: https://www.datadoghq.com/blog/lighthouse-audits-rum-synthetic-monitoring/
  tag: 블로그
  text: Datadog에서 실제 사용자 데이터와 함께 Lighthouse 점수 추적
- link: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_test
  tag: 외부 사이트
  text: Terraform을 사용하여 Synthetic 브라우저 테스트 생성 및 관리
title: 브라우저 테스트
---
## 개요 {#overview}

브라우저 테스트는 Datadog이 사용자의 웹 애플리케이션에서 실행하는 시나리오입니다. 구성 가능한 간격에 따라 전 세계의 여러 위치에서 다양한 브라우저 및 장치를 통해 실행됩니다. 이 테스트는 애플리케이션이 실행 중이며 요청에 응답하고 있는지, 시나리오에 정의된 조건이 충족되는지를 검증합니다.

<div class="alert alert-info">MFA로 보호되는 애플리케이션을 테스트하는 데 관심이 있다면 <a href="/synthetics/guide/app-that-requires-login/#multi-factor-authentication" target="_blank">전용 가이드</a>를 읽고 Synthetic Monitoring 팀에 <a href="https://docs.google.com/forms/d/e/1FAIpQLSdjx8PDZ8kJ3MD2ehouTri9z_Fh7PoK90J8arRQgt7QFgFxog/viewform?usp=sf_link">피드백을 보내</a>주세요. 고객님의 팀에 가장 중요한 시스템을 개선하는 데 활용하겠습니다.</div>

## 테스트 구성 {#test-configuration}

다음 옵션 중 하나를 사용하여 테스트를 생성할 수 있습니다

### 템플릿으로 테스트 생성 {#create-a-test-from-a-template}

  1. 미리 입력된 템플릿 중 하나 위로 마우스를 가져가고 {{< ui >}}View Template{{< /ui >}}를 클릭합니다. 이렇게 하면 {{< ui >}}Test Details{{< /ui >}}, {{< ui >}}Alert Conditions{{< /ui >}}, {{< ui >}}Steps{{< /ui >}}, {{< ui >}}Variables{{< /ui >}}(옵션) 등 사전에 채워진 구성 정보가 표시되는 사이드 패널이 열립니다.
  2. {{< ui >}}\+ Create Test{{< /ui >}}를 클릭하여 구성 페이지를 열면 사전에 채워진 구성 옵션을 검토하고 편집할 수 있습니다. 표시되는 필드는 테스트 처음 생성 시 제공되는 필드와 동일합니다.
  3. 오른쪽 상단의 {{< ui >}}Save & Quit{{< /ui >}}을 클릭하여 브라우저 테스트를 제출합니다.<br /><br>
       {{< img src="/synthetics/browser_tests/synthetics_templates_browser.mp4" alt="템플릿이 표시된 Synthetics 브라우저 테스트 랜딩 페이지의 동영상" video="true" >}}

### 처음부터 테스트 생성 {#build-a-test-from-scratch}

  1. 새 브라우저 테스트를 처음부터 시작하려면 {{< ui >}}\+{{< /ui >}} 템플릿을 클릭합니다.
  1. {{< ui >}}Starting URL{{< /ui >}} 입력: 브라우저 테스트가 시나리오를 시작하는 URL입니다.
  1. {{< ui >}}name{{< /ui >}} 추가: 브라우저 테스트의 이름입니다.
  1. {{< ui >}}environment and additional tags{{< /ui >}} 선택: 브라우저 테스트에 연결된 `env` 및 관련 태그를 설정합니다. `<KEY>:<VALUE>` 형식을 사용하여 지정된 `<KEY>`의 `<VALUE>`를 필터링합니다.

  <div class="alert alert-info">자세한 옵션은 <a href=#advanced-options>고급 옵션</a>을 참조하세요.</div>

  5. {{< ui >}}browsers and devices{{< /ui >}}를 선택합니다. 테스트를 실행할 브라우저(예: `Chrome`, `Firefox`, `Edge`)와 장치(예: `Laptop Large`, `Tablet`, `Mobile Small`)입니다.

      - 대형 노트북 장치의 경우 크기는 1440 픽셀 x 1100 픽셀입니다.
      - 태블릿 장치의 경우 크기는 768 픽셀 x 1020 픽셀입니다.
      - 소형 모바일 장치의 경우 크기는 320 픽셀 x 550 픽셀입니다.

  6. {{< ui >}}managed and private locations{{< /ui >}} 선택: Datadog이 관리하는 전 세계의 [위치](#locations) 목록에서 선택하거나 [프라이빗 위치][1]를 생성하여 사용자 지정 위치 또는 내부 프라이빗 네트워크에서 브라우저 테스트를 실행합니다.

     **참고**: 또한 [Continuous Testing Tunnel][2]을 사용하여 로컬 개발 환경이나 CI/CD 파이프라인에서 테스트를 트리거해 내부 환경을 테스트할 수도 있습니다.

  7. {{< ui >}}test frequency{{< /ui >}} 설정: 간격은 1분마다부터 일주일에 한 번까지 다양합니다.
  8. {{< ui >}}Save & Edit Recording{{< /ui >}}을 클릭하여 브라우저 테스트를 제출합니다.

### 위치 {#locations}

{{% managed-locations %}}

### 스니펫 {#snippets}

Synthetic Monitoring 브라우저 테스트를 설정할 때 수동으로 옵션을 선택하지 말고 코드 조각을 사용해 장치와 리전 정보를 자동으로 입력하세요. 다음 코드 조각을 사용할 수 있습니다.

* {{< ui >}}Screen sizes{{< /ui >}}: 브라우저 전반에서 특정 화면 크기로 브라우저 테스트를 자동으로 수행합니다.
   * {{< ui >}}Large{{< /ui >}}
   * {{< ui >}}Tablet{{< /ui >}}
   * {{< ui >}}Mobile{{< /ui >}}

* {{< ui >}}Multi-region check{{< /ui >}}: 세 가지 주요 리전(AMER, APAC, EMEA) 각각의 위치에서 웹사이트를 자동으로 테스트합니다.
</br><br>

  {{< img src="synthetics/browser_tests/browser_snippets_2.png" alt="코드 조각 예시가 표시된 브라우저 테스트 생성의 왼쪽 화면 스크린샷" width="70%" >}}

### 고급 옵션 {#advanced-options}

{{< tabs >}}

   {{% tab "요청 옵션" %}}

   * {{< ui >}}Disable CORS{{< /ui >}}: 교차 출처 리소스 공유(CORS) 정책이 테스트를 차단하지 않도록 하려면 선택합니다.
   * {{< ui >}}Disable CSP{{< /ui >}}: 콘텐츠 보안 정책(CSP)이 테스트를 차단하지 않도록 하려면 선택합니다.
   * {{< ui >}}Capture HTTP payloads{{< /ui >}}: 각 테스트 단계에서 Fetch 및 XHR 리소스에 대한 요청 및 응답 헤더와 본문을 수집하려면 선택합니다. 이를 보려면 테스트 결과의 [{{< ui >}}Resources{{< /ui >}} 탭][3]을 열고 Fetch 또는 XHR 리소스 행을 클릭합니다. 캡처된 페이로드는 {{< ui >}}Actions{{< /ui >}} > {{< ui >}}Export as HAR{{< /ui >}}을 사용하여 테스트 실행을 내보낼 때도 포함됩니다.

     <div class="alert alert-warning">HTTP 페이로드를 캡처할 때 시크릿으로 표시된 변수만 가려집니다. PII를 포함한 기타 민감한 데이터는 평문으로 캡처될 수 있으며 테스트 또는 내보낸 HAR 파일에 액세스할 수 있는 모든 사용자에게 표시될 수 있습니다.</div>

     Captured HTTP payloads are retained for the same period as Synthetic Monitoring test results. For more information, see [Data Retention Periods][4].

   * {{< ui >}}Request Headers{{< /ui >}}: {{< ui >}}Name{{< /ui >}} 및 {{< ui >}}Value{{< /ui >}} 필드에 헤더를 정의하여 기본 브라우저 테스트 헤더에 추가하거나 기본값을 재정의합니다. 예를 들어, [Datadog 스크립트를 식별][1]하도록 `user-agent` 헤더를 설정할 수 있습니다.

     **참고**: 브라우저는 `Host` 및 `Referer`과 같은 일부 헤더를 제어합니다. 테스트가 실행될 때 Synthetic Monitoring은 사용자가 이러한 헤더에 대해 설정한 값을 무시하며 테스트 결과에 `Headers with wrong format were ignored.` 경고가 표시됩니다.
   * {{< ui >}}Cookies{{< /ui >}}: 기본 브라우저 쿠키에 추가할 쿠키를 정의합니다. [`Set-Cookie`][2] 구문을 사용하여 한 줄에 하나의 쿠키를 입력합니다.
   * {{< ui >}}HTTP Authentication{{< /ui >}}: 사용자 이름과 비밀번호로 HTTP Basic, Digest 또는 NTLM을 통해 인증합니다. 해당 자격 증명 정보는 브라우저 테스트의 모든 단계에서 사용됩니다. **참고**: 브라우저 시스템 프롬프트를 통해 사용자 자격 증명을 요청하는 웹사이트의 경우, HTTP Basic을 사용해 인증할 수 있습니다.

   요청 옵션은 테스트 실행마다 설정되며, 기록 시간이 아닌 실행 시간에 브라우저 테스트의 모든 단계에 적용됩니다. 다음 단계를 기록할 목적으로 이러한 옵션을 활성화 상태로 유지해야 하는 경우, 기록 중인 페이지에서 수동으로 옵션을 적용하고 테스트에서 다음 단계를 생성하세요.


[1]: /ko/synthetics/guide/identify_synthetics_bots/?tab=browsertests#user-agent
[2]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Set-Cookie
[3]: /ko/synthetics/browser_tests/test_results#resources
[4]: /ko/data_security/data_retention_periods/
   {{% /tab %}}

   {{% tab "인증서" %}}

   테스트에서 서버 인증서의 오류를 건너뛰도록 지시하려면 {{< ui >}}Ignore server certificate error{{< /ui >}}를 선택하세요.

   * {{< ui >}}Client Certificate{{< /ui >}}: {{< ui >}}Upload File{{< /ui >}}을 클릭하고 인증서 파일과 프라이빗 키를 업로드하여 클라이언트 인증서가 필요한 시스템에서 테스트를 수행합니다. PEM 인증서만 허용됩니다.
   * {{< ui >}}Client Certificate Domains{{< /ui >}}: 인증서 파일이 업로드되면 클라이언트 인증서는 시작 URL의 도메인에 적용됩니다. 다른 도메인에 클라이언트 인증서를 적용하려면 {{< ui >}}Value{{< /ui >}} 필드에 해당 도메인을 지정합니다.

   URL에 와일드카드를 포함할 수 있습니다.

   {{% /tab %}}

   {{% tab "프록시" %}}

   요청을 전송할 프록시의 URL을 {{< ui >}}Proxy URL{{< /ui >}} 필드에 `http://<YOUR_USER>:<YOUR_PWD>@<YOUR_IP>:<YOUR_PORT>`로 입력합니다.

   URL에 [전역 변수](#use-global-variables)를 포함할 수 있습니다.

   {{% /tab %}}

   {{% tab "개인정보 보호" %}}

   테스트 단계에서 스크린샷이 찍히지 않도록 하려면 {{< ui >}}Do not capture any screenshots for this test{{< /ui >}}를 선택하세요.

   이 개인정보 보호 옵션은 개별 테스트 단계 수준에서 [고급 옵션][1]으로 제공되며, 테스트 결과에 민감한 데이터가 표시되지 않도록 합니다. 테스트에서 스크린샷을 캡처하지 않도록 설정할 경우, 실패 시 문제 해결이 더 어려워질 수 있습니다. 자세한 내용은 [데이터 보안][2]을 참조하세요.

[1]: /ko/synthetics/browser_tests/advanced_options#prevent-screenshot-capture
[2]: /ko/data_security/synthetics
   {{% /tab %}}

   {{% tab "시작 URL" %}}

   초기 테스트 단계를 실패로 선언하기 전 테스트의 대기 시간(초)을 입력합니다.

   {{% /tab %}}

   {{% tab "시간 및 언어" %}}

  기본적으로 시간대는 UTC로 설정되며, 언어는 영어(en)로 설정되어 있습니다. 언어를 정의하려면 해당하는 2~3자리 [ISO 코드][1]를 사용하세요.

[1]: https://www.loc.gov/standards/iso639-2/php/code_list.php

   {{% /tab %}}

   {{% tab "차단된 요청" %}}

   테스트가 실행되는 동안 로드되지 않게 하려는 요청 패턴을 1개 이상 입력하세요. [일치 패턴 형식][1]을 사용하여 한 줄에 하나의 요청 패턴을 입력하세요. 와일드카드(예: `*://*.example.com/*`)가 지원됩니다.

   차단된 요청은 테스트 실행 중에 건너뛰기 되지만 [기록 단계](/synthetics/browser_tests/test_steps)에서는 페이지 렌더링에 영향을 주지 않습니다. 테스트 실행의 [{{< ui >}}Resources{{< /ui >}} 탭](/synthetics/browser_tests/test_results#resources)에서 차단된 요청을 조회하세요. 차단된 요청의 상태는 `blocked`입니다.

[1]: https://developer.chrome.com/docs/extensions/develop/concepts/match-patterns

   {{% /tab %}}

   {{< /tabs >}}

{{% synthetics-variables %}}

### 전역 변수 사용 {#use-global-variables}

브라우저 테스트 세부 정보의 {{< ui >}}Starting URL{{< /ui >}} 및 {{< ui >}}Advanced Options{{< /ui >}}와 테스트 기록에서 [{{< ui >}}Settings{{< /ui >}}에 정의된 전역 변수][4]를 사용할 수 있습니다.

사용 가능한 변수의 목록을 표시하는 방법은 다음과 같습니다.

- 브라우저 테스트의 세부 정보에서 원하는 필드에 `{{`를 입력합니다.

  {{< img src="synthetics/browser_tests/use_global_variables_1.mp4" alt="전역 변수에서 로컬 변수 정의" video="true" width="90%" >}}

- 브라우저 테스트의 레코더에서 테스트의 변수를 가져온 다음 원하는 필드에 `{{`를 입력하거나 애플리케이션에 변수를 주입하여 사용합니다.

  {{< img src="synthetics/browser_tests/use_global_variables_2.mp4" alt="브라우저 기록 시 필드에 로컬 변수 주입" video="true" width="90%" >}}

브라우저 테스트 기록 시 변수를 사용하는 방법에 대한 자세한 내용은 [브라우저 테스트 단계][5]를 참조하세요.

### 경보 조건 정의 {#define-alert-conditions}

경보 조건을 사용자 지정하여 테스트가 경보를 전송하는 상황을 정의할 수 있습니다.

{{< img src="synthetics/browser_tests/alerting_rules_2.png" alt="브라우저 테스트 경보 규칙" style="width:80%" >}}

#### 경보 규칙 {#alerting-rule}

`n`/`N`개의 위치에서 `X`분 동안 어설션이 실패하면 경보가 트리거됩니다. 이 경보 규칙을 활용하면 경보가 트리거되기 전에 테스트의 실패 기간과 테스트 실패 위치 수를 지정할 수 있습니다.

경보는 다음 두 조건이 모두 충족될 때만 트리거됩니다.

- 지난 X분 동안 최소 하나의 위치가 실패 상태여야 합니다(최소 하나의 어설션이 실패함).
- 지난 X분 중 어느 한 시점에 최소 `N`개의 위치가 실패 상태여야 합니다.

실패할 경우, 해당 위치가 실패로 표시되기 전에 재시도를 `X`회 실시합니다. 이 설정을 통해 위치가 실패로 간주되기 위해 필요한 연속 테스트 실패 횟수를 정의할 수 있습니다. 기본적으로, 실패한 테스트를 재시도하기 전에 `300ms`를 대기합니다. 이 간격은 [API][6]로 구성할 수 있습니다.

#### 빠른 재시도 {#fast-retry}

테스트가 실패할 경우 빠른 재시도를 사용하면 실패로 표시되기 전에 Yms 후에 테스트를 X회 재시도할 수 있습니다. 재시도 간격을 사용자 지정하면 오탐을 줄이고 경보의 정확성을 향상시킬 수 있습니다.

위치 가동 시간은 재시도가 완료된 후 최종 테스트 결과를 기반으로 계산되므로 빠른 재시도 간격은 총 가동 시간 그래프에 직접적인 영향을 미칩니다. 총 가동 시간은 구성된 경보 조건을 기반으로 계산되며, 총 가동 시간에 따라 알림이 전송됩니다.

<div class="alert alert-info">
Synthetic Monitoring 알림이 테스트 결과를 평가하고 경보를 트리거하는 방법에 대한 자세한 내용은 <a href="/synthetics/guide/how-synthetics-monitors-trigger-alerts/">Synthetic Monitoring 경보 이해하기</a>를 참조하세요.
</div>

{{% synthetics-downtimes %}}

### 테스트 모니터링 구성 {#configure-the-test-monitor}

설정된 경보 조건에 따라 알림이 전송됩니다. 이 섹션을 사용하여 팀에 메시지를 전송하는 방법과 내용을 정의하세요.

1. 브라우저 테스트용 {{< ui >}}message{{< /ui >}}를 입력하거나 사전에 채워진 모니터링 메시지를 사용합니다. 이 필드는 표준 [마크다운 형식][7]을 허용하며 다음 [조건 변수][8]를 지원합니다.

    | 조건 변수       | 설명                                                         |
    |----------------------------|---------------------------------------------------------------------|
    | `{{#is_alert}}`            | Show when the monitor alerts.                                       |
    | `{{^is_alert}}`            | Show unless the monitor alerts.                                     |
    | `{{#is_recovery}}`         | Show when the monitor recovers from `alert`.                          |
    | `{{^is_recovery}}`         | Show unless the monitor recovers from `alert`.                        |
    | `{{#is_renotify}}`         | Show when the monitor renotifies.                                   |
    | `{{^is_renotify}}`         | Show unless the monitor renotifies.                                 |
    | `{{#is_priority}}`         | Show when the monitor matches priority (P1 to P5).                  |
    | `{{^is_priority}}`         | 모니터링이 우선 순위(P1~P5)와 일치하지 않으면 표시됩니다.                |

    Notification messages include the {{< ui >}}message{{< /ui >}} defined in this section and information about the failing locations. Pre-filled monitor messages are included in the message body section:

     {{< img src="/synthetics/browser_tests/browser_tests_pre-filled.png" alt="Synthetic Monitoring 모니터링 섹션, 사전에 채워진 모니터링 메시지가 강조 표시됨" style="width:100%;" >}}

     For example, to create a monitor that iterates over steps extracting variables for browser tests, add the following to the monitor message:

   ```text
   {{! 성공한 모든 단계에서 추출된 변수 나열 }}
   # Extracted variables
   {{#each synthetics.attributes.result.steps}}
   {{#if extractedValue}}
   * **Name**: `{{extractedValue.name}}`
   **Value:** {{#if extractedValue.secure}}*Obfuscated (value hidden)*{{else}}`{{{extractedValue.value}}}`{{/if}}
   {{/if}}
   {{/each}}
   ```

2. Choose team members and services to notify.
3. Specify a renotification frequency. To prevent renotification on failing tests, check the option {{< ui >}}Stop re-notifying on X occurrences{{< /ui >}}.
4. Click {{< ui >}}Save & Start Recording{{< /ui >}} to save your test configuration and record your browser steps.

For more information, see [Synthetic Monitoring notifications][9].

## Record your steps 

Tests can be recorded from [Google Chrome][10]. To record your test, download the [Datadog Record Test extension][11]. Because Microsoft Edge is Chromium-based, you can also install the Chrome extension in Edge after you turn on **Allow extensions from other stores**. See Microsoft's [guide to adding extensions from other stores][18] for instructions.

You can switch tabs in a browser test recording to perform an action on your application (such as clicking on a link that opens another tab) and add another test step. Your browser test must interact with the page first (through a click) before it can perform an [assertion][12]. By recording all of the test steps, the browser test can switch tabs automatically at test execution.

{{< img src="synthetics/browser_tests/browser_check_record_test.png" alt="브라우저 테스트 기록 테스트" width="90%" >}}

1. 필요시 페이지 오른쪽 상단의 {{< ui >}}Open in a pop-up{{< /ui >}}을 선택하여 테스트 기록을 별도의 팝업 창으로 열 수 있습니다. 이 옵션은 애플리케이션이 iframe에서 열리는 것을 지원하지 않거나 기록 중 크기 문제를 피하고 싶을 때 유용합니다. 테스트를 새 브라우저에서 시작하려면 {{< ui >}}Incognito mode{{< /ui >}}에서 팝업 창을 여세요. 이 모드는 이미 로그인된 세션, 기존 브라우저의 쿠키 등이 없는 상태입니다.
2. 필요시 브라우저 테스트에서 단계 기록을 실행할 때 Datadog이 RUM 데이터를 자동으로 수집하도록 활성화합니다. 자세한 내용은 [RUM 및 Session Replay 탐색][13]을 참조하세요.

   RUM 데이터 수집이 활성화된 경우 {{< ui >}}Run Lighthouse audit{{< /ui >}} 기능을 켜서 저장된 테스트가 실행될 때마다 Lighthouse 점수를 수집할 수도 있습니다. 자세한 내용은 [RUM의 Lighthouse 감사][20]를 참조하세요.
3. {{< ui >}}Start Recording{{< /ui >}}을 클릭하여 브라우저 테스트 기록을 시작합니다.
4. 모니터링하려는 사용자 여정을 실행하는 애플리케이션을 클릭하면 액션이 자동으로 기록되어 왼쪽의 브라우저 테스트 시나리오 내의 [단계][14]를 생성하는 데 활용됩니다.
5. 자동으로 기록되는 테스트 단계 외에도 왼쪽 상단의 [단계][14] 기능으로 더욱 다양한 시나리오를 생성할 수 있습니다.
   {{< img src="synthetics/browser_tests/manual_steps.png" alt="브라우저 테스트 단계" style="width:80%;">}}

   Datadog은 브라우저 테스트에서 실행된 여정으로 인해 예상한 상태가 도출되었는지 확인하기 위해 브라우저 테스트를 [어설션][12]으로 종료할 것을 권장합니다.
6. 시나리오를 완료했으면 {{< ui >}}Save and Launch Test{{< /ui >}}를 클릭합니다.

## 단계 리플레이 {#replay-your-steps}

브라우저 테스트 중 1개 이상의 단계를 브라우저에서 바로 다시 실행하려면 [Datadog Record Test 확장 프로그램][11]을 다운로드하세요.

단계 리플레이 기능은 개별 단계를 디버그하고, 브라우저 테스트를 편집할 때 올바른 애플리케이션 상태에 도달하며, 테스트를 저장하기 전에 전체 흐름을 확인하는 데 도움이 됩니다.

**참고**: 단계 리플레이는 서로 다른 조건(브라우저 버전, 네트워크, 사용자 에이전트, 로그인 상태)이나 제한으로 인해 전체 Synthetic Monitoring 테스트 실행과 다르게 작동할 수 있습니다.

### 단계 리플레이 사용 방법 {#how-to-use-step-replay}

단계는 세 가지 방법으로 리플레이할 수 있습니다.

<strong>1. 단일 단계 리플레이:</strong> 단일 단계를 다시 실행합니다.
{{< img src="synthetics/browser_tests/recording__replay--replay-one-step_1.mp4" alt="단일 단계 리플레이" video="true" height="400px" >}}
<p style="text-align: center;"><em>단계 위에 마우스를 올리고 재생 버튼을 클릭하여 이 단계만 리플레이합니다.</em></p>

<strong>2. 모든 단계 리플레이:</strong> 레코더에 정의된 전체 단계 시퀀스를 실행합니다.
{{< img src="synthetics/browser_tests/recording__replay--replay-all-steps_1.mp4" alt="모든 단계 리플레이" video="true" height="400px" >}}
<p style="text-align: center;"><em>단계 목록 상단의 모두 리플레이 버튼(⏩︎)을 클릭하여 모든 단계를 리플레이합니다.</em></p>

<strong>3. 선택한 단계 리플레이:</strong> 단계 목록에서 선택한 단계의 하위 세트를 실행합니다.
{{< img src="synthetics/browser_tests/recording__replay--replay-selected-steps_1.mp4" alt="선택한 단계 리플레이" video="true">}}
<p style="text-align: center;"><em>리플레이할 단계를 선택한 후, 단계 목록 상단에서 선택한 단계 리플레이 버튼(⏩︎)을 클릭합니다.</em></p>

### 단계 리플레이 기능 지원 {#step-replay-feature-support}

아래 요약 표를 통해 단계 리플레이에서 지원되는 브라우저 테스트 단계 유형을 확인하세요.

| 단계 유형                | 단계 리플레이 지원 여부 | 참고 사항 |
|--------------------------|:------------------------:|-------|
| Extract variable         | {{< X >}}                       |       |
| Go to URL                | {{< X >}}                       |       |
|| Refresh                  | {{< X >}}                       |       |
| Scroll                   | {{< X >}}                       |       |
| Select option            | {{< X >}}                       |       |
| Wait                     | {{< X >}}                       |       |
| Run API test             | {{< X >}}                       |       |
| Assert checkbox state    | {{< X >}}                       |       |
| Assert current URL       | {{< X >}}                       |       |
| Assert element attribute | {{< X >}}                       |       |
| Assert element content   | {{< X >}}                       |       |
| Assert element present   | {{< X >}}                       |       |
| Assert file download     | {{< X >}}                       |       |
| Assert page contains     | {{< X >}}                       |       |
| Assert page lacks        | {{< X >}}                       |       |
| Assert from JavaScript   | {{< X >}}                       |       |
| Extract from JavaScript  | {{< X >}}                       |       |
| Press key                | {{< X >}}                       |       |
| Type text                | {{< X >}}                       |       |
| Click                    | {{< X >}}*                      | *Click steps are supported, but may behave differently than in a full Synthetic Monitoring test run. |
| Hover                    | {{< X >}}*                      | *Hover steps are supported, but may behave differently than in a full Synthetic Monitoring test run. |

### 단계 리플레이에서 지원되지 않는 단계 유형 {#step-types-not-supported-by-step-replay}

| 단계 유형                | 단계 리플레이 지원 여부 |
|--------------------------|:------------------------:|
| Assert email             | 아직 지원되지 않음        |
| Assert requests          | 아직 지원되지 않음        |
| Extract from email body  | 아직 지원되지 않음        |
| Go to email link         | 아직 지원되지 않음        |
| Upload files             | 아직 지원되지 않음        |

### 디버거 권한 {#debugger-permission}

전체 Synthetic Monitoring 테스트 실행 환경과 최대한 유사하게 재현하기 위해, JavaScript 기반 단계나 키 입력 시뮬레이션과 같은 일부 단계는 리플레이 시 디버거 권한이 필요합니다.

확장 프로그램이 디버거 권한이 필요한 버전으로 처음 업데이트되면 권한 요청이 표시되며 권한이 승인될 때까지 확장 프로그램이 비활성화됩니다.
{{< img src="synthetics/browser_tests/recording__replay--accepting-permission_2.mp4" alt="디버거 권한 수락" video="true" height="400px" >}}
<p style="text-align: center;"><em>세 개의 점 {{< img src="icons/kebab.png" inline="true" style="width:14px;">}} 메뉴를 클릭하여 권한을 수락합니다.</em></p>

## 권한 {#permissions}

기본적으로, [Datadog Admin Role 및 Datadog Standard Role][15]을 가진 사용자만 Synthetic 브라우저 테스트를 생성, 편집 및 삭제할 수 있습니다. Synthetic 브라우저 테스트에 대한 생성, 편집 및 삭제 권한을 얻으려면 사용자를 두 가지 [기본 역할][15] 중 하나로 업그레이드하세요.

[사용자 지정 역할 기능][15]을 사용하는 경우, `synthetics_read` 및 `synthetics_write` 권한이 포함된 사용자 지정 역할에 사용자를 추가하세요.

### 액세스 제한 {#restrict-access}

[세분화된 액세스 제어][17]를 사용하여 역할, 팀 또는 개별 사용자를 기반으로 테스트에 액세스할 수 있는 사용자를 제한하세요.

1. 양식의 권한 섹션을 엽니다.
2. {{< ui >}}Edit Access{{< /ui >}}를 클릭합니다.
  {{< img src="synthetics/settings/grace_2.png" alt="프라이빗 위치 구성 양식에서 테스트에 대한 권한 설정" style="width:100%;" >}}
3. {{< ui >}}Restrict Access{{< /ui >}}를 클릭합니다.
4. 팀, 역할 또는 사용자를 선택합니다.
5. {{< ui >}}Add{{< /ui >}}를 클릭합니다.
6. 각 항목에 연결하려는 액세스 수준을 선택합니다.
7. {{< ui >}}Done{{< /ui >}}을 클릭합니다.

<div class="alert alert-info">Viewer 액세스 권한이 없어도 해당하는 프라이빗 위치의 결과를 조회할 수 있습니다.</div>

| 액세스 수준 | 테스트 구성 조회 | 테스트 구성 편집 | 테스트 결과 조회 | 테스트 실행 | 기록 조회 | 기록 편집 |
| ------------ | ----------------------- | ----------------------- | ------------------| --------- | -------------- | -------------- |
| No access    |                         |                         |                   |           |                |                |
| Viewer       | {{< X >}}               |                         | {{< X >}}         |           | {{< X >}}      |                |
| Editor       | {{< X >}}               | {{< X >}}               | {{< X >}}         | {{< X >}} | {{< X >}}      | {{< X >}}      |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/synthetics/private_locations/
[2]: /ko/continuous_testing/environments/proxy_firewall_vpn
[3]: /ko/help/
[4]: /ko/synthetics/settings/#global-variables
[5]: /ko/synthetics/browser_tests/test_steps#variables
[6]: /ko/api/latest/synthetics/#create-or-clone-a-test
[7]: http://daringfireball.net/projects/markdown/syntax
[8]: /ko/monitors/notify/variables/?tab=is_alert#conditional-variables
[9]: /ko/synthetics/notifications/
[10]: https://www.google.com/chrome
[11]: https://chrome.google.com/webstore/detail/datadog-test-recorder/kkbncfpddhdmkfmalecgnphegacgejoa
[12]: /ko/synthetics/browser_tests/test_steps/#assertion
[13]: /ko/synthetics/guide/explore-rum-through-synthetics/
[14]: /ko/synthetics/browser_tests/test_steps/
[15]: /ko/account_management/rbac#custom-roles
[16]: /ko/account_management/rbac/#create-a-custom-role
[17]: /ko/account_management/rbac/granular_access
[18]: https://support.microsoft.com/en-us/edge/add-turn-off-or-remove-extensions-in-microsoft-edge
[19]: /ko/synthetics/guide/how-synthetics-monitors-trigger-alerts/
[20]: /ko/real_user_monitoring/application_monitoring/browser/optimizing_performance/#lighthouse-audits