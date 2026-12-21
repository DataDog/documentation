---
aliases:
- /ko/mobile_testing/mobile_app_tests/steps
- /ko/mobile_app_testing/mobile_app_tests/steps
- /ko/synthetics/mobile_app_testing/mobile_app_tests/webview/
description: 모바일 테스트 녹화에서 단계를 자동으로 기록하고 수동으로 설정하는 방법을 알아보세요.
further_reading:
- link: /synthetics/mobile_app_testing/
  tag: 설명서
  text: Synthetic 모바일 테스트 개요
- link: /synthetics/mobile_app_testing/mobile_app_tests/advanced_options
  tag: 설명서
  text: 모바일 테스트의 고급 옵션 개요
title: Mobile App Testing 단계
---
## 개요 {#overview}

단계는 테스트에서 실행하려는 개별적으로 기록된 상호 작용 또는 어설션을 나타냅니다. 단계를 정의하려면 {{< ui >}}Start Recording{{< /ui >}}을 클릭하고 평소처럼 장치를 조작하거나 {{< ui >}}Assertion{{< /ui >}} 또는 {{< ui >}}Interaction{{< /ui >}}을 클릭하여 단계를 수동으로 만듭니다. 

## 장치 실행 {#launch-a-device}

녹화를 시작하고 단계를 추가하려면 드롭다운 메뉴에서 모바일 앱 테스트를 실행할 장치를 선택하고 {{< ui >}}Launch Device{{< /ui >}}을 클릭합니다. 

{{< img src="mobile_app_testing/launch_device.png" alt="모바일 테스트를 실행할 장치 선택" style="width:60%" >}}

테스트 대기 시간을 줄이기 위해 가용성이 가장 높은 장치를 보려면 {{< ui >}}Show only available devices. Available devices load faster{{< /ui >}}을 선택합니다. 

### Notifications {#notifications}

{{< ui >}}Launch a device to start recording{{< /ui >}} 모달에서 녹색 {{< ui >}}Device Connection Notification{{< /ui >}} 버튼을 클릭하면 장치가 준비되었을 때와 비활성 상태로 인해 장치 사용 시간이 곧 초과될 때 알림을 받을 수 있습니다.

## 자동으로 기록된 단계 {#automatically-recorded-steps}

{{< ui >}}Start Recording{{< /ui >}}을 클릭하면 Datadog이 장치에서 수행하는 모든 상호 작용을 자동으로 기록하고 왼쪽에 있는 단계 목록에 표시합니다.

녹화를 중지하려면 {{< ui >}}Stop Recording{{< /ui >}}을 클릭합니다.

### 웹뷰 내 단계 기록 {#record-steps-inside-webviews}

일부 모바일 앱은 인앱 결제, 로그인 페이지 또는 고객 센터와 같은 웹 콘텐츠를 웹뷰에 포함합니다. 웹뷰 모드를 사용하여 네이티브 UI 요소뿐 아니라 이러한 웹뷰 내부 요소에 대한 상호 작용과 어설션도 기록하세요.

iOS 16.4 이상이 설치된 장치에서는 앱이 웹뷰에 `isInspectable = true`을 설정한 경우에만 레코더가 웹뷰를 일관되게 감지합니다. 자세한 내용은 [앱의 콘텐츠 검사 활성화][14]에 대한 Apple 문서를 참조하세요.

웹뷰에서 단계를 기록하려면 다음을 수행합니다.

1. 웹뷰 페이지가 포함된 앱의 테스트 녹화를 시작합니다.
2. 레코더가 웹뷰를 감지하면 토글이 나타납니다. {{< ui >}}Webview mode{{< /ui >}}를 클릭합니다.
3. 브라우저 테스트와 동일한 방식으로 단계를 기록합니다.
4. 웹뷰 단계 기록을 마치면 {{< ui >}}Native mode{{< /ui >}}을 클릭합니다.

웹뷰 모드에서 기록된 단계에는 단계 목록에 {{< ui >}}WebView{{< /ui >}} 태그가 표시됩니다.

{{< img src="mobile_app_testing/test_steps/webview.mp4" alt="사용자가 웹뷰를 열고 웹뷰 모드로 전환한 다음 그 안에서 단계를 기록하는 모바일 앱 녹화" video=true >}}

## 수동으로 추가된 단계 {#manually-added-steps}

장치와 직접 상호 작용하여 단계를 자동으로 생성하는 것 외에도 [요소 검사기](#element-inspector), [어설션](#assertion), [상호 작용](#interaction)을 사용하여 수동으로 단계를 생성할 수 있습니다. 이전에 기록된 단계를 클릭하여 업데이트하거나 단계 목록에서 위아래로 드래그하여 [단계 순서를 변경](#manage-step-order)할 수도 있습니다.

### 요소 검사기 {#element-inspector}

요소 검사기를 사용하면 요소 계층 구조를 시각화하고, 속성을 복사하며, 요소를 타겟팅하여 XML을 사용해 상호 작용 단계를 생성할 수 있습니다.

테스트 레코더로 이동하여 장치를 실행하고 {{< ui >}}Element Inspector{{< /ui >}} 버튼을 클릭하여 이 기능을 사용할 수 있습니다. 요소 검사기를 사용하여 다음 작업을 수행할 수 있습니다.

- **요소 트리 시각화**: 애플리케이션의 전체 요소 계층 구조를 확인하여 명확하고 구조화된 개요를 파악합니다.
- **속성 복사**: 요소 이름이나 XPATH 값과 같은 속성을 검사기에서 직접 복사합니다.
- **요소 타겟팅**: 요소 트리 내에서 요소를 선택하여 _탭_ 또는 _스크롤_과 같은 단계를 생성합니다. 

{{< img src="mobile_app_testing/element_inspector_3.mp4" alt="모바일 앱 테스트에서 요소 검사기를 보여주는 동영상" style="width:60%; height:300px;" video="true" >}}

### 어설션 {#assertion}

어설션을 사용하면 테스트 흐름의 특정 섹션 내에 표시되는(또는 표시되지 않는) 콘텐츠를 검증할 수 있습니다.


{{< img src="mobile_app_testing/assertions.png" alt="모바일 테스트의 어설션 옵션" style="width:60%;" >}}


단계를 생성하려면 어설션 유형을 선택합니다.

{{< tabs >}}
{{% tab "활성 화면의 요소 테스트" %}}

#### 요소의 콘텐츠 테스트 {#test-an-elements-content}

이 어설션 단계를 생성하면 모바일 앱 테스트가 페이지 요소를 선택하고 특정 값을 포함하는지 확인합니다. 

{{% /tab %}}
{{% tab "활성 화면 콘텐츠 테스트" %}}

#### 활성 화면에 특정 텍스트가 있는지 테스트 {#test-that-some-text-is-present-on-the-active-screen}

이 어설션 단계를 생성하면 모바일 앱 테스트가 `Value` 필드에 지정한 텍스트가 현재 기록 중인 페이지에 있는지 확인합니다.

#### 활성 화면에 특정 텍스트가 없는지 테스트 {#test-that-some-text-is-not-present-on-the-active-screen}

이 어설션 단계를 생성하면 모바일 앱 테스트가 `Value` 필드에 지정한 텍스트가 현재 기록 중인 페이지에 **없는지** 확인합니다.

{{% /tab %}}
{{< /tabs >}}

### 상호작용 {#interaction}

장치 어설션을 기반으로 단계를 자동으로 기록하는 것 외에도 {{< ui >}}Interaction{{< /ui >}}을 클릭하여 단계를 수동으로 생성할 수 있습니다. 

{{< img src="mobile_app_testing/test_steps/mobile_app_interaction_2.png" alt="상호 작용 단계를 추가할 작업 유형 선택" style="width:60%;" >}}

#### 두 번 탭 {#double-tap}

모바일 애플리케이션에서 요소를 두 번 탭하여 상호작용하면 단계가 기록됩니다.

{{< img src="mobile_app_testing/test_steps/double_tap_2.mp4" alt="모바일 테스트에서 두 번 탭 단계 기록" style="width:60%" video=true >}}

#### 장치 회전 {#rotate-device}

단계에 이름을 추가하고 {{< ui >}}Portrait{{< /ui >}} 또는 {{< ui >}}Landscape{{< /ui >}} 모드를 선택합니다.

{{< img src="mobile_app_testing/rotate_device.png" alt="모바일 테스트에서 장치 회전 단계 기록" style="width:60%" >}}

#### 스크롤 {#scroll}

모바일 앱 테스트는 상호작용이 필요한 요소로 자동으로 스크롤합니다. 대부분의 경우 스크롤 단계를 수동으로 추가할 필요가 없습니다. 무한 스크롤과 같은 추가 상호작용을 트리거해야 할 때 스크롤 단계를 사용하세요.

모바일 앱 테스트가 수직 및 수평으로 스크롤할 픽셀 수를 지정하세요.

{{< img src="mobile_app_testing/scroll_step.png" alt="모바일 테스트 기록의 스크롤 단계" style="width:60%;" >}}

기본적으로 {{< ui >}}Scroll{{< /ui >}} 단계는 전체 페이지를 스크롤합니다. 특정 요소(예: 특정 `<div>`)에서 스크롤해야 하는 경우 {{< ui >}}Starting Element{{< /ui >}}을 클릭하고 모바일 앱 테스트가 스크롤할 요소를 선택하세요.

#### 요소로 스크롤 {#scroll-to-element}

이 작업을 사용하면 특정 요소로 수평 또는 수직으로 스크롤할 수 있습니다.

{{< img src="mobile_app_testing/test_steps/scroll_to_element_3.mp4" alt="모바일 테스트에서 요소로 스크롤 기록" style="width:60%" video=true >}}

#### 탭 {#tap}

모바일 애플리케이션에서 요소를 탭하여 상호작용하면 단계가 기록됩니다.

{{< img src="mobile_app_testing/test_steps/tap_2.mp4" alt="모바일 테스트에서 탭 단계 기록" video=true >}}

#### 텍스트 입력 {#type-text}

모바일 애플리케이션의 텍스트 입력 필드와 상호작용하고, 이름을 추가하고, 값을 설정하면 단계가 기록됩니다.

{{< img src="mobile_app_testing/test_steps/type_text_2.mp4" alt="모바일 테스트에서 텍스트 입력 단계 기록" video=true >}}

수동으로 추가된 단계에서 사용 가능한 모든 변수를 보려면 `{{`를 입력 필드에 입력합니다.

{{< img src="mobile_app_testing/injecting_variable.png" alt="모바일 테스트에서 변수를 사용하기 위한 텍스트 입력 단계" style="width:25%" >}}

자동으로 기록된 단계에서 변수를 사용하려면, 기록하는 동안 단계 이름을 추가하고 입력할 변수 값을 지정하세요. 

#### 뒤로 가기 누르기 {#press-back}

모바일 애플리케이션 아래의 {{< ui >}}Back{{< /ui >}} 버튼과 상호작용하면 단계가 기록됩니다. Android에서만 사용 가능합니다.

{{< img src="mobile_app_testing/test_steps/press_back_2.mp4" alt="모바일 테스트에서 뒤로 가기 누르기 단계 기록" video=true >}}

#### 요소에서 변수 추출 {#extract-variable-from-element}

이 작업을 통해 요소의 값을 추출하고 변수로 저장할 수 있습니다.

{{< img src="/mobile_app_testing/test_steps/extract_variable_from_element_2.mp4" alt="모바일 테스트에서 요소로부터 변수를 추출하는 방법 기록" style="width:60%" video=true >}}

#### 딥 링크 열기 {#open-deep-link}

단계에 이름을 추가하고 딥 링크 URI를 입력합니다.

{{< img src="mobile_app_testing/open_deep_link.png" alt="모바일 테스트에서 딥 링크 열기 단계 기록" style="width:60%" >}}

#### 애플리케이션 재시작 {#restart-application}

이 작업을 통해 애플리케이션을 재시작할 수 있습니다.
이 작업은 애플리케이션을 다시 설치하는 것이 아니라 애플리케이션을 닫았다가 다시 실행합니다. 

{{< img src="mobile_app_testing/test_steps/restart_application_2.mp4" alt="애플리케이션 재시작 방법 기록" style="width:60%" video=true >}}

#### 대기 {#wait}

페이지나 페이지 요소가 로드되는 데 60초 이상 걸린다는 것을 알고 있는 경우, 최대 300초의 대기 단계를 추가할 수 있습니다.

{{< img src="mobile_app_testing/wait_step.png" alt="모바일 테스트의 대기 단계 기록" style="width:60%;" >}}

기본적으로 모바일 앱 테스트는 60초의 시간 제한을 두고 페이지가 완전히 로드될 때까지 기다린 후 단계나 다음 단계를 수행합니다. 이 추가 시간은 모바일 앱 테스트 기록의 **모든 실행**에 체계적으로 추가됩니다.

#### Wi-Fi 전환 {#toggle-wi-fi}

이 작업을 통해 테스트 내에서 Wi-Fi를 활성화하거나 비활성화하여 인터넷 연결 유무에 따른 애플리케이션 성능을 모니터링할 수 있습니다.

{{< img src="mobile_app_testing/test_steps/toggle_wifi.png" alt="Wi-Fi 켜기/끄기 상호작용 단계" style="width:60%" >}}

#### HTTP 요청 {#http-requests}

모바일 앱 테스트의 일부로 HTTP 요청을 실행하고, [어설션](#add-assertions)을 추가하고, [변수를 추출](#extract-a-variable-from-the-response)할 수 있습니다. [제한적 네트워크][8]를 사용하는 경우, Synthetic Monitoring 모바일 테스트에서 HTTP 단계를 실행할 수 있도록 필수 IP 주소 범위를 허용 목록에 추가해야 합니다.

**참고**: Synthetic Monitoring 모바일 테스트에서 HTTP 단계를 복사하여 Synthetic Monitoring 브라우저 테스트에 재사용할 수 있습니다. 그러나 브라우저 테스트에서 모바일 테스트로 단계를 복사하는 것은 지원되지 않습니다.

{{< img src="mobile_app_testing/test_steps/http_interaction.png" alt="모바일 앱 테스트 상호작용 HTTP 테스트 실행" style="width:70%;" >}}

HTTP 요청 정의:

1. 테스트하려는 URL을 입력합니다.
2. 선택 사항으로 {{< ui >}}Advanced Options{{< /ui >}} 항목을 지정합니다.
   
   {{< tabs >}}

   {{% tab "요청 옵션" %}}

   * {{< ui >}}Follow redirects{{< /ui >}}: 이 옵션을 선택하면 HTTP 테스트가 요청을 수행할 때 최대 10번의 리디렉션을 따라갑니다.
   * {{< ui >}}Ignore server certificate error{{< /ui >}}: 이 옵션을 선택하면 SSL 인증서를 검증할 때 오류가 발생하더라도 HTTP 테스트가 연결을 계속 진행합니다.
   * {{< ui >}}Request headers{{< /ui >}}: HTTP 요청에 추가할 헤더를 정의합니다. 기본 헤더(예: `user-agent` 헤더)를 재정의할 수도 있습니다.
   * {{< ui >}}Cookies{{< /ui >}}: HTTP 요청에 추가할 쿠키를 정의합니다. `<COOKIE_NAME1>=<COOKIE_VALUE1>; <COOKIE_NAME2>=<COOKIE_VALUE2>` 형식을 사용하여 여러 개의 쿠키를 설정합니다.

   {{% /tab %}}

   {{% tab "인증" %}}

   * {{< ui >}}Client certificate{{< /ui >}}: 클라이언트 인증서와 연결된 개인 키를 업로드하여 mTLS를 통해 인증합니다.
   * {{< ui >}}HTTP Basic Auth{{< /ui >}}: HTTP 기본 인증 자격 증명을 추가합니다.
   * {{< ui >}}Digest Auth{{< /ui >}}: Digest 인증 자격 증명을 추가합니다. 
   * {{< ui >}}AWS Signature{{< /ui >}}: AWS 액세스 키 ID와 시크릿 액세스 키를 추가합니다.
   * {{< ui >}}NTLM{{< /ui >}}: NTLM 인증 자격 증명을 추가합니다. NTLMv2와 NTLMv1을 모두 지원합니다.
   * {{< ui >}}OAuth 2.0{{< /ui >}}: 권한 부여 유형({{< ui >}}Client credentials{{< /ui >}} 또는 {{< ui >}}Resource owner password{{< /ui >}})을 선택합니다.

   {{% /tab %}}

   {{% tab "쿼리 파라미터" %}}

   * {{< ui >}}Encode parameters{{< /ui >}}: 인코딩이 필요한 쿼리 파라미터의 이름과 값을 추가합니다. 

   {{% /tab %}}

   {{% tab "요청 본문" %}}

   * {{< ui >}}Body type{{< /ui >}}: HTTP 요청에 추가하려는 요청 본문 유형(`text/plain`, `application/json`, `text/xml`, `text/html`, `application/x-www-form-urlencoded`, `GraphQL` 또는 `None`)을 선택합니다.
   * {{< ui >}}Request body{{< /ui >}}: HTTP 요청 본문의 내용을 추가합니다. 요청 본문은 최대 50 KB로 제한됩니다.

   {{% /tab %}}

   {{% tab "프록시" %}}

   * {{< ui >}}Proxy URL{{< /ui >}}: HTTP 요청이 통과해야 하는 프록시의 URL을 지정합니다(`http://<YOUR_USER>:<YOUR_PWD>@<YOUR_IP>:<YOUR_PORT>`).
   * {{< ui >}}Proxy Header{{< /ui >}}: 프록시에 대한 HTTP 요청에 포함할 헤더를 추가합니다.

   {{% /tab %}}
  
   {{% tab "개인정보 보호" %}}

   * {{< ui >}}Do not save response body{{< /ui >}}: 런타임에 응답 본문이 저장되지 않도록 하려면 이 옵션을 선택합니다. 이렇게 하면 테스트 결과에 민감한 데이터가 표시되지 않게 할 수 있지만, 실패 시 문제 해결이 더 어려워질 수 있습니다. 전체 보안 권장 사항은 [Synthetic Monitoring 데이터 보안][1]을 참조하세요.

[1]: /ko/data_security/synthetics
   {{% /tab %}}

   {{< /tabs >}}
   </br>
3. {{< ui >}}Send{{< /ui >}}를 클릭하여 요청 구성을 시험해 봅니다. 응답 미리보기가 나타납니다.

{{< img src="mobile_app_testing/test_steps/http_mobile_request.png" alt="HTTP 요청 생성" style="width:80%;" >}}

##### 어설션 추가 {#add-assertions}

어설션은 예상되는 테스트 결과가 무엇인지 정의합니다. {{< ui >}}Send{{< /ui >}} 클릭 시 테스트 응답을 기반으로 `status code`, `response time` 및 `header` `content-type`에 대한 기본 어설션이 추가됩니다. 모바일 앱 테스트의 HTTP 단계에서는 어설션이 선택 사항입니다.

| 유형            | 연산자                                                                                                               | 값 유형                                               |
|-----------------|------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------|
| `body`          | `contains`, `does not contain`, `is`, `is not`, <br> `matches`, `does not match`, <br> [`jsonpath`][11], [`xpath`][12] | _문자열_ <br> _[Regex][13]_ <br> _문자열_, _[Regex][13]_ |
| `header`        | `contains`, `does not contain`, `is`, `is not`, <br> `matches`, `does not match`                                       | _문자열_ <br> _[Regex][13]_                              |
| `response time` | `is less than`                                                                                                         | _정수(ms)_                                           |
| `status code`   | `is`, `is not`                                                                                                         | _정수_                                                |

`content-encoding` 헤더 값이 `br`, `deflate`, `gzip` 및 `identity`인 경우 HTTP 요청은 본문을 압축 해제할 수 있습니다.

- 테스트에 응답 본문에 대한 어설션이 포함되어 있지 않으면 본문 페이로드가 폐기되고, Synthetics Worker가 설정한 제한 시간 내에 해당 요청의 응답 시간이 반환됩니다.

- 테스트에 응답 본문에 대한 어설션이 포함되어 있고 제한 시간에 도달하면 `Assertions on the body/response cannot be run beyond this limit` 오류가 나타납니다.

{{< img src="synthetics/browser_tests/assertions.png" alt="브라우저 테스트의 성공 또는 실패를 판단할 어설션을 정의하세요." style="width:80%;" >}}

{{< ui >}}New Assertion{{< /ui >}}을 클릭하거나 응답 미리보기를 직접 클릭하여 단계당 최대 20개의 어설션을 생성할 수 있습니다.

##### 응답에서 변수 추출 {#extract-a-variable-from-the-response}

선택적으로, HTTP 요청의 응답 헤더나 본문을 구문 분석하여 응답에서 변수를 추출할 수 있습니다. 변수 값은 HTTP 요청 단계가 실행될 때마다 업데이트됩니다. 생성된 변수는 브라우저 테스트의 [다음 단계](#use-variables)에서 사용할 수 있습니다.

변수 구문 분석을 시작하려면 {{< ui >}}Extract a variable from response content{{< /ui >}}을 클릭하세요.

1. **변수 이름**을 입력합니다. 변수 이름에는 대문자, 숫자, 밑줄만 사용할 수 있으며 최소 3자여야 합니다.
2. 응답 헤더에서 변수를 추출할지 응답 본문에서 추출할지 결정합니다.

   * **응답 헤더**에서 값 추출: HTTP 요청의 전체 응답 헤더를 변수 값으로 사용하거나 [`regex`][13]로 구문 분석합니다.
   * **응답 본문**에서 값 추출: HTTP 요청의 전체 응답 본문을 변수 값으로 사용하거나 [`regex`][13], [`JSONPath`][11] 또는 [`XPath`][12]로 구문 분석합니다.

{{< img src="synthetics/browser_tests/extracted_variable.png" alt="응답에서 추출된 변수" style="width:80%;" >}}

</br>

테스트 단계의 추가 구성에 대한 자세한 내용은 [모바일 앱 테스트 단계의 고급 옵션][4]을 참조하세요.

### 하위 테스트 {#subtests}

기존 워크플로를 재사용하려면 다른 모바일 앱 테스트 내에서 모바일 앱 테스트를 실행할 수 있으며, 최대 2단계까지 중첩할 수 있습니다.

기존 모바일 앱 테스트를 하위 테스트로 사용하려면 {{< ui >}}Subtest{{< /ui >}}을 클릭하고 드롭다운 메뉴에서 모바일 앱 테스트를 선택한 다음 {{< ui >}}Add Subtest{{< /ui >}}를 클릭합니다.

{{< img src="mobile_app_testing/example_subtest.png" alt="하위 테스트로 추가할 모바일 테스트 선택" style="width:60%" >}}

상위 테스트에서 하위 테스트의 변수를 재정의하려면 상위 테스트 수준에서 생성된 변수의 이름을 하위 테스트에 있는 변수의 이름과 동일하게 지정합니다. 변수는 항상 처음에 할당된 값을 사용합니다. 

하위 테스트의 고급 옵션에 대한 자세한 내용은 [모바일 앱 테스트 단계의 고급 옵션][5]을 참조하세요.

하위 테스트를 독립적으로 실행하는 것이 의미가 없다면 일시 중지할 수 있습니다. 테스트는 계속해서 상위 테스트의 일부로 호출되며 개별적으로 실행되지 않습니다. 자세한 내용은 [테스트 모음 전체에서 브라우저 테스트 여정 재사용][6]을 참조하세요.

#### 단계 미리 보기 {#step-preview}

모바일 테스트에 하위 테스트를 추가할 때 {{< ui >}}steps{{< /ui >}} 드롭다운을 클릭하면 하위 테스트 내의 각 단계를 미리 볼 수 있습니다.

{{< img src="mobile_app_testing/test_steps/subtest_mobile_preview_steps.png" alt="하위 테스트 추가 및 기존 하위 테스트 선택 또는 단계에서 추출" style="width:60%" >}}

모바일 테스트에 하위 테스트를 추가한 후 하위 테스트를 클릭하면 하위 테스트 내의 각 단계를 다시 미리 볼 수 있습니다.

{{< img src="mobile_app_testing/test_steps/subtest_preview_steps_click.png" alt="하위 테스트 선택 시 단계 미리 보기" style="width:60%" >}}

## 변수 {#variables}

{{% synthetics-variables %}}

**참고**: 하위 테스트를 다른 테스트로 가져오면 하위 테스트에 정의된 모든 변수가 기본 테스트에 상속됩니다.
이러한 변수를 재정의하려면 하위 테스트 내의 변수와 동일한 이름으로 상위 테스트에 변수를 만듭니다. 

### 전역 변수 사용 {#use-global-variables}

[{{< ui >}}Settings{{< /ui >}}에 정의된 전역 변수][4]를 모바일 앱 테스트 세부 정보의 {{< ui >}}Advanced Options{{< /ui >}}뿐만 아니라 테스트 기록에서도 사용하여 로컬 변수를 정의할 수 있습니다. 사용 가능한 변수 목록을 보려면 `{{`를 입력합니다.

기록을 시작하기 전에 사용자 여정에서 사용할 변수를 정의해야 합니다.

기록하는 동안 사용 가능한 변수를 테스트 단계에 직접 삽입할 수 있습니다.

## 단계 순서 관리 {#manage-step-order}

개별 단계를 드래그 앤 드롭하여 새 단계의 순서를 수동으로 변경하는 대신, 기록의 특정 스테이지에서 테스트 단계에 커서를 설정하고 추가 단계를 삽입할 수 있습니다. 

1. 기록된 두 테스트 단계 사이로 마우스를 가져간 다음 {{< ui >}}Add Steps here{{< /ui >}}를 클릭합니다. 테스트 단계 위에 파란색 선이 나타납니다. 
2. 추가 [테스트 단계](#automatically-recorded-steps)를 기록하거나 [단계를 수동으로](#manually-added-steps) 추가합니다.
3. 테스트 단계 위에 추가 단계를 모두 추가했으면 {{< ui >}}Clear{{< /ui >}}을 클릭하여 종료합니다.

{{< img src="mobile_app_testing/test_steps/manage_step_order_2.mp4" alt="추가 단계를 앞에 삽입할 테스트 단계에 커서 설정" video=true >}}

## 기록 편집 {#edit-a-recording}

저장된 모바일 기록 편집 방법:

- [Synthetic Monitoring > Tests.][7]로 이동합니다.
- 이전에 저장된 모바일 테스트를 클릭합니다.
- 왼쪽 패널에서 비디오 아이콘을 클릭한 다음 edit recording을 클릭합니다.
- 삭제하거나 재생할 단계 하나 또는 여러 개를 선택한 다음 {{< ui >}}Save & Quit{{< /ui >}}을 클릭합니다.

{{< img src="mobile_app_testing/test_steps/edit_recording_2.png" alt="모바일 기록 편집 및 다중 선택 기능 사용" width="70%" >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/mobile_app_testing/mobile_app_tests/#variables
[2]: /ko/synthetics/settings/#global-variables
[3]: /ko/synthetics/guide/browser-tests-totp/
[4]: /ko/mobile_app_testing/mobile_app_tests/advanced_options
[5]: /ko/mobile_app_testing/mobile_app_tests/advanced_options#subtests
[6]: /ko/synthetics/guide/reusing-browser-test-journeys/
[7]: https://app.datadoghq.com/synthetics/tests
[8]: /ko/synthetics/mobile_app_testing/mobile_app_tests/restricted_networks/
[11]: https://restfulapi.net/json-jsonpath/
[12]: https://www.w3schools.com/xml/xpath_syntax.asp
[13]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions
[14]: https://developer.apple.com/documentation/safari-developer-tools/enabling-inspecting-content-in-your-apps