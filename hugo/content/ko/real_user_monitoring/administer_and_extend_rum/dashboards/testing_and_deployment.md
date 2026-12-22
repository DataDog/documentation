---
aliases:
- /ko/real_user_monitoring/dashboards/testing_coverage
- /ko/real_user_monitoring/platform/dashboards/testing_coverage
- /ko/real_user_monitoring/platform/dashboards/testing_and_deployment
description: 기본 제공 RUM 테스트 및 배포 Dashboards에 대해 알아보세요.
further_reading:
- link: /real_user_monitoring/
  tag: 설명서
  text: RUM 및 Session Replay알아보기
- link: /synthetics/browser_tests
  tag: 설명서
  text: Synthetic 브라우저 테스트 알아보기
- link: https://www.datadoghq.com/blog/test-coverage-monitoring-datadog/
  tag: 블로그
  text: RUM 및 Synthetic Monitoring을 통한 테스트 적용 범위 추적
title: 테스트 및 배포 Dashboards
---
## 테스트 적용 범위 {#testing-coverage}


[Synthetics 및 RUM 애플리케이션 테스트 적용 범위 대시보드][1]는 [RUM][2]에서 수집된 데이터와 Synthetic [브라우저 테스트][3] 결과를 사용하여 애플리케이션의 전반적인 테스트 적용 범위에 대한 인사이트를 제공합니다. 

이 대시보드를 사용하여 다음 질문에 대한 답을 찾을 수 있습니다.

- 애플리케이션에서 테스트되고 있는 것과 그렇지 않은 것은 무엇입니까?
- 지속적으로 모니터링할 애플리케이션의 가장 인기 있는 섹션을 어떻게 식별합니까?
- 브라우저 테스트 적용 범위를 추가하기 위해 애플리케이션에서 가장 인기 있는 사용자 작업을 어떻게 찾습니까? 

다음을 표시합니다.

- {{< ui >}}Percentage of tested actions{{< /ui >}}: 애플리케이션의 전반적인 테스트 적용 범위를 스캔합니다.
- {{< ui >}}Untested actions{{< /ui >}}: 실제 사용자 상호작용 수와 브라우저 테스트에서 다루는 작업 수를 사용하여 가장 인기 있는 테스트되지 않은 사용자 작업을 탐색합니다.

{{< img src="synthetics/dashboards/testing_coverage-2.png" alt="기본 제공 Synthetics 테스트 적용 범위 대시보드" style="width:100%" >}}

{{< img src="synthetics/dashboards/testing_coverage_actions_tests-1.png" alt="Synthetics 테스트 적용 범위 대시보드의 테스트되지 않은 RUM 작업 및 RUM 작업을 다루는 상위 Synthetic 브라우저 테스트 섹션" style="width:100%" >}}

표시되는 데이터에 대한 자세한 내용은 [RUM 브라우저 데이터 수집][2]을 참조하세요.

## 웹 배포 추적 {#web-deployment-tracking}

RUM 웹 앱 배포 추적 대시보드는 최근 배포가 애플리케이션 내에서 성능 문제나 새로운 오류를 일으키는 시점을 파악하는 데 도움을 줍니다. 이 기능을 사용하려면 [애플리케이션에 RUM 버전을 추가][4]하세요. 이 대시보드는 다음을 보여줍니다.

- {{< ui >}}Core web vitals{{< /ui >}}:
  모든 뷰에 대해 Largest Contentful Paint, First Input Delay, Cumulative Layout Shift라는 세 가지 브라우저 KPI가 강조 표시됩니다. Load Time과 같은 기타 성능 텔레메트리도 사용할 수 있습니다.
- {{< ui >}}Errors{{< /ui >}}: 
  오류 수와 오류가 발생한 뷰의 비율을 확인하고 진행 중인 문제를 탐색하세요.
- {{< ui >}}Browser performance telemetry{{< /ui >}}:
로드 시간, 세션, 오류, 로드 시간과 같은 성능 텔레메트리 데이터를 다양한 서비스 및 버전 간에 비교하세요.

{{< img src="real_user_monitoring/dashboards/dashboard-deployment-web.png" alt="기본 제공 웹 배포 대시보드" style="width:100%" >}}

## 모바일 배포 추적 {#mobile-deployment-tracking}

RUM 모바일 앱 배포 추적 대시보드는 최근 배포나 릴리스가 모바일 애플리케이션 내에서 성능 문제나 새로운 오류를 일으키는 시점을 파악하는 데 도움을 줍니다. 버전을 직접 비교해야 하는 경우 RUM 요약 페이지의 배포 추적 섹션을 사용하세요.

배포 추적을 사용하려면 [Datadog SDK를 초기화][9]할 때 앱 버전을 지정합니다.

이 대시보드는 다음을 보여줍니다.

- {{< ui >}}Crashes{{< /ui >}}: 
  버전별 충돌 수와 충돌률을 확인하고 진행 중인 충돌을 살펴보세요.
- {{< ui >}}Errors{{< /ui >}}:
  버전별 오류 수와 오류율을 확인하고 진행 중인 오류를 살펴보세요.
- {{< ui >}}Mobile vitals by version{{< /ui >}}:
  모든 버전에 대해 느린 렌더링, 멈춘 프레임, 애플리케이션 시작 시간, 메모리 사용량과 같은 추가적인 모바일 KPI가 강조 표시됩니다.

{{< img src="real_user_monitoring/dashboards/dashboard-deployment-mobile.png" alt="기본 제공 모바일 배포 대시보드" style="width:100%" >}}

표시되는 데이터에 대한 자세한 내용은 [iOS RUM][5], [Android RUM][6], [React Native RUM][7] 및 [Flutter RUM][8]의 설명서를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/dash/integration/30697/synthetics---browser-test-performance
[2]: /ko/real_user_monitoring/setup/data_collected/?platform=browser
[3]: /ko/synthetics/browser_tests/
[4]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=browser#initialization-parameters
[5]: /ko/real_user_monitoring/setup/data_collected/?platform=ios
[6]: /ko/real_user_monitoring/setup/data_collected/?platform=android
[7]: /ko/real_user_monitoring/setup/data_collected/?platform=react_native
[8]: /ko/real_user_monitoring/setup/data_collected/?platform=flutter
[9]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=browser#initialization-parameters