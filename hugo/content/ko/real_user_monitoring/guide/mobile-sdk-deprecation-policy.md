---
description: RUM SDK의 타임라인, 지원 기간, 마이그레이션 지침을 포함한 Datadog 모바일 SDK 지원 중단 정책을 이해하세요.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: 설명서
  text: 탐색기에서 RUM 데이터 시각화하기
- link: /real_user_monitoring/guide/mobile-sdk-upgrade
  tag: 설명서
  text: Datadog 모바일 SDK 업그레이드
title: RUM 모바일 SDK 지원 중단 정책
---
## 개요 {#overview}

Datadog은 사용자를 위해 견고하고 최신 상태인 모바일 개발 생태계를 유지하는 것이 중요하다는 점을 이해합니다. 다음 모바일 지원 중단 정책은 Datadog 모바일 SDK의 지속적인 개선과 안정성을 보장합니다. 이러한 지원 중단 방식은 업계 모범 사례를 따르면서 사용자에게 합리적인 전환 기간을 제공합니다.

## 버전 관리 {#versioning}
Datadog 모바일 SDK는 [시맨틱 버전 관리][1]를 따릅니다. 메이저 버전의 변경은 공개 API 또는 동작에 대한 하위 호환성이 없는 변경을 의미합니다.

한 메이저 버전에서 다음 버전으로 업데이트할 때는 [SDK 업그레이드 가이드라인][2]을 면밀히 따르는 것이 중요합니다.

## 메이저 SDK 버전의 수명 주기 {#lifecycle-of-major-sdk-versions}

### 정식 출시(GA) 릴리스 {#general-availability-ga-release}

* **시작 날짜**: GA 릴리스는 SDK의 메이저 버전이 공식적으로 출시되어 사용 가능해지는 시점을 의미합니다.
* **지원 수준**: GA 단계 동안 해당 메이저 버전은 새로운 기능 추가 및 버그 수정을 포함하여 완전히 지원됩니다.

### 지원 중단 단계 {#deprecation-phase}

* **시작 날짜**: 지원 중단 단계는 후속 메이저 GA 버전이 릴리스된 직후에 시작됩니다.
* **지원 수준**: 이 단계에서는 중요한 버그 수정과 지원 중단된 메이저 버전의 안정성을 보장하는 데 주력합니다. 새로운 기능은 계획되어 있지 않지만, 중요한 문제에 대한 지원은 계속 제공합니다.

### 지원 종료(EOS) {#end-of-support-eos}

* **시작 날짜**: 후속 메이저 GA 버전이 릴리스된 지 6개월 후에 지원 종료(EOS) 단계가 시작됩니다.
* **지원 수준**: 이 단계에서는 EOS 메이저 버전에 대한 지원 제공을 중단합니다. 해당 버전에 대한 버그 수정이나 업데이트는 출시되지 않습니다.

## 최소 지원 기간 {#minimum-support-duration}
마이그레이션과 계획 수립에 충분한 시간을 제공하기 위해 각 메이저 버전의 최소 지원 기간을 보장합니다. 이는 모든 메이저 버전이 GA 출시 후 최소 6개월 동안 완전히 지원됨을 의미합니다.

이 지원 기간에는 중요한 문제를 해결하는 것 외에도 새로운 기능과 버그 수정을 제공합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://semver.org/
[2]: /ko/real_user_monitoring/guide/mobile-sdk-upgrade