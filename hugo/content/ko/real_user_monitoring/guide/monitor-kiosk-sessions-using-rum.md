---
description: RUM을 사용하여 키오스크 세션을 모니터링하기 위한 가이드입니다.
further_reading:
- link: /real_user_monitoring/administer_and_extend_rum/dashboards/
  tag: 설명서
  text: RUM 대시보드
title: RUM을 사용하여 키오스크 세션 모니터링
---
## 개요 {#overview}
패스트푸드 주문 기기나 항공사 체크인 단말기와 같은 키오스크 애플리케이션은 종종 여러 사용자가 빠르게 연속해서 사용합니다. 이러한 이유로 자동 세션 만료(예: 15분간 비활성 상태가 지속되거나 세션의 총 지속 시간이 4시간에 도달한 경우)를 기다리는 대신 사용자 작업에 따라 세션 종료를 트리거하는 것은 각 사용자에 대한 정확한 세션 데이터와 메트릭을 수집하는 데 필수적입니다. Datadog RUM SDK를 사용하면 향상된 세션 추적 경험을 위해 이 기능을 활용할 수 있습니다.

## 사용자가 상호 작용을 종료할 때 `stopSession()` 사용 {#use-stopsession-when-users-end-their-interaction}

홈 화면으로 돌아가거나 로그아웃하는 등 사용자가 애플리케이션과의 상호 작용을 마칠 때 SDK `stopSession()` 메서드를 사용하여 세션을 중지하세요. 사용자가 애플리케이션과 다시 상호 작용하거나 새로운 뷰가 시작될 때(모바일 전용) 새로운 세션이 생성됩니다.

세션 내에서 사용자가 식별된 경우, 새로 시작하려면 `stopSession()`을 호출한 후 사용자 정보를 지우는 것이 좋습니다. 애플리케이션 프레임워크별 문서: [브라우저][1], [iOS][2], [Android][3], [Flutter][4], [React Native][5].

### 브라우저 {#browser}

이 기능에는 RUM 브라우저 SDK 버전 v4.37.0 이상이 필요합니다. 설치 지침은 [여기][6]를 참조하세요. 

`stopSession()` 메서드는 설치 방법에 따라 다릅니다.

{{< tabs >}}
{{% tab "NPM" %}}

```javascript
datadogRum.stopSession()
```

{{% /tab %}}
{{% tab "CDN async" %}}

```javascript
DD_RUM.onReady(function() {
    DD_RUM.stopSession()
})
```

{{% /tab %}}
{{% tab "CDN sync" %}}

```javascript
window.DD_RUM &&
  window.DD_RUM.stopSession()
```

{{% /tab %}}
{{< /tabs >}}

애플리케이션이 **여러 브라우저 탭**에서 열려 있는 경우, RUM 세션을 중지하면 모든 탭의 세션이 종료됩니다.

애플리케이션이 **Logs SDK**를 사용하는 경우, RUM 세션을 중지하면 Logs 세션도 함께 종료됩니다.

### Mobile {#mobile}

`stopSession()` 메서드는 모바일 SDK 프레임워크에 따라 다릅니다.

{{< tabs >}}
{{% tab "iOS" %}}

이 기능에는 RUM iOS SDK 버전 1.18.0 이상이 필요합니다. 설치 지침은 [여기][1]를 참조하세요. 

```swift
RUMMonitor.shared().stopSession()
```

[1]: /ko/real_user_monitoring/setup/install/?platform=ios

{{% /tab %}}
{{% tab "Android" %}}

이 기능에는 RUM Android SDK 버전 1.19.0 이상이 필요합니다. 설치 지침은 [여기][1]를 참조하세요. 

```kotlin
GlobalRumMonitor.get().stopSession()
```

[1]: /ko/real_user_monitoring/setup/install/?platform=android

{{% /tab %}}
{{% tab "Flutter" %}}

이 기능에는 RUM Flutter SDK 버전 1.4.0 이상이 필요합니다. 설치 지침은 [여기][1]를 참조하세요.

```dart
DatadogSdk.instance.rum?.stopSession();
```

[1]: https://docs.datadoghq.com/ko/real_user_monitoring/setup/install/?platform=flutter

{{% /tab %}}
{{% tab "React Native" %}}

이 기능을 사용하려면 RUM React Native SDK 버전 1.6.0 이상이 필요합니다. 설치 지침은 [여기][1]를 참조하세요.

```javascript
DdRum.stopSession()
```

[1]: /ko/real_user_monitoring/setup/install/?platform=react_native

{{% /tab %}}
{{< /tabs >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#clear-user-information
[2]: /ko/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=ios
[3]: /ko/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=android#set-user-information
[4]: /ko/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=flutter#set-user-information
[5]: /ko/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=react_native
[6]: /ko/real_user_monitoring/application_monitoring/browser/