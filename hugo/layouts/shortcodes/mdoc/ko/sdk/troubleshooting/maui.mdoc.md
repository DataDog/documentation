<!--
This partial contains troubleshooting content for the .NET MAUI SDK.
It can be included in the .NET MAUI SDK troubleshooting page or in the unified client_sdks view.
-->

##  개요 {% #overview %}

Datadog .NET MAUI SDK 사용 중 문제가 발생하면 [GitHub의 오픈 이슈][1]에서 알려진 문제와 해결 방법을 확인하세요. 문제가 계속되면 추가 지원을 위해 [Datadog 지원팀][2]에 문의하세요.

## 상세 SDK 로깅 활성화 {% #enable-verbose-sdk-logging %}

문제 진단을 돕기 위해 상세 SDK 로깅을 활성화할 수 있습니다. SDK 구성에서 `Verbosity`을 설정하세요. 제공된 수준 이상의 모든 내부 메시지가 Logcat(Android)과 Xcode 디버거 콘솔(iOS)에 기록됩니다.

```csharp
using Datadog.Maui;
using Datadog.Maui.Configuration;

DdSdk.Initialize(new DdSdkConfiguration
{
    ClientToken = "<CLIENT_TOKEN>",
    Environment = "<ENV_NAME>",
    TrackingConsent = TrackingConsent.Granted,
    Verbosity = SdkVerbosity.DEBUG,
});
```

지원되는 수준: `DEBUG`, `INFO`, `WARN`, `ERROR`. 동일한 속성을 JSON([파일 기반 구성][3])을 통해 설정할 수 있습니다.

```json
{ "Verbosity": "DEBUG" }
```

진단 중에만 상세 로깅을 활성화하세요. 추가적인 로그 볼륨이 디버그 장치의 애플리케이션 성능에 영향을 줄 수 있습니다.

## Datadog에 RUM 이벤트가 표시되지 않음 {% #no-rum-events-appear-in-datadog %}

아래 확인 절차를 순서대로 진행하세요.

### 1. SDK가 초기화되었는지 확인 {% #1-confirm-the-sdk-is-initialized %}

`DdSdk.Initialize`(패턴 2) 및 `.UseDatadog(...)`(패턴 1)은 다른 Datadog API 호출보다 먼저 실행되어야 합니다. 기본 위치가 아닌 곳(예: 기능 플래그로 제어되는 시작 경로)에서 초기화하는 경우, 해당 코드가 모든 콜드 시작 시 실행되는지 확인하세요.

상세 로깅을 활성화하면 SDK가 활성 사이트, 환경 및 기능 세트를 확인하는 시작 메시지를 출력합니다.

### 2. 추적 동의가 `Granted` {% #2-confirm-tracking-consent-is-granted %}인지 확인

`TrackingConsent`이(가) `Pending` 또는 `NotGranted`인 경우, SDK는 데이터를 전송하지 않습니다. 사용자가 개인정보 보호 대화 상자에 동의한 후 런타임에 동의 상태를 업데이트하세요.

```csharp
DdSdk.SetTrackingConsent(TrackingConsent.Granted);
```

전체 상태 머신은 [추적 동의 설정(GDPR 규정 준수)][4]을 참조하세요.

### 3. 올바른 Datadog 사이트인지 확인 {% #3-confirm-the-right-datadog-site %}

기본 사이트는 `Us1`입니다. 조직이 다른 사이트(`Us3`, `Us5`, `Eu1`, `Ap1`, `Ap2`, `Us1Fed`)에 있는 경우, `DdSdkConfiguration`에서 `Site`을 그에 맞게 설정하세요. 이 문서 페이지 상단의 사이트 선택기가 코드 샘플을 그에 맞게 업데이트합니다.

### 4. 애플리케이션 ID와 클라이언트 토큰 확인 {% #4-confirm-the-application-id-and-client-token %}

잘못된 애플리케이션 ID를 사용하면 서버 측에서 이벤트가 알림 없이 삭제됩니다. [**Digital Experience** > **Add an Application**][5]에서 생성한 애플리케이션과 값을 다시 확인하세요.

## 이벤트는 나타나지만 스택 추적이 심볼화되지 않음 {% #events-appear-but-stack-traces-are-not-symbolicated %}

네이티브 iOS 충돌의 경우, `.dSYM` 번들을 Datadog에 업로드해야 합니다. 전체 파이프라인은 [심볼화된 스택 추적 가져오기][6]를 참조하세요.

관리형 C# 스택 추적의 경우, 파일 이름과 줄 번호는 `datadog-ci`과 함께 업로드된 휴대용 PDB 파일을 통해 서버 측에서 확인됩니다. 파일이 없으면 프레임에 메서드 이름만 표시됩니다. 자세한 내용은 [C# 심볼화 작동 방식][7]을 참조하세요.

## C# 오류 및 네이티브 충돌이 두 번 나타남 {% #c-errors-and-native-crashes-appear-twice %}

`NativeCrashReportEnabled = true`인 경우, 앱 충돌을 일으키는 처리되지 않은 C# 예외는 관리형 C# 오류(`AppDomain.UnhandledException`를 통해)와 네이티브 충돌(플랫폼 충돌 보고기를 통해)로 각각 보고됩니다. 이는 의도된 동작이며, 두 이벤트는 세션과 뷰를 공유하므로 서로 연관시킬 수 있습니다. 하나만 유지하려면 [`ErrorEventMapper`][8]을 사용하여 필터링하세요.

## 자동 작업이 잘못된 뷰로 그룹화됨 {% #automatic-actions-are-bucketed-under-the-wrong-view %}

`TapGestureRecognizer.Tapped` 및 `SwipeGestureRecognizer.Swiped`은 완료 시에만 실행되므로, 탐색을 트리거하는 탭이나 스와이프는 소스 뷰가 아닌 대상 뷰에 기록됩니다. 이는 명시적 제스처 인식기가 있는 `View`에만 영향을 미치는 알려진 제한 사항이며, `Button` 및 `ImageButton` 탭은 영향을 받지 않습니다. [알려진 제한 사항: 제스처 기반 탐색][9]을 참조하세요.

## 뷰 속성이 잘못된 뷰에 연결됨 {% #view-attributes-attach-to-the-wrong-view %}

`DdRum.AddViewAttribute` 호출은 호출 시점에 SDK에서 활성화된 뷰를 대상으로 실행됩니다. 페이지 생성자나 `OnAppearing`에서 호출하면 SDK가 아직 새 페이지에 대해 `StartView` 호출을 하지 않았으므로 속성이 이전 뷰에 적용됩니다.

대신 `OnNavigatedTo`에서 `AddViewAttribute`을 호출하세요. 그때가 되면 SDK가 대상 뷰를 시작한 상태가 됩니다. [뷰 속성 추가][10]를 참조하세요.

## `dotnet publish` 완료 후 기호가 업로드되지 않음 {% #symbols-arent-uploaded-after-dotnet-publish-finishes %}

`datadog-ci`이 없거나 `DATADOG_API_KEY`가 설정되지 않은 경우 MSBuild 대상이 메시지 없이 건너뛰어집니다. 터미널 로거는 기본적으로 해당 메시지를 숨깁니다. 메시지를 보려면 `dotnet publish`에 `-v n -tl:off`을 추가하세요.

```bash
dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
  -p:DatadogUploadSymbols=true -v n -tl:off
```

전체 진단 목록은 [기호 업로드 문제 해결][11]을 참조하세요.

[1]: https://github.com/DataDog/dd-sdk-maui/issues
[2]: /ko/help/
[3]: /ko/real_user_monitoring/setup/install/?platform=maui
[4]: /ko/real_user_monitoring/setup/install/?platform=maui
[5]: https://app.datadoghq.com/rum/application/create
[6]: /ko/error_tracking/frontend/mobile/maui/#get-symbolicated-stack-traces
[7]: /ko/error_tracking/frontend/mobile/maui/#how-c-symbolication-works
[8]: /ko/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=maui
[9]: /ko/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=maui#known-limitation-gesture-driven-navigation
[10]: /ko/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=maui#add-view-attributes
[11]: /ko/error_tracking/frontend/mobile/maui/#troubleshooting
