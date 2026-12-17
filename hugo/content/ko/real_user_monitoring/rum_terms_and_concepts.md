---
description: 세션, 뷰, 액션, 리소스, 오류 및 프런트엔드 애플리케이션 모니터링을 위한 기타 핵심 개념을 포함한 필수 RUM 용어를 알아보세요.
further_reading:
- link: /real_user_monitoring/setup/
  tag: 설명서
  text: 애플리케이션의 RUM 설정
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: 설명서
  text: RUM 데이터 탐색
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/
  tag: 설명서
  text: Datadog이 보관할 세션 제어
- link: /real_user_monitoring/enrich_rum_data/
  tag: 설명서
  text: 추가 컨텍스트를 통한 RUM 데이터 보강
- link: /glossary/
  tag: 설명서
  text: Datadog 용어집
title: RUM 용어 및 개념
---
## 개요 {#overview}

Real User Monitoring(RUM)은 웹 및 모바일 애플리케이션 사용자의 실시간 활동과 경험에 대한 가시성을 제공합니다. 이 페이지에서는 RUM 제품 전반에서 사용되는 필수 용어와 개념을 설명합니다.

일반 Datadog 용어에 대한 추가 정의 및 설명은 [메인 용어집][1]을 참조하세요.

| 개념                                | 설명                                                                                                                        |
|-----------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| [RUM 애플리케이션](#rum-application)     | 애플리케이션 ID 및 클라이언트 토큰으로 식별되며 RUM 데이터 세트가 그룹화되는 애플리케이션 또는 환경입니다.                |
| [세션](#session)                     | 사용자가 생성한 뷰, 액션, 리소스, 오류 및 기타 이벤트로 구성된 애플리케이션 내 단일 사용자의 활동입니다.     |
| [뷰](#view)                           | 사용자가 세션 중에 방문하는 웹 페이지, 모바일 화면 또는 하이브리드 뷰입니다.                                                            |
| [액션](#action)                       | 클릭, 탭 또는 코드에 정의된 사용자 지정 액션과 같은 개별 사용자 상호 작용입니다.                                            |
| [리소스](#resource)                   | XHR, fetch 또는 에셋 로드와 같이 애플리케이션에서 수행하는 네트워크 요청입니다.                                                    |
| [오류](#error)                         | 세션 중에 캡처된 프런트엔드 오류, 처리되지 않은 예외 또는 충돌입니다.                                                           |
| [롱 태스크](#long-task)                 | 임계값보다 오랫동안 메인 스레드를 차단하여 애플리케이션의 응답성에 영향을 주는 작업입니다.                     |
| [바이탈](#vitals)                       | 뷰 이벤트의 속성으로 보고되는 Core Web Vitals 또는 Mobile Vitals와 같은 성능 점수입니다. 레거시 사용자 지정 타이머 이벤트의 이름이기도 합니다. |
| [작업](#operation)                 | 로그인이나 결제와 같이 애플리케이션에서 시작부터 성공 또는 실패까지 추적되는 중요한 기술적 단계입니다.     |
| [좌절 신호](#frustration-signals) | 레이지 클릭이나 오류 클릭과 같이 사용자 경험이 좋지 않음을 나타내는 사용자 행동입니다.                                           |
| [Session Replay](#session-replay)       | 웹 또는 모바일 애플리케이션에서 사용자의 세션을 시각적으로 재생할 수 있는 기록입니다.                                                |
| [샘플링](#sampling)                   | SDK가 Datadog으로 보내는 데이터의 양을 제어하는 클라이언트 측 샘플 비율입니다.                                                   |
| [보존 필터 및 할당량](#retention-filters-and-quotas) | 수집된 세션 중 Datadog이 보존할 세션과 하루에 보존할 세션 수를 결정하는 서버 측 제어입니다.  |
| [컨텍스트](#context)                     | 비즈니스 또는 사용자별 정보를 추가하기 위해 RUM 이벤트에 첨부된 사용자 지정 또는 전역 속성입니다.                                     |
| [기술적 제한 사항](#technical-limitations) | RUM 세션, 이벤트 및 업로드된 파일에 적용되는 제한입니다.                                                              |

## RUM 애플리케이션 {#rum-application}

RUM 애플리케이션은 Datadog에서 단일 웹 또는 모바일 애플리케이션이나 그 환경 하나를 나타냅니다. 각 RUM 애플리케이션에는 고유한 애플리케이션 ID와 클라이언트 토큰이 있으며, 이를 사용하여 [SDK를 구성][2]하고 Datadog으로 데이터를 전송합니다. 모든 세션, 뷰, 액션, 리소스 및 오류는 해당 데이터를 수집한 RUM 애플리케이션 아래에 그룹화됩니다.

## 세션 {#session}

세션은 웹 또는 모바일 애플리케이션에서 단일 사용자의 활동을 그룹화합니다. 세션에는 관련된 각종 탐색 이벤트(뷰), 사용자 액션, 네트워크 요청(리소스), 크래시 및 오류, 그리고 사용자 경험을 충실히 재현하는 기타 이벤트 및 신호가 모두 포함됩니다.

세션 하나는 최대 4시간 지속될 수 있으며, 15분 동안 활동이 없으면 만료됩니다. 사용자가 두 제한 중 하나에 도달한 후 애플리케이션과 상호작용하면 자동으로 새 세션이 시작됩니다. 세션에 적용되는 기타 제한 사항은 [기술적 제한 사항](#technical-limitations) 섹션을 참조하세요.

## 뷰 {#view}

뷰는 사용자가 방문하는 웹 페이지, 모바일 화면 또는 하이브리드 웹 뷰를 나타냅니다. 뷰는 로드 시간, Core Web Vitals 또는 Mobile Vitals와 같은 메트릭, 그리고 뷰가 활성화된 동안 발생하는 액션, 리소스 및 오류를 추적합니다. 자세한 내용은 [바이탈](#vitals) 섹션을 참조하세요.

자세한 내용은 [Track Navigation][4]을 참조하세요.

## 액션 {#action}

액션은 클릭, 탭 또는 코드에서 계측한 사용자 지정 액션과 같이 애플리케이션에서 발생하는 개별적인 사용자 상호 작용입니다. Datadog은 일반적인 액션을 자동으로 추적하며, 애플리케이션 고유의 동작을 추적하도록 [사용자 지정 액션][5]을 추가할 수 있게 합니다.

## 리소스 {#resource}

리소스는 XHR, fetch 호출 또는 이미지, 스크립트, 스타일시트 로드와 같이 애플리케이션에서 수행하는 네트워크 요청입니다. 리소스에는 느린 네트워크 호출을 식별하는 데 도움이 되는 타이밍 정보가 포함되어 있으며, 전체 스택 가시성을 위해 [백엔드 추적에 연결][6]할 수 있습니다.

## 오류 {#error}

오류는 세션 중에 캡처된 프런트엔드 JavaScript 오류, 처리되지 않은 프로미스 거부, 모바일 충돌 또는 기타 예외입니다. Datadog은 [Error Tracking][7]을 통해 관련 오류를 그룹화하여 문제를 더 빠르게 식별하고 해결할 수 있도록 지원합니다.

## 롱 태스크 {#long-task}

롱 태스크는 메인 스레드를 임계값(브라우저의 경우 50 ms, 모바일의 경우 구성 가능)보다 오래 차단하여 애플리케이션이 사용자 입력에 응답하지 못하게 하는 작업입니다. 롱 태스크는 UI 지연 시간 바이탈이 저하되는 일반적인 원인입니다. 자세한 내용은 [바이탈](#vitals) 섹션을 참조하세요.

## 바이탈 {#vitals}

바이탈은 사용자 경험의 품질을 측정하는 표준화된 성능 점수입니다. 웹 애플리케이션의 경우, 여기에는 Largest Contentful Paint 및 Cumulative Layout Shift와 같은 [Core Web Vitals][8]가 포함됩니다. 모바일 애플리케이션의 경우, 여기에는 hitch rate 및 hang rate와 같은 [Mobile Vitals][9]가 포함됩니다. RUM은 이러한 점수를 별도의 이벤트가 아닌 뷰 이벤트의 속성으로 보고합니다.

RUM에는 코드에서 시작하고 중지하는 사용자 지정 타이머를 기록하는 레거시 **vital** 이벤트 유형도 있습니다. 애플리케이션 내 기술적 단계의 지속 시간과 결과를 측정하려면 대신 작업을 사용하세요. 자세한 내용은 [작업](#operation) 섹션을 참조하세요.

## 작업 {#operation}

작업은 로그인, 결제 수단 추가, 검색 제출과 같이 사용자가 안정적으로 완료되기를 기대하는 애플리케이션의 중요한 기술적 단계를 나타냅니다. 코드에서 각 작업의 시작과 성공 또는 실패를 계측합니다. 작업은 RUM 세션에 바인딩되지만 여러 뷰에 걸쳐 있을 수 있으며, Datadog은 이에 대한 가용성 및 지연 시간 메트릭을 계산합니다.

자세한 내용은 [중요 작업 추적][3]을 참조하세요.

## 좌절 신호 {#frustration-signals}

좌절 신호는 레이지 클릭(동일한 영역을 반복적으로 클릭), 오류 클릭, 데드 클릭과 같이 좋지 않은 경험을 나타내는 사용자 행동입니다. 좌절 신호는 사용자가 어려움을 겪고 있는 애플리케이션의 부분을 파악하는 데 도움이 됩니다.

## Session Replay {#session-replay}

Session Replay를 사용하면 웹 또는 모바일 애플리케이션에서의 사용자 경험을 캡처하고 시각적으로 재생할 수 있습니다. RUM 성능 데이터와 결합된 Session Replay는 오류 식별, 재현 및 해결에 유용합니다.

자세한 내용은 [Session Replay][10]를 참조하세요.

## 샘플링 {#sampling}

RUM은 데이터 볼륨을 제어하는 두 가지 상호 보완적인 방법을 제공합니다.

- **헤드 기반 클라이언트 측 샘플링 비율**은 SDK에서 구성되며, 세션이 시작될 때 Datadog으로 전송되는 데이터의 양을 결정합니다. 별도의 샘플링 비율이 세션, Session Replay 녹화, 백엔드 트레이스, 프로필과 같은 다양한 차원에 적용됩니다. 자세한 내용은 [세션 관리][14]를 참조하세요.
- **테일링 기반 서버 측 제어**는 Datadog이 데이터를 수집한 후에 적용되며, 가장 중요한 세션을 선택적으로 유지할 수 있게 해줍니다. [보존 필터 및 할당량](#retention-filters-and-quotas) 섹션을 참조하세요.

Datadog은 세션의 100%를 전송하고 보존 필터를 사용하여 보존할 세션을 제어할 것을 권장합니다. 수집된 세션에서 계산된 메트릭은 보존되는 세션 수와 관계없이 정확하게 유지됩니다.

## 보존 필터 및 할당량 {#retention-filters-and-quotas}

보존 필터 및 할당량은 [RUM without Limits][11]의 일부이며 Datadog이 추가 조사를 위해 보존할 세션을 결정합니다. 보존 필터는 이벤트 속성 및 태그를 기반으로 하는 결정론적 규칙을 사용하여 비즈니스에 가장 중요한 세션을 유지하며, 보존 할당량은 애플리케이션당 하루에 보존되는 세션 수를 제한합니다.

자세한 내용은 [가치 있는 세션 보존 및 복구][11]를 참조하세요.

## 컨텍스트(Context) {#context}

컨텍스트는 사용자 ID, 구독 플랜 또는 [기능 플래그][13]와 같이 RUM 이벤트에 첨부된 사용자 지정 또는 전역 정보입니다. 컨텍스트를 추가하면 비즈니스 관련 속성별로 RUM 데이터를 세분화하고 필터링할 수 있습니다.

자세한 내용은 [RUM 데이터 보강][12]을 참조하세요.

## 기술적 제한 사항 {#technical-limitations}

| 속성                                   | 제한 사항               |
| ------------------------------------------ | ------------------------ |
| 세션 최대 지속 시간              | 4시간                  |
| 세션 시간 초과                       | 15분간 활동 없음 |
| 세션당 최대 이벤트 수       | 10 million               |
| 이벤트당 최대 속성 수     | 2,048                    |
| 이벤트당 최대 속성 깊이          | 20                       |
| 최대 이벤트 크기                         | 1MB                     |
| 최대 수집 페이로드 크기                | 5MB                     |
| 최대 소스 맵 및 매핑 파일 크기   | 파일당 800 MB          |
| 최대 dSYM 업로드 크기                   | zip 아카이브당 800 MB, 압축 해제 시 파일당 2 GB |
| 디버그 심볼 업로드 시간 제한                | 2분                |
| 최대 수집 지연 시간                 | 24시간                 |

Datadog은 5 MB를 초과하는 수집 요청을 HTTP 413 오류로 거부합니다. 다른 이벤트 제한을 초과하는 이벤트는 처리 중에 잘리거나 삭제됩니다. 예를 들어, 1 MB보다 큰 이벤트는 잘립니다. SDK는 세션 제한을 적용하며 제한에 도달하면 새 세션을 시작합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/glossary/
[2]: /ko/real_user_monitoring/setup/
[3]: /ko/real_user_monitoring/track_critical_operations/
[4]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/
[5]: /ko/real_user_monitoring/setup/enable_rum/track_user_interactions/
[6]: /ko/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[7]: /ko/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[8]: /ko/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#event-timings-and-core-web-vitals
[9]: /ko/real_user_monitoring/setup/enable_rum/track_ui_latency/
[10]: /ko/session_replay/
[11]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/
[12]: /ko/real_user_monitoring/enrich_rum_data/
[13]: /ko/real_user_monitoring/enrich_rum_data/track_feature_flags/
[14]: /ko/real_user_monitoring/setup/enable_rum/manage_sessions/