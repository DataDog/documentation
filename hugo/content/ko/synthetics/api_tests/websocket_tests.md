---
algolia:
  category: Documentation
  rank: 70
  subcategory: Synthetic API Tests
  tags:
  - websocket
  - websocket test
  - websocket tests
aliases: null
description: 공개 및 내부 API 엔드포인트 모니터링을 위한 WebSocket 요청 시뮬레이션
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: 블로그
  text: Datadog Synthetic Monitoring 소개
- link: https://www.datadoghq.com/blog/udp-websocket-api-tests/
  tag: 블로그
  text: 지연 시간에 민감한 애플리케이션 모니터링을 위한 UDP 및 WebSocket 테스트 실행
- link: https://learn.datadoghq.com/courses/intro-to-synthetic-tests
  tag: 학습 센터
  text: Synthetic 테스트 소개
- link: /synthetics/guide/synthetic-test-monitors
  tag: 설명서
  text: Synthetic 테스트 모니터링에 대해 알아보기
title: WebSocket 테스트
---
## 개요 {#overview}

WebSocket 테스트를 사용하면 엔드포인트에서 선제적으로 WebSocket 연결을 열어 응답 및 전체 응답 시간이나 예상 헤더와 같은 정의된 조건을 확인할 수 있습니다.

WebSocket 테스트는 네트워크 외부 또는 내부에서 테스트를 실행하려는 사용자의 선호도에 따라 [관리형](#select-locations) 위치와 [프라이빗 위치][1] 모두에서 실행될 수 있습니다. WebSocket 테스트는 일정에 따라, 온디맨드로 또는 [CI/CD 파이프라인][2] 내에서 직접 실행할 수 있습니다.

## 구성 {#configuration}

다음 옵션 중 하나를 사용하여 테스트를 생성할 수 있습니다

- **템플릿에서 테스트 생성하기**:
   
     1. 미리 입력된 템플릿 중 하나 위로 마우스를 가져가고 {{< ui >}}View Template{{< /ui >}}를 클릭합니다. 테스트 세부 정보, 요청 세부 정보, 어설션, 경보 조건 및 모니터링 설정이 포함된, 사전에 채워진 설정 정보가 표시되는 사이드 패널이 열립니다.
     2. {{< ui >}}\+ Create Test{{< /ui >}}를 클릭하여 {{< ui >}}Define Request{{< /ui >}} 페이지를 열면 사전에 채워진 구성 옵션을 검토하고 편집할 수 있습니다. 표시되는 필드는 테스트 처음 생성 시 제공되는 필드와 동일합니다.
     3. {{< ui >}}Save Details{{< /ui >}}를 클릭하여 API 테스트를 제출합니다.<br /><br>
        {{< img src="getting_started/synthetics/synthetics_templates_api_video.mp4" alt="템플릿이 표시된 Synthetics API 테스트 랜딩 페이지의 동영상" video="true" >}}

- **처음부터 테스트 빌드하기**:

    1. 테스트를 처음부터 빌드하려면 {{< ui >}}\+ Start from scratch{{< /ui >}} 템플릿을 클릭한 다음 `WebSocket` 요청 유형을 선택합니다.
    1. 테스트를 실행할 {{< ui >}}URL{{< /ui >}}를 지정합니다.
    1. 테스트에서 보낼 문자열을 입력합니다. 
    1. {{< ui >}}Advanced Options{{< /ui >}} (선택 사항)를 테스트에 추가합니다.<br /><br>

   {{< tabs >}}

   {{% tab "요청 옵션" %}}
   * {{< ui >}}Timeout{{< /ui >}}: 테스트 시간 초과로 간주하기까지의 시간을 초 단위로 지정합니다.
   * {{< ui >}}Request headers{{< /ui >}}: WebSocket 연결을 시작하는 HTTP 요청에 추가할 헤더를 정의합니다. 기본 헤더(예: `user-agent` 헤더)를 재정의할 수도 있습니다.
   * {{< ui >}}Cookies{{< /ui >}}: WebSocket 연결을 시작하는 HTTP 요청에 추가할 쿠키를 정의합니다. `<COOKIE_NAME1>=<COOKIE_VALUE1>; <COOKIE_NAME2>=<COOKIE_VALUE2>` 형식을 사용하여 여러 개의 쿠키를 설정합니다.

   {{% /tab %}}

   {{% tab "인증" %}}

   * {{< ui >}}HTTP Basic Auth{{< /ui >}}: HTTP 기본 인증 자격 증명을 추가합니다.

   {{% /tab %}}

   {{< /tabs >}}

</br>

  5. {{< ui >}}Name{{< /ui >}} WebSocket 테스트의 이름을 지정합니다.
  6. WebSocket 테스트에 환경 {{< ui >}}Tags{{< /ui >}} 및 기타 태그를 추가합니다. 그런 다음 이러한 태그를 사용하여 [Synthetic Monitoring & Continuous Testing 페이지][3]에서 Synthetic 테스트를 필터링할 수 있습니다.
  7. {{< ui >}}Send{{< /ui >}}를 클릭하여 요청 구성을 테스트합니다. 화면 오른쪽에 응답 미리보기가 표시됩니다.

     {{< img src="synthetics/api_tests/websocket_test_config_2.png" alt="WebSocket 요청 정의" style="width:90%;" >}}

  8. {{< ui >}}Save Test{{< /ui >}}를 클릭하여 API 테스트를 제출합니다.

### 스니펫 {#snippets}

{{% synthetics-api-tests-snippets %}}

### 어설션 정의 {#define-assertions}

어설션은 예상되는 테스트 결과가 무엇인지 정의합니다. {{< ui >}}Test URL{{< /ui >}}을 클릭하면 `response time`에 대한 기본 어설션이 추가됩니다. 모니터링할 테스트에 대해 최소한 하나의 어설션을 정의해야 합니다.

| 유형            | 연산자                                                                         | 값 유형                        |
|-----------------|----------------------------------------------------------------------------------|-----------------------------------|
| 응답 시간   | `is less than`                                                                   | _정수 (ms)_                    |
| 문자열 응답 | `contains`, `does not contain`, `is`, `is not`, <br> `matches`, `does not match` | _문자열_ <br> _[정규식][4]_        |
| 헤더          | `contains`, `does not contain`, `is`, `is not`, <br> `matches`, `does not match` | _문자열_ <br> _[정규식][4]_        |

응답 미리보기를 직접 선택하거나 {{< ui >}}New Assertion{{< /ui >}}를 클릭하여 어설션을 생성하세요. WebSocket 테스트당 최대 20개의 어설션을 생성할 수 있습니다.

{{< img src="synthetics/api_tests/websocket_assertions.png" alt="WebSocket 테스트의 성공 또는 실패를 판정하는 어설션 정의" style="width:90%;" >}}

어설션에서 `OR` 논리를 수행하려면 `matches regex` 또는 `does not match regex` 비교 연산자를 사용하여 `(0|100)`와 같이 동일한 어설션 유형의 여러 예상 값을 포함하는 정규식을 정의하세요. 문자열 응답 또는 헤더 어설션의 값이 0 또는 100이면 테스트 결과가 성공입니다.

테스트에 응답 본문에 대한 어설션이 포함되어 있지 않으면 본문 페이로드가 삭제되고 Synthetics Worker가 설정한 제한 시간 내에서 요청에 대한 관련 응답 시간을 반환합니다.

테스트에 응답 본문에 대한 어설션이 포함되어 있고 시간 초과 제한에 도달할 경우, `Assertions on the body/response cannot be run beyond this limit` 오류가 나타납니다.

### 위치 선택 {#select-locations}

WebSocket 테스트를 실행할 {{< ui >}}Locations{{< /ui >}}를 선택하세요. WebSocket 테스트는 네트워크 외부 또는 내부에서 테스트를 실행하려는 사용자의 선호도에 따라 관리형 위치와 [프라이빗 위치][1] 모두에서 실행될 수 있습니다.

{{% managed-locations %}}

### 테스트 주기 지정 {#specify-test-frequency}

WebSocket 테스트는 다음과 같이 실행할 수 있습니다.

* **일정에 따라** 실행하여 사용자가 가장 중요한 엔드포인트에 항상 액세스할 수 있도록 합니다. Datadog이 WebSocket 테스트를 실행할 빈도를 선택하세요.
* [**CI/CD 파이프라인 내에서**][2] 결함이 있는 코드가 고객 경험에 영향을 미칠지에 대한 염려 없이 전송을 시작할 수 있습니다.
* **온디맨드**로 실행하면 팀에 가장 적합한 시간에 테스트를 실행할 수 있습니다.

{{% synthetics-alerting-monitoring %}}

{{% synthetics-downtimes %}}

{{% synthetics-variables %}}

### 변수 사용 {#use-variables}

WebSocket 테스트의 URL, 고급 옵션 및 어설션에서 [{{< ui >}}Settings{{< /ui >}} 페이지에 정의된 전역 변수][4]를 사용할 수 있습니다.

변수 목록을 표시하려면 원하는 필드에 `{{`을 입력하세요.

## 테스트 실패 {#test-failure}

하나 이상의 어설션을 충족하지 않거나 요청이 초기에 실패한 경우 테스트는 `FAILED`로 간주됩니다. 경우에 따라 엔드포인트에 대해 어설션을 테스트하지 않고도 테스트가 실패할 수 있습니다.

WebSocket 오류 코드의 전체 목록은 [API 테스트 오류][9]를 참조하세요.

## 권한 {#permissions}

기본적으로 [Datadog Admin 및 Datadog Standard 역할][10]을 가진 사용자만 Synthetic WebSocket 테스트를 생성, 편집 및 삭제할 수 있습니다. Synthetic WebSocket 테스트의 생성, 편집 및 삭제 권한을 얻으려면 사용자 계정을 두 [기본 역할][10] 중 하나로 업그레이드하세요.

[사용자 지정 역할 기능][11]을 사용하는 경우 `synthetics_read` 및 `synthetics_write` 권한이 포함된 사용자 지정 역할에 사용자를 추가하세요.

### 액세스 제한 {#restrict-access}

{{% synthetics_grace_permissions %}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/synthetics/private_locations
[2]: /ko/synthetics/cicd_integrations
[3]: /ko/synthetics/search/#search
[4]: /ko/synthetics/settings/#global-variables
[5]: /ko/monitors/notify/#configure-notifications-and-automations
[6]: https://www.markdownguide.org/basic-syntax/
[7]: /ko/monitors/notify/?tab=is_recoveryis_alert_recovery#conditional-variables
[8]: /ko/synthetics/guide/synthetic-test-monitors
[9]: /ko/synthetics/api_tests/errors/#websocket-errors
[10]: /ko/account_management/rbac/
[11]: /ko/account_management/rbac#custom-roles