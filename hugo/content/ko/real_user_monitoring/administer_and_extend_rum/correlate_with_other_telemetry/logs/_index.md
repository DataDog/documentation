---
algolia:
  tags:
  - rum logs
aliases:
- /ko/real_user_monitoring/correlate_with_other_telemetry/logs/
description: RUM 이벤트와 로그를 연관시켜 애플리케이션 스택 전반의 프런트엔드 및 백엔드 문제에 대한 전체적인 가시성을 확보하세요.
further_reading:
- link: https://www.datadoghq.com/blog/real-user-monitoring-with-datadog/
  tag: 블로그
  text: Real User Monitoring
- link: /logs/guide/ease-troubleshooting-with-cross-product-correlation/
  tag: 가이드
  text: 교차 제품 연결을 통한 손쉬운 문제 해결
title: RUM과 프런트엔드 로그의 연관 관계
---
## 개요 {#overview}

RUM과 로그의 통합을 통해 애플리케이션 상태에 대한 전체적인 가시성을 확보할 수 있습니다.

{{< img src="real_user_monitoring/correlate_rum_and_logs/rum_browser_logs.png" alt="RUM 액션 내 브라우저 로그" style="width:100%;" >}}

RUM의 프런트엔드 데이터는 물론 백엔드, 인프라, 로그 정보까지 사용하여 스택 내 모든 위치의 문제를 정확하게 짚어내고 사용자가 어떤 경험을 하고 있는지 파악하세요.

RUM 이벤트를 Datadog으로 전송하기 시작하려면 [RUM 설정][1]을 참조하세요.

## RUM과 로그의 연관 방식 {#how-is-rum-correlated-with-logs}

로그와 RUM 이벤트는 자동으로 연관됩니다. `session_id` 및 `view.id`와 같은 [공유 속성][2]은 로그와 RUM 이벤트를 다르게 샘플링하거나 필터링하더라도 계속 연결된 상태로 유지합니다.

자세한 내용은 [RUM 및 Session Replay 요금][3]을 참조하세요. 
**Browser Logs**의 경우, [RUM 브라우저 SDK와 로그 SDK의 구성을 일치시켜][4] 이들을 연관시키세요.

## 설정 지침 {#setup-instructions}

로그 설정 페이지에 액세스하려면 플랫폼에 따라 아래 링크를 클릭하세요.

{{< card-grid card_width="200" >}}
  {{< image-card href="/logs/log_collection/javascript" src="integrations_logos/javascript_large.svg" alt="browser" >}}
  {{< image-card href="/logs/log_collection/android" src="integrations_logos/android_large.svg" alt="Android" >}}
  {{< image-card href="/logs/log_collection/ios" src="integrations_logos/ios_large.svg" alt="iOS" >}}
  {{< image-card href="/logs/log_collection/flutter/" src="integrations_logos/flutter_large.svg" alt="Flutter" >}}
  {{< image-card href="/logs/log_collection/reactnative" src="integrations_logos/react-native_large.svg" alt="React Native" >}}
  {{< image-card href="/logs/log_collection/kotlin_multiplatform" src="integrations_logos/kotlin-multiplatform_large.svg" alt="Kotlin Multiplatform" >}}
  {{< image-card href="/logs/log_collection/cpp" src="integrations_logos/cpp_large.svg" alt="C++" >}}
  {{< image-card href="/logs/log_collection/roku" src="integrations_logos/roku_large.svg" alt="Roku" >}}
  {{< image-card href="/logs/log_collection/unity" src="integrations_logos/rum-unity_large.svg" alt="Unity" >}}
  {{< image-card href="/logs/log_collection/maui" src="integrations_logos/maui_large.svg" alt=".NET MAUI" >}}
{{< /card-grid >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/setup/
[2]: /ko/logs/guide/ease-troubleshooting-with-cross-product-correlation/#correlate-frontend-products
[3]: /ko/account_management/billing/rum/#how-do-you-view-logs-from-the-browser-collector-in-rum
[4]: /ko/logs/log_collection/javascript/#initialization-parameters