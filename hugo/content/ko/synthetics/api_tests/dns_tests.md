---
algolia:
  category: Documentation
  rank: 70
  subcategory: Synthetic API Tests
  tags:
  - dns
  - dns test
  - dns tests
aliases:
- /ko/synthetics/dns_test
- /ko/synthetics/dns_check
description: DNS 레코드의 확인 가능성 및 조회 시간 모니터링
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: 블로그
  text: Datadog Synthetic Monitoring 소개
- link: https://www.datadoghq.com/blog/monitor-dns-with-datadog/
  tag: 블로그
  text: Datadog을 사용한 DNS 모니터링
- link: /getting_started/synthetics/api_test
  tag: 설명서
  text: API 테스트 시작하기
- link: /synthetics/private_locations
  tag: 설명서
  text: 내부 엔드포인트의 DNS 확인 테스트
- link: /synthetics/guide/synthetic-test-monitors
  tag: 설명서
  text: Synthetic 테스트 모니터링에 대해 알아보기
title: DNS 테스트
---
## 개요 {#overview}

DNS 테스트를 사용하면 원하는 네임서버를 통해 DNS 레코드의 확인 가능성 및 조회 시간을 사전에 모니터링할 수 있습니다. 확인이 예상보다 느리거나 DNS 서버가 예상치 못한 A, AAAA, CNAME, TXT 또는 MX 항목으로 응답하는 경우, Datadog은 실패에 대한 세부 정보가 포함된 경보를 보내 문제의 근본 원인을 신속하게 파악하고 해결할 수 있도록 합니다.

DNS 테스트는 네트워크 외부 또는 내부에서 테스트를 실행하려는 사용자의 선호도에 따라 [관리형](#select-locations) 위치와 [프라이빗 위치][1] 모두에서 실행될 수 있습니다. DNS 테스트는 일정에 따라, 온디맨드로 또는 [CI/CD 파이프라인][2] 내에서 직접 실행할 수 있습니다.

## 구성 {#configuration}

다음 옵션 중 하나를 사용하여 테스트를 생성할 수 있습니다

- **템플릿에서 테스트 생성하기**:
   
     1. 미리 입력된 템플릿 중 하나 위로 마우스를 가져가고 {{< ui >}}View Template{{< /ui >}}를 클릭합니다. 이렇게 하면 {{< ui >}}Test Details{{< /ui >}}, {{< ui >}}Request Details{{< /ui >}}, {{< ui >}}Assertions{{< /ui >}}, {{< ui >}}Alert Conditions{{< /ui >}}, {{< ui >}}Monitor Settings{{< /ui >}} 등 사전에 채워진 구성 정보가 표시되는 사이드 패널이 열립니다.
     2. {{< ui >}}\+ Create Test{{< /ui >}}를 클릭하여 {{< ui >}}Define Request{{< /ui >}} 페이지를 열면 사전에 채워진 구성 옵션을 검토하고 편집할 수 있습니다. 표시되는 필드는 테스트 처음 생성 시 제공되는 필드와 동일합니다.
     3. {{< ui >}}Save Details{{< /ui >}}를 클릭하여 API 테스트를 제출합니다.<br /><br>

        {{< img src="getting_started/synthetics/synthetics_templates_api_video.mp4" alt="템플릿이 표시된 Synthetics API 테스트 랜딩 페이지의 동영상" video="true" >}}

- **처음부터 테스트 빌드하기**:

   1. 테스트를 처음부터 빌드하려면 {{< ui >}}\+ Start from scratch{{< /ui >}} 템플릿을 클릭한 다음 DNS 요청 유형을 선택합니다.
   1. 테스트에서 쿼리할 {{< ui >}}Domain{{< /ui >}}을 지정합니다. 예를 들어, `www.example.com`입니다.
   1. 사용할 {{< ui >}}DNS Server{{< /ui >}}를 지정하며(선택 사항), 도메인 이름이나 IP 주소를 사용할 수 있습니다. 지정하지 않으면 DNS 테스트는 `8.8.8.8`을 사용하여 확인을 수행하며, `1.1.1.1` 및 내부 AWS DNS 서버로 대체됩니다.
   1. DNS 서버 {{< ui >}}Port{{< /ui >}}를 지정합니다(선택 사항). 지정하지 않으면 DNS 서버 포트는 기본적으로 53으로 설정됩니다.
   1. 테스트 시간 초과로 간주하기까지의 시간을 초단위로 지정합니다(선택 사항).
   1. {{< ui >}}Name{{< /ui >}} DNS 테스트를 수행합니다.
   1. DNS 테스트에 환경 {{< ui >}}Tags{{< /ui >}} 및 기타 태그를 추가합니다. 그런 다음 이러한 태그를 사용하여 [Synthetic Monitoring & Continuous Testing 페이지][3]에서 Synthetic 테스트를 필터링할 수 있습니다.
   1. {{< ui >}}Test Domain{{< /ui >}}를 클릭하여 요청 구성을 테스트합니다. 화면 오른쪽에 응답 미리보기가 표시됩니다.<br /><br>

   {{< img src="synthetics/api_tests/synthetics_dns_test_domain.png" alt="DNS 쿼리 정의" style="width:90%;" >}}
   
   1. {{< ui >}}Save Test{{< /ui >}}를 클릭하여 API 테스트를 제출합니다.

### 스니펫 {#snippets}

{{% synthetics-api-tests-snippets %}}

### 어설션 정의 {#define-assertions}

어설션은 예상되는 테스트 결과가 무엇인지 정의합니다. {{< ui >}}Test URL{{< /ui >}}를 클릭하면 `response time` 및 사용 가능한 레코드에 대한 기본 어설션이 추가됩니다. 모니터링할 테스트에 대해 최소한 하나의 어설션을 정의해야 합니다.

| 유형                | 레코드 유형                                                     | 연산자                                           | 값 유형                 |
|---------------------|-----------------------------------------------------------------|----------------------------------------------------|----------------------------|
| 응답 시간       |                                                                 | `is less than`                                     | _정수(ms)_             |
| 사용 가능한 모든 레코드        | A 유형, AAAA 유형, CNAME 유형, MX 유형, NS 유형, TXT 유형 | `is`, `contains`, <br> `matches`, `does not match` | _문자열_ <br> _[정규식][4]_ |
| 최소 하나의 레코드 | A 유형, AAAA 유형, CNAME 유형, MX 유형, NS 유형, TXT 유형 | `is`, `contains`, <br> `matches`, `does not match` | _문자열_ <br> _[정규식][4]_ |

**참고**: SOA 레코드는 Synthetic 테스트를 사용하여 테스트할 수 없습니다.

{{< ui >}}New Assertion{{< /ui >}}을 클릭하거나 응답 미리보기를 직접 클릭하여 API 테스트당 최대 20개의 어설션을 생성할 수 있습니다.

{{< img src="synthetics/api_tests/assertions_dns.png" alt="DNS 테스트의 성공 또는 실패를 판단할 어설션 정의" style="width:90%;" >}}

어설션에서 `OR` 논리를 수행하려면 `matches regex` 비교기를 사용하여 `(0|100)`와 같이 동일한 어설션 유형에 대한 여러 예상 값이 포함된 정규식을 정의하세요. 사용 가능한 모든 레코드 또는 최소 하나의 레코드 어설션 값이 0 또는 100이면 테스트 결과가 성공입니다.

테스트에 응답 본문에 대한 어설션이 포함되어 있지 않으면 본문 페이로드가 삭제되고 Synthetics Worker가 설정한 제한 시간 내에서 요청에 대한 관련 응답 시간을 반환합니다.

테스트에 응답 본문에 대한 어설션이 포함되어 있고 시간 초과 제한에 도달할 경우, `Assertions on the body/response cannot be run beyond this limit` 오류가 나타납니다.

### 위치 선택 {#select-locations}

DNS 테스트를 실행할 {{< ui >}}Locations{{< /ui >}}를 선택합니다. DNS 테스트는 공용 도메인 또는 사설 도메인 모니터링 선호도에 따라 관리형 위치와 [프라이빗 위치][1] 모두에서 실행할 수 있습니다.

{{% managed-locations %}}

### 테스트 주기 지정 {#specify-test-frequency}

DNS 테스트는 다음과 같이 실행할 수 있습니다:

* **일정에 따라** 가장 중요한 서비스를 사용자가 항상 액세스할 수 있도록 합니다. Datadog이 DNS 테스트를 실행할 빈도를 선택합니다.
* [**CI/CD 파이프라인 내**][2].
* **온디맨드**로 실행하면 팀에 가장 적합한 시간에 테스트를 실행할 수 있습니다.

{{% synthetics-alerting-monitoring %}}

{{% synthetics-downtimes %}}

{{% synthetics-variables %}}

### 변수 사용 {#use-variables}

DNS 테스트의 URL, 고급 옵션 및 어설션에서 [{{< ui >}}Settings{{< /ui >}} 페이지에 정의된 전역 변수][9]를 사용할 수 있습니다.

변수 목록을 표시하려면 원하는 필드에 `{{`을 입력하세요.

## 테스트 실패 {#test-failure}

하나 이상의 어설션을 충족하지 않거나 요청이 초기에 실패한 경우 테스트는 `FAILED`로 간주됩니다. 경우에 따라 엔드포인트에 대해 어설션을 테스트하지 않고도 테스트가 실패할 수 있습니다.

DNS 오류 코드의 전체 목록은 [API 테스트 오류][12]를 참조하세요.

## 권한 {#permissions}

기본적으로 [Datadog Admin 및 Datadog Standard 역할][10]을 가진 사용자만 Synthetic DNS 테스트를 생성, 편집 및 삭제할 수 있습니다. Synthetic DNS 테스트에 대한 생성, 편집 및 삭제 권한을 얻으려면 사용자를 두 [기본 역할][10] 중 하나로 업그레이드하세요.

[사용자 지정 역할 기능][11]을 사용하는 경우, `synthetics_read` 및 `synthetics_write` 권한이 포함된 사용자 지정 역할에 사용자를 추가하세요.

### 액세스 제한 {#restrict-access}

{{% synthetics_grace_permissions %}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/synthetics/private_locations
[2]: /ko/synthetics/cicd_integrations
[3]: /ko/synthetics/search/#search
[4]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions
[5]: /ko/monitors/notify/#configure-notifications-and-automations
[6]: https://www.markdownguide.org/basic-syntax/
[7]: /ko/monitors/notify/?tab=is_recoveryis_alert_recovery#conditional-variables
[8]: /ko/synthetics/guide/synthetic-test-monitors
[9]: /ko/synthetics/settings/#global-variables
[10]: /ko/account_management/rbac/
[11]: /ko/account_management/rbac#custom-roles
[12]: /ko/synthetics/api_tests/errors/