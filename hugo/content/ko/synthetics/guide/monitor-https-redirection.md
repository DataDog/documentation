---
further_reading:
- link: /synthetics/api_tests/http_tests
  tag: 설명서
  text: HTTP 테스트 생성
title: HTTP 요청이 HTTPS로 리디렉션되는지 모니터링
---
## 개요 {#overview}

HTTP 트래픽이 HTTPS로 리디렉션되는지 모니터링하는 것은 사용자가 API 엔드포인트 및 애플리케이션에 연결할 때 연결이 암호화되도록 보장하는 데 중요합니다.

### HTTPS 리디렉션 모니터링 {#monitor-your-https-redirection}

설정에 따라 생성된 {{< ui >}}Response Preview{{< /ui >}} 탭의 Headers 아래에서 HTTPS로의 리디렉션을 `location`으로 확인하거나 {{< ui >}}Body{{< /ui >}}에서 `"https:"===window.location.protocol`로 확인할 수 있습니다.

HTTP 트래픽이 HTTPS로 리디렉션되는지 모니터링하려면.

1. HTTP 테스트를 생성하고 [요청을 정의][1]합니다.
2. {{< ui >}}Test URL{{< /ui >}}을 클릭합니다. 응답 미리보기는 {{< ui >}}Request Preview{{< /ui >}} 및 {{< ui >}}Response Preview{{< /ui >}}을 생성합니다.
3. HTTPS로의 리디렉션에 대한 어설션을 추가합니다.
    - 응답 미리보기에서 `location` 헤더를 클릭하여 `location` 헤더에 대한 어설션을 정의합니다. 예를 들어, {{< ui >}}Headers{{< /ui >}} 아래에서 `http://datadoghq.com`에 대한 `location` 헤더는 `https://datadoghq.com`입니다.
    
    {{< img src="synthetics/guide/monitor-https-redirections/location-header-https.png" alt="응답 미리보기의 Location 헤더" style="width:100%;" >}}
    - Alternatively, define an assertion on the response body by clicking {{< ui >}}\+ New Assertion{{< /ui >}}. Select {{< ui >}}body{{< /ui >}} {{< ui >}}contains{{< /ui >}} and paste `"https:"===window.location.protocol` in the text field. 
    {{< img src="synthetics/guide/monitor-https-redirections/https-assertion.png" alt="어설션 정의" style="width:100%;" >}}

나머지 테스트 생성 워크플로를 완료하고 HTTP 테스트를 저장합니다. 

알림을 정의한 후에는 HTTP 트래픽이 HTTPS로 올바르게 리디렉션되지 않을 때 Datadog이 사용자에게 경고할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/getting_started/synthetics/api_test/#define-request