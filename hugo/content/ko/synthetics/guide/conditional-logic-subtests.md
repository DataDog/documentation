---
further_reading:
- link: /synthetics/browser_tests/advanced_options
  tag: 설명서
  text: 브라우저 테스트 단계에 대한 고급 옵션 구성
- link: /synthetics/browser_tests/test_steps#subtests
  tag: 설명서
  text: 브라우저 테스트 단계
- link: /synthetics/multistep
  tag: 설명서
  text: 다단계 API 테스트
products:
- icon: browser
  name: 브라우저 테스트
  url: /synthetics/browser_tests/
- icon: synthetics
  name: 다단계 API 테스트
  url: /synthetics/multistep/
- icon: mobile
  name: Mobile App Testing
  url: /synthetics/mobile_app_testing/
title: Synthetic 테스트에 조건부 로직 구현
---
{{< product-availability >}}

## 개요 {#overview}

조건부 분기를 사용하면 Synthetic Monitoring 테스트가 다양한 애플리케이션 상태에 적응하고 런타임 조건에 따라 서로 다른 경로를 실행할 수 있습니다. 단일 선형 시퀀스를 따르는 대신, 테스트는 실행할 단계, 건너뛸 단계 또는 실패 후 계속할 단계를 결정할 수 있습니다.

이 가이드에서는 조건부 분기에 대한 세 가지 사용 사례를 다룹니다. 각 사용 사례에는 다음 단계 실행 옵션 중 하나 이상이 적용됩니다.
- {{< ui >}}If this step fails, continue to next step{{< /ui >}}
- {{< ui >}}If this step fails, mark test as failed{{< /ui >}}
- {{< ui >}}If this step succeeds, stop this test and mark it as passed{{< /ui >}}
- {{< ui >}}Always run this step{{< /ui >}}

## 애플리케이션 상태에 따라 다른 테스트 경로 실행 {#run-different-test-paths-based-on-application-state}

애플리케이션이 A/B 테스트에서처럼 서로 다른 UI 상태를 표시할 수 있고, 마주한 상태에 따라 서로 다른 단계를 실행하는 단일 테스트를 원할 때 이 패턴을 사용하세요.

**예시 로직:**
- 여정 A 헤더가 발견되면 여정 A 단계를 실행합니다.
- 그렇지 않고 여정 B 헤더가 발견되면 여정 B 단계를 실행합니다.

이 패턴을 설정하려면 다음과 같이 합니다.

1. 여정 A를 나타내는 하위 테스트를 생성합니다.
   1. 여정 A 요소를 확인하는 단계를 추가합니다(예: 여정 A 헤더를 어설션하거나 클릭하는 단계). 
   1. 해당 하위 테스트 내에 나머지 여정 A 단계를 추가합니다.
2. 하위 테스트의 고급 옵션에서 다음을 구성합니다.
   - {{< ui >}}If this step fails, continue to next step{{< /ui >}}: 실패가 전체 테스트를 중단하지 않도록 방지합니다.
   - {{< ui >}}If this step fails, mark test as failed{{< /ui >}}: 기본적으로 선택되어 있습니다. 여정 A를 찾을 수 없을 때 테스트가 실패하지 않도록 이 옵션을 선택 해제합니다.
   - {{< ui >}}If this step succeeds, stop this test and mark it as passed{{< /ui >}}: 테스트를 종료하며 여정 A가 발견되면 다른 여정을 실행하지 않습니다.
3. 여정 B에 대한 두 번째 하위 테스트를 추가합니다. 이 하위 테스트에는 여정 B 요소를 확인하는 단계를 추가한 다음 여정 B 단계를 추가합니다.
4. 여정 B 하위 테스트에서 {{< ui >}}If this step fails, continue to next step{{< /ui >}}를 선택합니다. 어떤 여정도 발견되지 않을 때 테스트가 실패하도록 {{< ui >}}If this step fails, mark test as failed{{< /ui >}}을 선택된 상태로 유지합니다.
5. 테스트가 여정 A를 먼저 실행한 다음 여정 B를 실행하도록 하위 테스트 순서를 정합니다. 여정 A가 일치하면 테스트가 중지되고 통과합니다. 그렇지 않으면 여정 A의 하위 테스트는 전체 테스트를 실패시키지 않은 채 실패하고, 여정 B가 실행됩니다.

{{< img src="synthetics/guide/conditional_logic/subtests.png" alt="if/else 단계 실행 옵션을 보여주는 하위 테스트 구성" style="width:60%;" >}}

하위 테스트 구성 옵션에 대한 자세한 내용은 [하위 테스트][1]를 참조하세요.

## 사용 가능한 첫 번째 요소와 상호 작용 {#interact-with-the-first-available-element}

재고가 있는 제품 크기를 선택하거나 목록에서 첫 번째로 사용 가능한 항목을 선택하는 등 첫 번째로 사용 가능한 옵션과 상호 작용해야 할 때 이 패턴을 사용하세요.

**예시 로직:**
- 제품 A의 재고가 있으면 구매를 진행합니다.
- 그렇지 않고 제품 B의 재고가 있으면 제품 B로 진행합니다.
- 그렇지 않으면 다음으로 재고가 있는 제품으로 넘어갑니다.

이 패턴을 설정하려면 다음과 같이 합니다.

1. 대상 요소와 상호 작용하는 단계를 추가합니다(예: {{< ui >}}Add to Cart{{< /ui >}} 버튼 클릭 또는 {{< ui >}}Select a Size{{< /ui >}} 드롭다운에서 크기 선택).
2. 단계의 고급 옵션에서 사용 가능한 요소만 대상으로 하는 XPath 또는 CSS를 사용하여 {{< ui >}}User Specified Locator{{< /ui >}}를 설정합니다(예: `.size.available` 또는 재고 상태를 나타내는 클래스).
3. 일치하는 요소가 발견되지 않아도 테스트가 계속되도록 {{< ui >}}If this step fails, continue to next step{{< /ui >}}를 선택합니다. 그런 다음 테스트가 실패하지 않도록 기본적으로 선택되어 있는 {{< ui >}}If this step fails, mark test as failed{{< /ui >}}을 선택 해제합니다.
4. 다음 옵션(예: 다른 크기나 제품)을 시도하는 후속 단계나 하위 테스트를 추가합니다.
5. UI에 필터나 검색 기능이 있는 경우, 로케이터가 올바른 요소만 대상으로 하도록 먼저 사용 가능한 항목으로 페이지를 좁히는 단계를 추가합니다.

{{< img src="synthetics/guide/conditional_logic/if_this_step_fails.png" alt="continue to next step이 선택되고 mark test as failed가 선택 해제된 단계의 고급 옵션입니다." style="width:60%;" >}}

## 항상 특정 단계 실행 {#always-run-specific-steps}

로그아웃, 리소스 해제, 오류 상태 캡처와 같이 이전 결과와 관계없이 특정 단계를 항상 실행해야 할 때 이 패턴을 사용하세요.
**참고**: 브라우저 및 모바일 앱 테스트에만 적용됩니다.

이 패턴을 설정하려면 다음과 같이 합니다.

1. 정리 또는 해제 단계만 포함하는 하위 테스트를 테스트 끝에 추가합니다.
2. 하위 테스트의 고급 옵션에서 {{< ui >}}Always run this step{{< /ui >}}을 활성화합니다.
3. 테스트를 저장합니다. 이전 단계가 실패한 경우에도 정리 하위 테스트가 실행됩니다.

{{< img src="synthetics/guide/conditional_logic/always_run_step.png" alt="Always run this step이 활성화된 하위 테스트 고급 옵션" style="width:60%;" >}}

자세한 내용은 [실행 동작 설정][2]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/synthetics/browser_tests/advanced_options#subtests
[2]: /ko/synthetics/browser_tests/advanced_options#set-execution-behavior