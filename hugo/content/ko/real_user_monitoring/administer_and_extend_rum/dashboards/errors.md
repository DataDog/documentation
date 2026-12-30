---
aliases:
- /ko/real_user_monitoring/platform/dashboards/errors_dashboard
- /ko/real_user_monitoring/platform/dashboards/errors
description: 오류 추세, 영향을 받는 사용자, 스택 트레이스 정보를 보여주는 포괄적인 대시보드로 RUM 오류를 모니터링하고 분석하세요.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: 설명서
  text: RUM Explorer에 대해 자세히 알아보기
title: 오류 Dashboard
---
## 웹 앱 오류 {#web-app-errors}


RUM 웹 앱 오류 대시보드는 애플리케이션의 오류에 대한 인사이트를 제공합니다. 가장 많은 오류를 발생시키는 뷰나 버전에 집중할 수 있도록 도와줍니다. 다음을 표시합니다.

- {{< ui >}}Code errors{{< /ui >}}:
  애플리케이션의 어느 부분에서 가장 많은 오류가 발생하는지 개요를 확인하세요. 추가 조사를 하려면 [Error Tracking][1]을 참조하여 중요한 프런트엔드 오류를 조사하고 새로운 오류가 언제 나타나는지 확인하세요.
- {{< ui >}}Network errors{{< /ui >}}:
  어떤 리소스에서 가장 많은 오류가 발생하는지 모니터링하세요.

{{< img src="real_user_monitoring/dashboards/dashboard-errors-web.png" alt="기본 제공 RUM 웹 앱 오류 Dashboard" style="width:100%" >}}

표시되는 데이터에 대한 자세한 내용은 [RUM 브라우저 수집 데이터][2]를 참조하세요.

## 모바일 앱 충돌 및 오류 {#mobile-app-crashes-and-errors}


RUM 모바일 앱 충돌 및 오류 대시보드는 모바일 애플리케이션의 오류에 대한 인사이트를 제공합니다. 가장 많은 오류를 발생시키는 뷰나 버전에 집중할 수 있도록 도와줍니다. 다음을 표시합니다.

- {{< ui >}}Code errors{{< /ui >}}:
  애플리케이션의 어느 부분에서 가장 많은 오류가 발생하는지 개요를 확인하세요. 추가 조사를 하려면 [Error Tracking][1]을 참조하여 중요한 프런트엔드 오류를 조사하고 새로운 오류가 언제 나타나는지 확인하세요.
- {{< ui >}}Network errors{{< /ui >}}:
  어떤 리소스에서 가장 많은 오류가 발생하는지 모니터링하세요.

{{< img src="real_user_monitoring/dashboards/dashboard-errors-mobile.png" alt="기본 제공 RUM 모바일 앱 오류 Dashboard" style="width:100%" >}}

표시되는 데이터에 대한 자세한 내용은 각 플랫폼의 문서([iOS RUM][3], [Android RUM][4], [React Native RUM][5], [Flutter RUM][6])를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: /ko/real_user_monitoring/setup/data_collected/?platform=browser
[3]: /ko/real_user_monitoring/setup/data_collected/?platform=ios
[4]: /ko/real_user_monitoring/setup/data_collected/?platform=android
[5]: /ko/real_user_monitoring/setup/data_collected/?platform=react_native
[6]: /ko/real_user_monitoring/setup/data_collected/?platform=flutter