---
aliases:
- /ko/tests/test_parallelization/
description: Test Optimization 데이터를 사용하여 CI 노드나 워커에 테스트 파일을 분산함으로써 CI 테스트 시간을 단축하세요.
further_reading:
- link: https://www.datadoghq.com/blog/ci-cd-optimization/
  tag: 블로그
  text: Datadog CI/CD Optimization으로 더 빠르게 배포하고, 안정성을 개선하며, CI 비용 관리하기
title: 테스트 병렬화
---
## 개요 {#overview}

Test Parallelization은 CI 노드나 로컬 워커 간에 테스트 파일을 분산하여 테스트 실행 시간을 단축하고 CI 리소스를 보다 효율적으로 사용할 수 있도록 돕습니다. 이 기능은 Test Optimization의 테스트 기간 데이터를 사용하여 워크로드를 균형 있게 조정하므로 CI 노드가 거의 동시에 완료됩니다.

Test Parallelization을 [Test Impact Analysis][1]와 함께 사용하여 CI 비용을 추가로 절감하세요. Test Impact Analysis는 코드 변경의 영향을 받지 않는 테스트를 건너뜁니다. Test Parallelization은 남은 워크로드에 맞춰 CI 노드 수를 자동으로 축소합니다. 이를 통해 불필요한 러너를 프로비저닝하고 설정하는 데 드는 비용과 시간을 절약할 수 있습니다.

## 설정 {#setup}

테스트 병렬화를 설정하기 전에 [Test Optimization][2]을 설정하세요. 필요시 테스트 병렬화와 함께 사용할 계획이라면 [Test Impact Analysis][1]도 설정하세요. 그런 다음 [CI 공급자, 언어 및 프레임워크를 선택][3]하고 지침을 따릅니다.

## 호환성 {#compatibility}

Test Parallelization은 다음 언어 및 프레임워크에서 지원됩니다.

| 언어 | 프레임워크 | 최소 라이브러리 버전 |
| -------- | ---------- | ----------------------- |
| Ruby     | RSpec, Minitest | `datadog-ci` gem `1.42.0` 이상 |
| Python   | pytest | `ddtrace` 패키지 `4.11.0` 이상 |
| JavaScript | Cucumber.js, Cypress, Jest, Mocha, Playwright, Vitest, WebdriverIO | `dd-trace` 패키지 `6.14.0` 이상 |

[WebdriverIO](/tests/test_parallelization/setup/?prog_lang=javascript&platform=webdriverio#webdriverio)는 Mocha 또는 Jasmine과 함께 로컬 러너가 필요합니다.

## 작동 방식 {#how-it-works}

테스트 병렬화는 `ddtest` CLI를 사용하여 테스트를 계획하고 실행합니다.

1. 해당 워크플로, 스위트 및 실행 환경에 대한 새로운 `.testoptimization/` 계획을 생성하려면 `ddtest plan`을 한 번 실행합니다.
2. 테스트를 실행하는 각 CI 작업에서 `.testoptimization/` 디렉터리를 공유합니다.
3. 각 CI 작업에서 `ddtest run --ci-node <CI_NODE_INDEX>`를 실행하여 해당 CI 노드에 할당된 파일만 실행합니다.

단일 노드 및 다중 노드 예시는 [테스트 병렬화 설정][3]을 참조하세요.

## 다음 단계 {#next-steps}

{{< whatsnext desc="ddtest를 설치하고, CI 공급자를 구성하며, 테스트 병렬화가 테스트 파일을 분할하는 방식을 사용자 지정하세요." >}}
{{< nextlink href="/tests/test_parallelization/setup/" >}}테스트 병렬화 설정{{< /nextlink >}}
{{< nextlink href="/tests/test_parallelization/configuration/" >}}테스트 병렬화 구성{{< /nextlink >}}
{{< nextlink href="/tests/test_parallelization/best_practices/" >}}테스트 병렬화 모범 사례{{< /nextlink >}}
{{< nextlink href="/tests/test_parallelization/troubleshooting/" >}}테스트 병렬화 문제 해결{{< /nextlink >}}
{{< /whatsnext >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tests/test_impact_analysis/
[2]: /ko/tests/setup/
[3]: /ko/tests/test_parallelization/setup/