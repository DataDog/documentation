---
aliases:
- /ko/real_user_monitoring/guide/getting-started-rum-deployment-tracking/
description: Datadog에서 RUM을 설정하여 새 릴리스를 캡처하고, 배포를 추적하며, 성능을 분석하는 방법을 알아보세요.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: 설명서
  text: RUM 탐색기에서 RUM 데이터 시각화
- link: /tracing/version_tracking
  tag: 설명서
  text: Datadog APM에서 버전 태그로 배포 모니터링하기
- link: https://www.datadoghq.com/blog/datadog-rum-deployment-tracking
  tag: 블로그
  text: RUM의 배포 추적을 사용하여 문제가 있는 프런트엔드 배포의 문제 해결하기
title: RUM 배포 추적 시작
---
## 개요 {#overview}
팀이 빠르게 개선 작업을 반복하며 코드를 배포함에 따라 오류 급증이나 페이지 로드 시간 증가를 유발한 정확한 변경 사항을 찾기가 어려울 수 있습니다. RUM 배포 추적을 사용하면 최근 배포나 릴리스가 애플리케이션의 성능 문제를 일으키는지 확인하고 문제의 원인을 파악할 수 있습니다.

## 설정 {#setup}
`version` 태그를 사용하여 소프트웨어 배포 전략을 지원하는 배포 및 서비스 동작을 모니터링할 수 있습니다. RUM 배포 추적을 시작하려면 애플리케이션에 RUM 버전을 추가해야 합니다.

### 브라우저 RUM {#browser-rum}
{{< tabs >}}
{{% tab "npm" %}}

```javascript
import { datadogRum } from '@datadog/browser-rum';

// Initialize Datadog Browser SDK
datadogRum.init({
  ...
  version: '1.0.0',
  ...
});
```

{{% /tab %}}
{{% tab "CDN async" %}}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
      ...
      version: '1.0.0',
      ...
    })
})
```

{{% /tab %}}
{{% tab "CDN sync" %}}

```javascript
window.DD_RUM &&
    window.DD_RUM.init({
      ...
      version: '1.0.0',
      ...
    })
```
{{% /tab %}}
{{< /tabs >}}

### 모바일 RUM {#mobile-rum}

#### Android RUM {#android-rum}

버전 태그는 애플리케이션의 매니페스트에서 자동으로 캡처됩니다.

#### iOS RUM {#ios-rum}

버전 태그는 애플리케이션의 `info.plist`에서 자동으로 캡처됩니다.

## RUM에서 배포 성능 분석 {#analyze-your-deployment-performance-in-rum}

{{< tabs >}}
{{% tab "브라우저 RUM" %}}

### 애플리케이션 개요 페이지에서 버전 태그 사용 {#using-version-tags-on-the-application-overview-page}

버전 태그로 구성된 애플리케이션에는 애플리케이션 개요 페이지에 {{< ui >}}Deployment Tracking{{< /ui >}} 섹션이 있습니다. {{< ui >}}Deployment Tracking{{< /ui >}} 섹션은 선택한 시간 간격 동안 활성화된 애플리케이션 및 서비스의 모든 버전을 보여줍니다.

이를 통해 문제를 발견하는 즉시 릴리스 후보를 롤백하여 부정적인 사용자 경험을 방지할 수 있습니다. 이러한 기본 제공 그래프는 여러 버전의 데이터를 통합하여 보여주므로 애플리케이션의 문제가 심각해지기 전에 더 쉽게 식별할 수 있습니다.

다음 항목이 표시됩니다.
- 버전별 P75 로딩 시간
- 버전별 총 사용자 세션
- 버전별 오류율

이 위젯 아래의 표에는 다음 항목이 표시됩니다.
- 해당 기간 동안 애플리케이션 및 해당 서비스에 배포된 버전 이름.
- 해당 버전의 사용자 세션 수
- 뷰당 평균 오류 수
- P75 로딩 시간
- Core Web Vitals에 대한 P75

이 위젯들은 대시보드와 모니터로 내보낼 수 있습니다.

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/browser-rum-app-overview-deployment-tracking.png" alt="RUM 애플리케이션 개요의 브라우저 배포 추적" style="width:100%;">}}


### 배포 비교 {#deployment-comparison}

{{< ui >}}List of Versions{{< /ui >}}* 표에서 원하는 버전 행을 클릭하면 버전 비교 페이지가 열려 동일한 서비스의 두 버전을 비교할 수 있습니다. 기본적으로 선택한 버전은 이전의 모든 버전과 비교됩니다. 선택 항목을 변경하여 지난 30일 이내의 두 버전을 비교할 수 있습니다.

{{< ui >}}Application Overview{{< /ui >}} 페이지의 그래프와 마찬가지로, {{< ui >}}User Sessions{{< /ui >}}, {{< ui >}}Core Web Vitals{{< /ui >}} 및 {{< ui >}}Errors{{< /ui >}} 그래프에는 배포 롤아웃의 개요 또는 오류율 급증이 표시됩니다. 이 페이지에서는 그래프에 비교를 위해 선택한 버전이 강조 표시되고, 다른 모든 버전은 회색으로 표시되어 추가적인 컨텍스트를 제공합니다.

릴리스를 모니터링하는 동안 이 기능을 사용하면 코드 배포 성능을 기존 라이브 코드와 비교하여 새 코드가 제대로 작동하는지, 그리고 버전 간에 새로운 오류가 발생하지 않았는지 확인할 수 있습니다.

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/browser-deployment-tracking-comparison.png" alt="브라우저 배포 추적 비교" style="width:75%;">}}

{{< ui >}}Issues{{< /ui >}} 탭에는 두 버전 각각에 대해 감지된 오류의 차이가 나열되며 다음 사항을 강조합니다.
- 버전별 오류 수
- 버전별 오류가 있는 뷰 비율(%)
- Error Tracking 이슈

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/browser-deployment-tracking-comparison-error.png" alt="브라우저 배포 추적 비교 오류" style="width:75%;">}}

### RUM 배포 추적 파워팩 살펴보기 {#explore-the-rum-deployment-tracking-powerpacks}
대시보드의 파워팩 메뉴를 사용하여 {{< ui >}}Deployment Version Tracking{{< /ui >}} 파워팩을 검색하면 RUM 서비스에 대한 배포 추적을 대시보드에 추가할 수 있습니다. 그런 다음 대시보드를 계속 개선하고 다른 위젯을 추가하여 팀이 새로운 기능을 안전하게 릴리스하도록 도울 수 있습니다.

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/browser-deployment-tracking-powerpack.png" alt="브라우저 배포 추적 파워팩" style="width:75%;">}}

{{% /tab %}}
{{% tab "모바일 RUM" %}}

### 애플리케이션 개요 페이지에서 버전 태그 사용 {#using-version-tags-on-the-application-overview-page-1}

버전 태그가 설정된 애플리케이션의 애플리케이션 개요 페이지에는 {{< ui >}}Deployment Tracking{{< /ui >}} 섹션이 있습니다. {{< ui >}}Deployment Tracking{{< /ui >}} 섹션은 선택한 시간 간격 동안 활성화된 애플리케이션 및 서비스의 모든 버전을 보여줍니다.

이를 통해 문제를 발견하는 즉시 릴리스 후보를 빠르게 롤백하여 부정적인 사용자 경험을 방지할 수 있습니다. 이러한 기본 제공 그래프는 여러 버전의 데이터를 집계하므로 애플리케이션의 문제가 심각해지기 전에 더 쉽게 식별할 수 있습니다.

다음 항목이 표시됩니다.
- 버전별 평균 애플리케이션 시작 시간
- 버전별 총 사용자 세션
- 버전별 오류율

이 위젯 아래의 표에는 다음 항목이 표시됩니다.
- 해당 기간 동안 애플리케이션 및 해당 서비스에 배포된 버전 이름.
- 해당 버전의 앱 실행 횟수
- 오류율
- 충돌률
- P90 애플리케이션 시작 시간

이 위젯들은 대시보드와 모니터로 내보낼 수 있습니다.

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/mobile-rum-app-overview-deployment-tracking.png" alt="RUM 애플리케이션 개요의 모바일 배포 추적" style="width:100%;">}}

### 배포 비교 {#deployment-comparison-1}

{{< ui >}}List of Versions{{< /ui >}} 표에서 원하는 버전 행을 클릭하면 버전 비교 페이지가 열려 동일한 서비스의 두 버전을 비교할 수 있습니다. 기본적으로 선택한 버전은 이전의 모든 버전과 비교됩니다. 선택 항목을 변경하여 지난 30일 이내의 두 버전을 비교할 수 있습니다.

{{< ui >}}Application Overview{{< /ui >}} 페이지의 그래프와 마찬가지로, {{< ui >}}User Sessions{{< /ui >}}, {{< ui >}}Mobile Vitals{{< /ui >}} 및 {{< ui >}}Errors{{< /ui >}} 그래프에는 배포 롤아웃의 개요 또는 오류율 급증이 표시됩니다. 이 페이지에서는 그래프에 비교를 위해 선택한 버전이 강조 표시되고, 다른 모든 버전은 회색으로 표시되어 추가적인 컨텍스트를 제공합니다.

릴리스를 모니터링하는 동안 이 기능을 사용하면 코드 배포 성능을 기존 라이브 코드와 쉽게 비교하여 새 코드가 제대로 작동하는지, 버전 간에 새로운 오류가 발생하지 않았는지 확인할 수 있습니다.

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/mobile-deployment-tracking-comparison.png" alt="모바일 배포 추적 비교" style="width:75%;">}}

{{< ui >}}Issues{{< /ui >}} 탭에는 두 버전 각각에 대해 감지된 오류의 차이가 나열되며 다음 사항을 강조합니다.
- 버전별 오류 수
- 버전별 오류가 있는 뷰 비율(%)
- Error Tracking 이슈

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/mobile-deployment-tracking-comparison-error.png" alt="모바일 배포 추적 비교 오류" style="width:75%;">}}

### RUM 배포 추적 파워팩 살펴보기 {#explore-the-rum-deployment-tracking-powerpacks-1}
대시보드의 파워팩 메뉴를 사용하여 {{< ui >}}Deployment Version Tracking{{< /ui >}} 파워팩을 검색하면 RUM 서비스에 대한 배포 추적을 대시보드에 추가할 수 있습니다. 그런 다음 필요에 따라 조정하고 다른 위젯을 대시보드에 추가하여 팀이 새로운 기능을 안전하게 릴리스하도록 도울 수 있습니다.

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/mobile-deployment-tracking-powerpack.png" alt="브라우저 배포 추적 파워팩" style="width:75%;">}}


{{% /tab %}}
{{< /tabs >}}

## 추가 자료 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}