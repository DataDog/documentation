---
further_reading:
- link: /api/latest/synthetics
  tag: API
  text: Synthetics API
- link: https://www.datadoghq.com/blog/private-synthetic-monitoring/
  tag: Blog
  text: Datadog Synthetic 비공개 위치를 사용하여 온프레미스 애플리케이션 테스트
- link: /synthetics/browser_tests
  tag: Documentation
  text: 브라우저 테스트 알아보기
title: 프로그래밍 방식으로 브라우저 테스트 관리
---
## Overview {#overview}

{{< partial name="synthetics/access-token-enforcement.html" >}}

애플리케이션을 엔드투엔드로 모니터링하는 것은 사용자 경험을 이해하는 데 매우 중요합니다. [Datadog 테스트 레코더][1]를 사용하면 이러한 복잡한 테스트 워크플로에 대한 구성을 간소화할 수 있습니다. 하지만 Synthetics 리소스를 프로그래밍 방식으로 관리하고 API 또는 [Terraform][14]을 통해 브라우저 테스트를 정의하고 싶을 수 있습니다.

## API로 브라우저 테스트 관리 {#manage-your-browser-tests-with-the-api}

Datadog은 먼저 Datadog UI에서 브라우저 테스트를 생성하고 API로 테스트 구성을 검색할 것을 권장합니다.

1. [브라우저 테스트를 생성][2]하고 [레코딩을 저장][3]합니다.
2. [모든 테스트 목록 가져오기 엔드포인트][4]를 사용하여 모든 Synthetic Monitoring 테스트 목록을 검색합니다.
3. `type: browser`을 기준으로 필터링하고 API로 관리하려는 브라우저 테스트의 `public_ids` 값을 검색합니다. 
4. [브라우저 테스트 가져오기 엔드포인트][5]를 사용하여 모든 브라우저 테스트의 구성 파일을 검색합니다.

브라우저 테스트 구성 파일을 나중에 사용하기 위해 저장하거나, 이를 사용하여 프로그래밍 방식으로 브라우저 테스트를 복제, 업데이트 및 삭제할 수 있습니다.

## Terraform으로 브라우저 테스트 관리 {#manage-your-browser-tests-with-terraform}

[Datadog Terraform 공급자][6]를 사용하여 Terraform 구성을 통해 프로그래밍 방식으로 브라우저 테스트 및 관련 Synthetics 리소스를 생성하고 관리할 수 있습니다. 또한 기존 리소스를 Terraform 구성으로 [가져오기][7]하거나 기존 리소스를 외부 [데이터 소스][9]로 참조할 수 있습니다.

### 브라우저 테스트 {#browser-tests}

[Synthetic 테스트 리소스][8]에서 `type`을 `browser`로 설정하면 Terraform을 통해 브라우저 테스트를 생성하고 관리할 수 있습니다. 

### 비공개 위치 {#private-locations}

사용자 지정 또는 보안 위치에서 Synthetic 테스트를 실행해야 하는 경우 [비공개 위치 리소스][10]를 사용하여 테스트를 실행할 비공개 위치를 생성하고 관리할 수 있습니다. [비공개 위치][11] 페이지에서 자세히 알아보세요.

### 전역 및 로컬 변수 {#global-and-local-variables}

[Synthetics 전역 변수 리소스][12]를 사용하여 테스트 간에 안전하게 공유할 수 있는 변수인 Synthetics 전역 변수를 생성하고 관리하세요. 또한 Synthetic 테스트 리소스에서 `type = "text"`를 사용해 [config_variable][16] 중첩 스키마를 정의하여 테스트별 [기본 제공 기능이 있는 로컬 변수][15]를 생성할 수도 있습니다.

### 동시성 제한 {#concurrency-cap}

[Synthetics 동시성 제한 리소스][13]를 사용하면 병렬로 실행되는 Synthetic 테스트 수를 제한할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://chrome.google.com/webstore/detail/datadog-test-recorder/kkbncfpddhdmkfmalecgnphegacgejoa
[2]: /ko/getting_started/synthetics/browser_test#create-a-browser-test
[3]: /ko/getting_started/synthetics/browser_test#create-recording
[4]: /ko/api/latest/synthetics/#get-the-list-of-all-tests
[5]: /ko/api/latest/synthetics/#get-a-browser-test
[6]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs
[7]: https://developer.hashicorp.com/terraform/cli/import
[8]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_test
[9]: https://developer.hashicorp.com/terraform/language/data-sources
[10]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_private_location
[11]: /ko/synthetics/private_locations
[12]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_global_variable
[13]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_concurrency_cap
[14]: https://www.terraform.io/
[15]: https://docs.datadoghq.com/ko/synthetics/api_tests/http_tests/?tab=requestoptions#create-local-variables
[16]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_test#nested-schema-for-config_variable