---
description: Datadog의 기능 플래그에 대해 알아보세요.
further_reading:
- link: https://www.datadoghq.com/blog/experiments
  tag: 블로그
  text: Datadog Experiments로 모든 제품 변경의 비즈니스 영향을 측정하기
- link: https://www.datadoghq.com/blog/guardrail-metrics
  tag: 블로그
  text: 가드레일 메트릭을 활용하고 릴리스를 수동으로 감시하는 번거로움 해소하기
- link: /getting_started/feature_flags/
  tag: 설명서
  text: Feature Flags 시작하기
- link: /feature_flags/use_cases/
  tag: 설명서
  text: Feature Flags 사용 사례
- link: /feature_flags/concepts/
  tag: 설명서
  text: Feature Flags의 핵심 개념
- link: /feature_flags/client/
  tag: 설명서
  text: 클라이언트 측 애플리케이션용 Feature Flags 설정
- link: /feature_flags/server/
  tag: 설명서
  text: 서버 측 애플리케이션용 Feature Flags 설정
- link: /feature_flags/implementation_patterns/
  tag: 설명서
  text: Feature Flags 구현 패턴
- link: /feature_flags/guide/migrate_from_launchdarkly
  tag: 가이드
  text: LaunchDarkly에서 Feature Flags 마이그레이션
- link: /feature_flags/guide/migrate_from_statsig
  tag: 가이드
  text: Statsig에서 Feature Flags 마이그레이션
- link: /feature_flags/guide/headless_cms
  tag: 가이드
  text: Feature Flags와 헤드리스 CMS 통합
title: Feature Flags
---
## 개요 {#overview}

Datadog Feature Flags는 Datadog의 플래그 관리 제품입니다. Datadog에서 플래그를 생성하고, Datadog Feature Flags SDK로 플래그 구성을 전달하며, Datadog 또는 OpenFeature API를 통해 애플리케이션에서 변형을 평가합니다.

Datadog Feature Flags는 기능 플래그 API를 위한 공급업체 중립적 오픈 소스 사양인 [OpenFeature 표준](https://openfeature.dev/docs/reference/intro/)을 기반으로 구축되었습니다. 공급자, 평가 컨텍스트, 후크와 같은 OpenFeature 개념을 처음 접하는 경우 [OpenFeature 개념 설명서](https://openfeature.dev/docs/category/concepts)를 참조하세요.

기능 플래그를 사용하면 광범위한 코드 배포 없이도 기능을 켜고 끄고, A/B/n 테스트를 수행하고, 새로운 기능을 점진적으로 출시하며, 사용자 경험을 개인화할 수 있습니다. 기능 플래그를 사용하면 팀이 동적으로 변경하고, 빠르게 반복하며, 향상된 사용자 경험을 제공할 수 있습니다.

플래그가 LaunchDarkly, Split, ConfigCat 또는 다른 공급자에 의해 관리되고 Datadog이 RUM에서 평가된 변형만 기록하기를 원하는 경우, 대신 [RUM Feature Flag Tracking](/real_user_monitoring/enrich_rum_data/track_feature_flags/)을 참조하세요.

브라우저, 모바일 앱 또는 게임 클라이언트에서 플래그가 평가될 때는 클라이언트 측 SDK를 사용하세요. 백엔드 서비스에서 플래그가 평가될 때는 서버 측 SDK를 사용하세요. 지원되는 서버 SDK 버전은 기본적으로 Datadog에서 직접 구성을 수신하거나 명시적으로 선택된 경우 Agent Remote Configuration을 통해 수신합니다. [서버 SDK 구성 소스][1]를 참조하세요.

### 자격 증명 요약 {#credentials-at-a-glance}

| 자격 증명 | 사용 대상 | 위치 | 민감성 여부 |
| --- | --- | --- | --- |
| 클라이언트 토큰 | 브라우저, 모바일 및 게임 SDK | 클라이언트 애플리케이션 구성 | 아니요(공개 클라이언트 코드에 포함해도 안전함) |
| 애플리케이션 ID | 브라우저 및 RUM 기반 클라이언트 SDK | 클라이언트 애플리케이션 구성 | 아니요(공개 식별자) |
| API 키 | 서버 SDK 및 Datadog Agent | 에이전트 없는 전달을 위한 애플리케이션 구성; Remote Configuration을 위한 Agent 구성 | 예(서버 측에서만 유지) |

브라우저, 모바일 또는 게임 애플리케이션에 API 키를 넣지 마세요.

### 평가 컨텍스트 및 텔레메트리 {#evaluation-context-and-telemetry}

평가 컨텍스트 속성은 Datadog이 타겟팅 규칙 및 롤아웃 버킷팅에 사용하는 플랫 문자열, 숫자 및 불리언 값입니다. 백분율 롤아웃이 일관되도록 사용자 ID, 세션 ID 또는 장치 ID와 같은 안정적인 `targetingKey`를 설정하세요.

Feature Flags 텔레메트리에는 SDK 및 구성에 따라 노출 이벤트, 플래그 평가 메트릭 및 선택적 RUM 상관관계가 포함됩니다.

## 기능 플래그 이벤트 자동화 {#automate-feature-flag-events}

[Feature Flags 자동화][2]를 사용하여 플래그가 생성, 활성화, 비활성화 또는 보관될 때와 롤아웃, 승인 또는 타겟팅 규칙이 변경될 때 워크플로를 실행하세요. 예를 들어, 롤아웃이 일시 중지되거나 플래그가 비활성화될 때 알림을 보내세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/feature_flags/concepts/configuration_sources/
[2]: /ko/feature_flags/concepts/workflow_automation/