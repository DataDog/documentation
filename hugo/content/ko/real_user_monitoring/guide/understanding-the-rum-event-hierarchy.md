---
description: 세션, 뷰, 작업, 리소스 및 오류를 포함한 RUM 이벤트 유형과 그 계층적 관계에 대해 알아보세요.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: 설명서
  text: RUM Explorer에 대해 자세히 알아보기
- link: /real_user_monitoring/
  tag: 설명서
  text: RUM 데이터 시각화 방법
title: RUM 이벤트 계층 구조 이해
---
## 개요 {#overview}

이 가이드에서는 RUM이 수집하는 [데이터 유형][1]을 살펴보고 각 이벤트 유형의 계층 구조를 설명합니다. 

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-session-hierarchy-overview-3.png" alt="여러 뷰를 포함하는 단일 세션을 보여주는 RUM 이벤트 계층 구조 다이어그램입니다." style="width:40%;">}}

## 세션 {#sessions}
모든 RUM 데이터는 이벤트 계층 구조의 최상위에 있는 사용자 또는 합성 세션을 참조합니다. 세션은 단일 사용자의 활동을 나타내며 사용자가 트리거한 모든 것(예: 조회된 페이지, 뷰, 클릭, 스크롤 및 오류)을 포함합니다. 세션은 활동이 계속되면 최대 4시간 동안 지속되며, [15분 동안 활동이 없으면][2] 만료될 수 있습니다. 세션은 사용자의 모든 활동을 포함하므로 해당 사용자와 연결된 모든 [속성][3]도 해당 세션과 연결됩니다. 예를 들어, `action count`과 같은 기본 속성을 쿼리한 다음 [사용자 속성][4]과 같이 더 사용자 지정된 항목을 추가할 수 있습니다.

#### 샘플 검색: 사용자 {#sample-search-list-all-sessions-from-a-user}의 모든 세션 나열

특정 사용자의 모든 세션을 나열하려면 이벤트 유형 드롭다운에서 {{< ui >}}Sessions{{< /ui >}} 항목을 선택한 다음 세션 유형 및 사용자에 대한 검색 쿼리를 만드세요.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-sample-search-all-session-user-3.png" alt="사용자 'Chantal Loya'의 모든 세션을 나열하는 샘플 검색입니다." style="width:90%;">}}

각 세션에는 고유한 `session.id` 항목이 자동으로 연결됩니다.

## 보기 {#views}
세션 내에서 사용자가 애플리케이션의 페이지(브라우저 RUM) 또는 화면이나 화면 세그먼트(모바일 RUM)로 이동할 때마다 뷰 이벤트가 생성됩니다. 

각 뷰는 URL의 텍스트 및 특정 페이지의 로드 시간과 같은 타이밍 메트릭 등 뷰별 속성과 데이터를 자동으로 수집합니다. 특정 뷰를 쿼리할 때 예를 들어 장치, 운영 체제 또는 사용자 정보와 같은 기본 수준 속성을 추가할 수 있습니다. 그러나 이벤트별 속성은 뷰별 속성이어야 합니다. 뷰 이벤트만 보려면 아래 이미지와 같이 이벤트 선택기를 조정할 수 있습니다.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-switch-views-1.png" alt="RUM 뷰" style="width:90%;">}}

`session.id` 항목과 유사하게, 각 뷰에는 고유한 `view.id` 항목이 자동으로 연결됩니다. 

### 액션, 오류, 리소스 및 긴 작업 {#actions-errors-resources-and-long-tasks}

뷰 내에서 SDK는 모두 동일한 계층 수준에 속하는 더 세분화된 이벤트를 생성합니다. 그러나 각 이벤트는 고유하며 자체 속성과 특성을 가집니다.

### 액션 {#actions}

액션은 페이지에서의 사용자 활동을 나타냅니다. 브라우저에서는 모든 클릭 액션이 자동으로 수집됩니다. 모바일에서는 모든 탭, 스와이프 및 스크롤이 수집됩니다. 이러한 기본 액션 외에도 양식 작성 및 비즈니스 트랜잭션과 같은 [사용자 지정 액션][5]을 보낼 수도 있습니다. 

#### 샘플 검색: 오류로 이어지는 액션 상위 목록 {#sample-search-top-list-of-actions-leading-to-an-error}

이 예제는 사용자가 Add to cart 버튼을 클릭한 액션 중 오류로 이어진 모든 액션을 검색하는 쿼리를 보여줍니다.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-actions-all-add-to-cart-2.png" alt="오류로 이어진 모든 Add to Cart 액션에 대한 샘플 검색입니다." style="width:90%;">}}

### 오류 {#errors}

RUM을 사용하여 사용자 세션 중에 발생하는 [프론트엔드 오류][6]를 수집할 수 있습니다. 기본적으로 브라우저 SDK는 처리되지 않은 예외 및 콘솔 오류에 대한 오류 이벤트를 생성합니다. 또한 RUM `addError` API([브라우저][7] 및 [모바일][8]용)를 통해 사용자 지정 오류를 수집할 수 있습니다. 모바일 앱에서는 오류가 세션 종료(크래시라고도 함)로 이어졌는지 확인할 수도 있습니다.

오류는 RUM과 Error Tracking 모두에서 볼 수 있습니다. Error Tracking은 스택 트레이스가 포함된 소스, 사용자 지정, 보고서 및 콘솔 오류를 처리합니다.

#### 샘플 검색: 애플리케이션의 페이지에서 발생한 모든 크래시 목록 {#sample-search-list-of-all-crashes-that-occurred-on-a-page-in-the-application}

이 예제는 특정 애플리케이션의 cart 페이지에서 발생한 모든 크래시를 보기 위해 오류 이벤트 내에서 검색하는 쿼리를 보여줍니다.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-sample-search-errors.png" alt="페이지에서 발생한 모든 크래시에 대한 샘플 검색입니다." style="width:90%;">}}

### 리소스 {#resources}
리소스는 뷰에서 수집되며, 예를 들어 XHR, JS 로딩, 이미지 또는 글꼴과 같이 애플리케이션에서 네트워크 공급자로 보내는 외부 요청을 포함합니다. 뷰에서 수집되므로 애플리케이션에서 로드된 모든 리소스를 쿼리하거나 단일 뷰에서 발생한 리소스만으로 범위를 좁힐 수 있습니다. 

#### 샘플 검색: `/demo` 뷰에서 로드된 모든 이미지를 이미지 크기로 필터링한 목록 {#sample-search-a-list-of-all-images-loaded-on-the-demo-view-filtered-by-image-size}

이 예시에서는 이벤트 유형 드롭다운에서 {{< ui >}}Resources{{< /ui >}}을 선택한 다음, 쿼리를 통해 `/demo` 뷰에서 로드된 1000kilobytes 이상의 이미지를 나열합니다.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-resources-1.png" alt="homepage 뷰에서 로드된 1000kilobytes 이상의 모든 이미지에 대한 샘플 검색입니다." style="width:90%;">}}

### 긴 작업 {#long-tasks}
긴 작업은 지정된 시간 동안 UI 스레드를 차단하는 모든 작업을 의미합니다. 예를 들어 모바일에서는 화면이 300milliseconds 넘게 차단될 경우 프레임 정지가 긴 작업에 해당할 수 있습니다.

#### 샘플 검색: 500ms 넘게 지속된 모든 프레임 정지 긴 작업 {#sample-search-all-frozen-frame-long-tasks-that-lasted-more-than-500-ms}

이 예시에서는 이벤트 유형 드롭다운에서 {{< ui >}}Long tasks{{< /ui >}}를 선택한 다음 지속 시간을 지정합니다.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-long-tasks-1.png" alt="500milliseconds 넘게 지속된 모든 프레임 정지 긴 작업에 대한 샘플 검색입니다." style="width:90%;">}}

### Vitals {#vitals}

Vitals는 구성 요소 수준에서 애플리케이션의 성능을 측정하기 위해 생성한 사용자 지정 Vitals입니다. 예를 들어 페이지의 일부가 렌더링되거나 구성 요소가 사용자 상호 작용에 응답하는 데 걸리는 시간을 측정할 수 있습니다.

#### 샘플 검색: 사용자 지정 바이탈 checkout loading time이 1000ms 넘게 지속된 모든 세션 목록 {#sample-search-a-list-of-all-sessions-where-the-custom-vital-checkout-loading-time-lasted-more-than-1000ms}

이 예시에서는 이벤트 유형 드롭다운에서 {{< ui >}}Vitals{{< /ui >}}를 선택하고 checkout loading time을 지정합니다.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-events-vitals-1.png" alt="사용자 지정 바이탈 `checkout-loading-time`의 지속 시간이 1000ms를 초과한 모든 세션에 대한 샘플 검색입니다." style="width:90%;">}}

## 문제 해결 {#troubleshooting}

### 쿼리 작성 후 데이터 미표시 {#no-data-appears-after-writing-a-query}

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-no-data-appears-4.png" alt="쿼리를 작성한 후 데이터가 나타나지 않는 예시입니다." style="width:90%;">}}

쿼리를 작성한 후 데이터가 보이지 않으면 이벤트 선택기가 검색창의 내용과 일치하는지 확인하세요. 위 예시에서 이벤트 선택기는 {{< ui >}}sessions{{< /ui >}} 내에서 검색하도록 설정되어 있지만, 검색창에는 {{< ui >}}action{{< /ui >}} 속성만 포함되어 있습니다. 액션 관련 데이터를 보려면 뷰 선택기를 actions로 전환하세요. 여전히 데이터가 보이지 않으면 시간 범위 선택기를 확인하여 데이터가 나타나야 하는 시간 창에 있는지 확인하세요.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-data-now-appears-1.png" alt="뷰 및 시간 범위 선택기를 사용하여 쿼리를 업데이트하는 예시입니다." style="width:90%;">}}

### 다른 이벤트 유형에 중첩된 이벤트 유형 쿼리 {#querying-an-event-type-that-is-nested-in-a-different-event-type}

특정 액션을 쿼리할 때는 상위 이벤트 유형을 사용할 수 있지만, 동일하거나 더 낮은 수준의 이벤트 유형은 사용할 수 없습니다. 예를 들어, 액션은 뷰 아래에 중첩되어 있으며, 액션과 오류는 계층 구조상 동일한 수준에 있습니다. 즉, 특정 페이지에서 발생한 모든 액션과 오류를 쿼리할 수는 있지만, 특정 오류 유형이 포함된 모든 액션을 쿼리할 수는 없습니다.

#### 샘플 검색: `/`에서 발생한 상위 10개 액션 {#sample-search-the-top-10-actions-that-occurred-on}

이 예시는 홈페이지를 나타내는 `/`에서 발생한 상위 10개 액션을 확인하기 위해 상위 목록 뷰를 사용하여 actions 이벤트 유형에서 모든 뷰 이름을 검색합니다.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-top-ten-actions-1.png" alt="홈페이지에서 발생한 상위 10개 액션에 대한 샘플 검색입니다." style="width:90%;">}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=browser
[2]: /ko/account_management/billing/rum/#when-does-a-session-expire
[3]: /ko/real_user_monitoring/setup/data_collected/?platform=browser#event-specific-attributes
[4]: /ko/real_user_monitoring/setup/data_collected/?platform=browser#default-attributes
[5]: /ko/real_user_monitoring/guide/send-rum-custom-actions/?tab=npm
[6]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[7]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser#manual-error-reporting
[8]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=ios#manually-report-errors