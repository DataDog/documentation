---
description: 서비스를 정의하고 UI 구성 요소를 추적하여 대규모 브라우저 애플리케이션을 체계화하고 팀별 담당 범위를 명확히 하며 문제 해결을
  개선하세요.
disable_toc: false
further_reading:
- link: /real_user_monitoring/application_monitoring/browser/
  tag: 설명서
  text: RUM 브라우저 모니터링
title: 브라우저 애플리케이션에서 서비스 정의 및 UI 구성 요소 추적
---
## 개요 {#overview}

RUM은 브라우저 애플리케이션에서 이벤트를 캡처하며, 이를 탐색하여 느린 페이지와 코드 오류를 해결하거나 애플리케이션 사용량을 분석할 수 있도록 합니다. 캡처된 모든 이벤트는 쿼리, 대시보드 구성 및 알림을 위해 [RUM Explorer][1]에서 사용할 수 있습니다.

브라우저 애플리케이션이 대규모인 경우, 여러 웹 개발 팀이 구축했을 가능성이 높습니다. 각 팀에는 오류나 속도 저하 문제를 해결하거나 사용량을 분석할 때 집중하는 담당 영역이 있습니다.

이 가이드에서는 RUM에서 애플리케이션을 정의하는 방법을 설명합니다. 또한 웹 개발 팀이 담당 영역의 상태와 사용량을 파악해야 하는 대규모 애플리케이션의 일반적인 사용 사례를 다룹니다.

## RUM 애플리케이션 생성 {#create-a-rum-application}

브라우저 애플리케이션을 추적하고 분석하는 첫 번째 단계는 [RUM 애플리케이션을 생성][2]하는 것입니다. RUM 애플리케이션은 고객이 웹사이트로 인식하는 경험을 렌더링하는 특정 도메인에서 사용 가능한 브라우저 애플리케이션을 매핑합니다.

## 브라우저 애플리케이션에서 페이지 추적 {#track-pages-in-your-browser-application}

브라우저 애플리케이션이 단일 페이지 애플리케이션이든 서버 측 렌더링을 사용하는 애플리케이션이든 관계없이, Browser RUM SDK는 경로 변경을 자동으로 추적하고 모든 경로 변경에 대해 뷰 이벤트를 생성합니다.

- 뷰에는 `@view.url`에서 확인할 수 있는 **URL**이 있으며, 그 예로 `https://www.yourwebsite.com/about`이 있습니다.
- 뷰에는 `@view.url_path`에서 확인할 수 있는 **경로**가 있으며, 그 예로 `/about`이 있습니다.

예를 들어, 경로 변경에 의한 페이지 뷰 자동 캡처만으로는 충분한 가시성을 확보할 수 없는 경우 페이지에 다른 이름을 지정할 수 있습니다. 이를 위해 [뷰를 수동으로 추적][3]하고 각 뷰에 `@view.name`에서 확인할 수 있는 이름(예: 'About Us')을 지정할 수 있습니다.

## 페이지 렌더링 수명 주기 동안 타이밍 추적 {#track-timings-during-the-rendering-lifecycle-of-your-pages}

Browser SDK는 업계 표준 타이밍, Core Web Vitals, 페이지 로딩 시간[등][4]을 자동으로 추적합니다.

또한 이미지나 구성 요소와 같이 페이지의 특정 항목이 렌더링되는 데 걸리는 시간을 추적할 수 있습니다. 코드로 타이밍을 캡처한 다음 뷰 이벤트에 값을 붙여넣어 더 많은 타이밍을 추적할 수 있습니다. 이 작업을 수행하는 방법에 대한 자세한 내용은 [사용자 지정 성능 타이밍 추가][5]에 관한 문서를 참조하세요.

타이밍이 캡처되면 자동으로 수집된 다른 타이밍과 마찬가지로 사용할 수 있습니다. 타이밍을 사용하여 다음을 수행할 수 있습니다.

- RUM Explorer에서 코드 버전별 시간 분포 분석
- [뷰 워터폴][6]에서 값이 높게 나타나는 원인 조사

## 웹 페이지의 구성 요소 추적 {#track-components-in-web-pages}

브라우저 애플리케이션이 하나의 애플리케이션 내 여러 페이지 또는 여러 애플리케이션 전반에 걸쳐 존재하는 UI 구성 요소를 사용하는 경우, 사용자 지정 계측을 사용하여 페이지 전반에서 이러한 구성 요소의 사용량 및 렌더링 시간을 추적할 수 있습니다.

[사용자 지정 바이탈 생성][7]을 통해 페이지 전반에서 구성 요소의 수명 주기를 추적하세요. `/myorders` 페이지와 `/search` 페이지 모두 아래의 검색 상자 구성 요소를 사용한다고 가정해 보겠습니다.

{{< img src="real_user_monitoring/guide/define-applications-services-components-rum/rum-guide-autofill.jpg" alt="페이지 전반에 걸쳐 구성 요소의 수명 주기를 추적하기 위한 사용자 지정 바이탈 생성" style="width:30%;">}}

매번 사용자 지정 바이탈을 전송하여 검색 구성 요소의 수명 주기에서 다음 마일스톤을 추적할 수 있습니다.

- `search_component_render`: 검색 구성 요소가 렌더링됨
- `search_component_input`: 검색 구성 요소가 사용자로부터 키보드 입력을 받음
- `search_component_suggestions_display`: 검색 구성 요소가 제안을 표시함

그러면 사용자 지정 바이탈은 다음 항목에 대한 속성을 자동으로 전달합니다.

- 사용된 RUM 애플리케이션
- `@view`: 렌더링된 페이지
- `@geo`: 지리적 위치 정보(활성화된 경우)
- `@session`: 사용자의 세션 식별자

예를 들어, 사용자 지정 계측을 사용하면 사용자 지정 바이탈에 다음 항목의 속성을 할당할 수 있습니다.

- 소속 팀
- 렌더링에 걸린 시간
- 제안된 항목과 같은 추가 컨텍스트

```javascript
window.DD_RUM.startDurationVital('search_component_render', {
    context: {
        'team': 'Team A',
        'suggested_items': ['tomato', 'strawberries']
    }
})
// ... component renders ...
window.DD_RUM.stopDurationVital('search_component_render')
```

렌더링에 걸린 시간은 자동으로 계산되며 `@vital.duration`에서 확인할 수 있습니다.

RUM Explorer에서 다음을 분석할 수 있습니다.

- 구성 요소가 가장 많이 사용되는 페이지
- 구성 요소가 가장 많이 사용되는 브라우저 애플리케이션
- 구성 요소가 완전히 렌더링되는 시간의 P75 백분위수

## 팀 소유권 추적 {#track-team-ownership}

[뷰 기반 소유권][11]을 사용하여 서비스 이름을 기준으로 RUM 뷰에 팀을 자동으로 할당할 수 있으며, 이를 통해 팀은 {{< ui >}}RUM Applications Overview{{< /ui >}} 페이지에서 직접 자신의 책임 영역을 필터링하고 모니터링할 수 있습니다.

### Teams가 소유한 페이지 모음 {#teams-own-a-set-of-pages}

웹 개발 팀이 아래 예시와 같은 일련의 페이지를 소유한다고 가정해 보겠습니다.

{{< img src="real_user_monitoring/guide/define-applications-services-components-rum/rum-guide-track-team-ownership-2.png" alt="웹 개발 팀이 소유할 수 있는 페이지 세트의 예시" style="width:90%;">}}

RUM 애플리케이션에서 다음과 같이 팀이 담당하는 각 페이지 모음의 서비스를 만듭니다.

1. 구성 옵션 `trackViewsManually`의 값을 `true`로 설정하여 수동 뷰 추적을 켭니다.
2. 웹사이트의 각 페이지에 대해 [기본 RUM 뷰 이름 재정의 지침][8]에 따라 뷰 이름과 서비스를 할당합니다.
   - `"purchase"` `/checkout`, `/payment`, `/confirmOrder`에서 사용할 수 있는 페이지에 대한 서비스.
   - `"catalog"` `/beds`, `/chairs/123`, `/search`에서 사용할 수 있는 페이지에 대한 서비스.
3. [각 서비스에 대한 소스 맵 업로드][9]를 통해 Error Tracking에서 축소되지 않은 스택 추적을 확인합니다.

RUM에서 `service` 속성을 사용하여 특정 팀의 담당 범위에 관한 성능 또는 도입 현황을 파악할 수 있습니다.

1. {{< ui >}}RUM Application Overview{{< /ui >}} 페이지에서 모든 그래프를 `service` 기준으로 필터링하여 팀의 담당 범위를 종합적으로 파악합니다.
2. RUM Explorer에서 수행하는 모든 쿼리에 `service` 속성을 사용하여 필터를 적용할 수 있습니다.
   - 서비스별 오류
   - 서비스별 페이지뷰

{{< img src="real_user_monitoring/guide/define-applications-services-components-rum/rum-guide-rum-applications-overview-page-5.png" alt="Shopist의 장바구니 페이지에서 사용자 이름별로 그룹화된 작업에 대한 검색 쿼리" style="width:90%;">}}

### Teams가 소유한 UI 구성 요소 {#teams-own-ui-components}

{{< img src="real_user_monitoring/guide/define-applications-services-components-rum/rum-guide-team-owns-ui-components-2.png" alt="구성 요소는 사용자 지정 바이탈을 사용하여 추적할 수 있습니다." style="width:90%;">}}

구성 요소는 [위에서 언급한][10] 사용자 지정 바이탈을 사용하여 추적합니다.

1. 사용자 지정 바이탈 정의에 팀 속성을 추가합니다.
2. 사용자 지정 바이탈의 속성으로 구성 요소 수명 주기 동안의 로딩 시간과 기타 타이밍을 추적합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/
[2]: /ko/real_user_monitoring/setup/install/?platform=browser
[3]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser#manually-track-views
[4]: /ko/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#all-performance-telemetry
[5]: /ko/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#track-additional-performance-timings
[6]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/
[7]: /ko/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#measure-component-level-performance-with-custom-vitals
[8]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser#manually-track-views
[9]: /ko/real_user_monitoring/guide/upload-javascript-source-maps/?tabs=webpackjs#upload-your-source-maps
[10]: #track-components-in-web-pages
[11]: /ko/real_user_monitoring/enrich_rum_data/define_view_owners/