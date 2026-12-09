---
algolia:
  category: Documentation
  rank: 70
  subcategory: Synthetic API Tests
  tags:
  - grpc
  - grpc test
  - grpc tests
description: 공개 및 내부 API 엔드포인트 모니터링을 위해 gRPC 요청을 시뮬레이션합니다.
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: 블로그
  text: Datadog Synthetic Monitoring 소개
- link: https://www.datadoghq.com/blog/grpc-health-check-datadog-synthetic-monitoring/
  tag: 블로그
  text: Datadog으로 gRPC API 모니터링
- link: https://learn.datadoghq.com/courses/intro-to-synthetic-tests
  tag: 학습 센터
  text: Synthetic 테스트 소개
- link: /synthetics/multistep
  tag: 설명서
  text: 다단계 API 테스트로 gRPC 요청 연결
- link: /synthetics/private_locations
  tag: 설명서
  text: 내부 엔드포인트에서 gRPC 테스트 실행
- link: /synthetics/guide/synthetic-test-monitors
  tag: 설명서
  text: Synthetic 테스트 모니터링에 대해 알아보기
title: gRPC 테스트
---
## 개요 {#overview}

gRPC 테스트를 사용하면 gRPC 서비스와 서버를 선제적으로 모니터링할 수 있습니다. 두 가지 유형 중에서 선택할 수 있습니다.

동작 검사
: 애플리케이션의 API 엔드포인트에 gRPC 요청을 보내 응답과 전체 응답 시간, 헤더, 본문 콘텐츠 등 정의된 조건을 검증합니다.

상태 검사
: gRPC 상태 검사는 gRPC 서비스의 상태를 보고하기 위한 표준입니다. gRPC 서버 및 서비스가 응답 가능하고 실행 중이며 원격 프로시저 호출(RPC)을 처리할 수 있는지 확인합니다.<br><br>gRPC 상태 검사를 구현하면 Datadog에 `.proto` 파일을 제공하지 않고도 gRPC 상태 검사 테스트를 실행할 수 있습니다. 자세한 내용은 gRPC 커뮤니티에서 공유하는 [예시 상태 검사 `.proto` 파일][1]을 참조하세요.

gRPC 테스트는 네트워크 외부 또는 내부에서 테스트를 실행하려는 사용자의 선호도에 따라 [관리형](#select-locations) 위치와 [프라이빗 위치][2] 모두에서 실행될 수 있습니다. gRPC 테스트는 일정에 따라, 온디맨드로 또는 [CI/CD 파이프라인][3] 내에서 직접 실행할 수 있습니다.

## 구성 {#configuration}

다음 옵션 중 하나를 사용하여 테스트를 생성할 수 있습니다

   - **템플릿에서 테스트 생성하기**:

       1. 미리 입력된 템플릿 중 하나 위로 마우스를 가져가고 {{< ui >}}View Template{{< /ui >}}를 클릭합니다. 테스트 세부 정보, 요청 세부 정보, 어설션, 경보 조건 및 모니터링 설정이 포함된, 사전에 채워진 설정 정보가 표시되는 사이드 패널이 열립니다.
       2. {{< ui >}}\+ Create Test{{< /ui >}}를 클릭하여 {{< ui >}}Define Request{{< /ui >}} 페이지를 열면 사전에 채워진 구성 옵션을 검토하고 편집할 수 있습니다. 표시되는 필드는 테스트 처음 생성 시 제공되는 필드와 동일합니다.
       3. {{< ui >}}Save Details{{< /ui >}}를 클릭하여 API 테스트를 제출합니다.<br /><br>
          {{< img src="getting_started/synthetics/synthetics_templates_api_video.mp4" alt="템플릿이 표시된 Synthetics API 테스트 랜딩 페이지의 동영상" video="true" >}}

   - **처음부터 테스트 빌드하기**:

       1. 테스트를 처음부터 빌드하려면 {{< ui >}}\+ Start from scratch{{< /ui >}} 템플릿을 클릭한 다음 `gRPC` 요청 유형을 선택합니다.
       2. 테스트를 실행할 {{< ui >}}Host{{< /ui >}} 및 {{< ui >}}Port{{< /ui >}}를 지정합니다. 기본 gRPC 포트는 `50051`입니다.
       3. 단항 호출을 수행하려면 {{< ui >}}Behavior Check{{< /ui >}}를 선택하고, 상태 검사를 수행하려면 {{< ui >}}Health Check{{< /ui >}}을 선택합니다.<br /><br>

      {{< tabs >}}
      {{% tab "동작 검사" %}}

동작 검사의 경우 {{< ui >}}Server Reflection{{< /ui >}}를 지정하거나 gRPC 서버를 정의하는 [{{< ui >}}Proto File{{< /ui >}}을 업로드][101]합니다. 메서드를 선택하고 요청 메시지를 포함합니다. Datadog은 스트리밍 메서드를 지원하지 않습니다.<br /><br>

{{< img src="synthetics/api_tests/grpc_behavior_check_test_2.png" alt="gRPC 요청 정의" style="width:90%;" >}}

[101]: https://grpc.io/docs/what-is-grpc/introduction/#working-with-protocol-buffers

      {{% /tab %}}
      {{% tab "상태 검사" %}}

상태 검사의 경우 서비스 이름을 입력합니다. gRPC 서버에 상태 검사 요청을 보내려면 이 필드를 비워 둡니다.<br /><br>

{{< img src="synthetics/api_tests/grpc_health_check_test_2.png" alt="gRPC 요청 정의" style="width:90%;" >}}

      {{% /tab %}}
      {{< /tabs >}}

   4. 테스트에 {{< ui >}}Advanced Options{{< /ui >}}(선택 사항)를 추가합니다.

      {{< tabs >}}
      {{% tab "요청 옵션" %}}

- {{< ui >}}Time out{{< /ui >}}: 테스트 시간 초과로 간주하기까지의 시간을 초 단위로 지정합니다.
- {{< ui >}}Ignore server certificate error{{< /ui >}}: SSL 인증서 검증 중 오류가 발생하더라도 gRPC 테스트에서 연결을 계속하도록 선택합니다.
- {{< ui >}}gRPC metadata{{< /ui >}}: 서비스 간에 메타데이터를 전달할 수 있도록 gRPC 요청에 메타데이터를 추가하고 정의합니다.

      {{% /tab %}}
      {{% tab "인증" %}}

- {{< ui >}}Client certificate{{< /ui >}}: 클라이언트 인증서(`.crt`) 및 연결된 개인 키(`.key`)를 `PEM` 형식으로 업로드하여 mTLS를 통해 인증합니다.

<br/>

인증서를 변환하기 위해 `openssl` 라이브러리를 사용할 수 있습니다. 예를 들어 `PKCS12` 인증서를 `PEM` 형식의 개인 키 및 인증서로 변환합니다.

```bash
   openssl pkcs12 -in <CERT>.p12 -out <CERT_KEY>.key -nodes -nocerts
   openssl pkcs12 -in <CERT>.p12 -out <CERT>.cert -nokeys
```

      {{% /tab %}}
      {{< /tabs >}}

   5. {{< ui >}}Name{{< /ui >}} gRPC 테스트를 설정합니다.

   6. gRPC 테스트에 Environment {{< ui >}}Tags{{< /ui >}} 및 기타 태그를 추가합니다. 그런 다음 이러한 태그를 사용하여 [Synthetic Monitoring & Continuous Testing 페이지][4]에서 Synthetic 테스트를 필터링할 수 있습니다.

   7. {{< ui >}}Invoke{{< /ui >}}를 클릭하여 요청 구성을 테스트합니다. 화면 오른쪽에 응답 미리보기가 표시됩니다.

   8. {{< ui >}}Save Test{{< /ui >}}를 클릭하여 API 테스트를 제출합니다.

### 스니펫 {#snippets}

{{% synthetics-api-tests-snippets %}}

### 어설션 정의 {#define-assertions}

어설션은 예상되는 테스트 결과가 무엇인지 정의합니다. {{< ui >}}Send{{< /ui >}}을 클릭하면 획득한 응답을 기반으로 `response time`에 대한 어설션이 추가됩니다. 모니터링할 테스트에 대해 최소한 하나의 어설션을 정의해야 합니다.

{{< tabs >}}
{{% tab "동작 검사" %}}

| 유형 | 연산자 | 값 유형 |
|---|---|---|
| 응답 시간 | `is less than` | _정수(ms)_ |
| gRPC 응답 | `contains`, `does not contain`, `is`, `is not`, <br> `matches`, `does not match`, <br> [`jsonpath`][1], [`xpath`][2] | _문자열_ <br> _[정규식][3]_ |
| gRPC 메타데이터 | `is`, `is not`, `contains`, `does not contain`, `matches regex`, `does not match regex`, `does not exist` | _정수(ms)_ <br> _[정규식][3]_ |

{{< ui >}}New Assertion{{< /ui >}}을 클릭하거나 응답 미리보기를 직접 클릭하여 API 테스트당 최대 20개의 어설션을 생성할 수 있습니다.

{{< img src="synthetics/api_tests/assertions_grpc_behavior_check_blur.png" alt="gRPC 테스트의 성공 또는 실패를 판단할 어설션 정의" style="width:90%;" >}}

[1]: https://restfulapi.net/json-jsonpath/
[2]: https://www.w3schools.com/xml/xpath_syntax.asp
[3]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions

{{% /tab %}}
{{% tab "상태 검사" %}}

| 유형 | 연산자 | 값 유형 |
|---|---|---|
| 응답 시간 | `is less than` | _정수(ms)_ |
| 상태 검사 상태 | `is`, `is not` | _정수(ms)_ |
| gRPC 메타데이터 | `is`, `is not`, `contains`, `does not contain`, `matches regex`, `does not match regex`, `does not exist` | _정수(ms)_ |

{{< ui >}}New Assertion{{< /ui >}}을 클릭하거나 응답 미리보기를 직접 클릭하여 API 테스트당 최대 20개의 어설션을 생성할 수 있습니다.

{{< img src="synthetics/api_tests/assertions_grpc_health_check.png" alt="gRPC 테스트의 성공 또는 실패를 판단할 어설션 정의" style="width:90%;" >}}

{{% /tab %}}
{{< /tabs >}}

테스트에 응답 본문에 대한 어설션이 포함되어 있지 않으면 본문 페이로드가 삭제되고 Synthetics Worker가 설정한 제한 시간 내에서 요청에 대한 관련 응답 시간을 반환합니다.

테스트에 응답 본문에 대한 어설션이 포함되어 있고 시간 초과 제한에 도달할 경우, `Assertions on the body/response cannot be run beyond this limit` 오류가 나타납니다.

### 위치 선택 {#select-locations}

gRPC 테스트를 실행할 {{< ui >}}Locations{{< /ui >}}를 선택합니다. gRPC 테스트는 네트워크 외부 또는 내부에서 테스트를 실행하려는 사용자의 선호도에 따라 관리형 위치와 [프라이빗 위치][2] 모두에서 실행될 수 있습니다.

{{% managed-locations %}}

### 테스트 주기 지정 {#specify-test-frequency}

gRPC 테스트는 다음과 같이 실행할 수 있습니다.

* **일정에 따라** 가장 중요한 서비스를 사용자가 항상 액세스할 수 있도록 합니다. Datadog이 gRPC 테스트를 실행할 빈도를 선택합니다.
* [**CI/CD 파이프라인 내에서**][3] 결함이 있는 코드가 고객 경험에 영향을 미칠까 걱정하지 않고 배포를 시작할 수 있습니다.
* **온디맨드**로 실행하면 팀에 가장 적합한 시간에 테스트를 실행할 수 있습니다.

{{% synthetics-alerting-monitoring %}}

{{% synthetics-downtimes %}}

{{% synthetics-variables %}}

### 변수 사용 {#use-variables}

gRPC 테스트의 URL, 고급 옵션 및 어설션에서 [{{< ui >}}Settings{{< /ui >}} 페이지에 정의된 전역 변수][9]를 사용할 수 있습니다.

변수 목록을 표시하려면 원하는 필드에 `{{`을 입력하세요.

## 테스트 실패 {#test-failure}

하나 이상의 어설션을 충족하지 않거나 요청이 초기에 실패한 경우 테스트는 `FAILED`로 간주됩니다. 경우에 따라 엔드포인트에 대해 어설션을 테스트하지 않고도 테스트가 실패할 수 있습니다.

gRPC 오류 코드의 전체 목록은 [API 테스트 오류][10]를 참조하세요.

## 권한 {#permissions}

기본적으로 [Datadog Admin 및 Datadog Standard 역할][11]을 가진 사용자만 Synthetic gRPC 테스트를 생성, 편집 및 삭제할 수 있습니다. Synthetic gRPC 테스트에 대한 생성, 편집 및 삭제 권한을 얻으려면 사용자를 두 가지 [기본 역할][11] 중 하나로 업그레이드합니다.

[사용자 지정 역할 기능][12]을 사용하는 경우 `synthetics_read` 및 `synthetics_write` 권한이 포함된 사용자 지정 역할에 사용자를 추가하세요.

### 액세스 제한 {#restrict-access}

{{% synthetics_grace_permissions %}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://github.com/grpc/grpc/blob/master/doc/health-checking.md
[2]: /ko/synthetics/private_locations
[3]: /ko/synthetics/cicd_testing
[4]: /ko/synthetics/search/#search
[5]: /ko/monitors/notify/#configure-notifications-and-automations
[6]: https://www.markdownguide.org/basic-syntax/
[7]: /ko/monitors/notify/?tab=is_recoveryis_alert_recovery#conditional-variables
[8]: /ko/synthetics/guide/synthetic-test-monitors
[9]: /ko/synthetics/settings/#global-variables
[10]: /ko/synthetics/api_tests/errors/#grpc-errors
[11]: /ko/account_management/rbac/
[12]: /ko/account_management/rbac#custom-roles