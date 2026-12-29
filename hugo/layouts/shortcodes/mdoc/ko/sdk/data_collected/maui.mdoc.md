<!--
This partial contains data collected information for the .NET MAUI SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

##  개요 {% #overview %}

Datadog .NET MAUI SDK for RUM은 관련 텔레메트리 및 속성이 포함된 이벤트를 생성합니다. 텔레메트리는 이벤트와 관련된 측정에 사용할 수 있는 정량화 가능한 값입니다. 속성은 RUM Explorer에서 텔레메트리 값을 슬라이스(그룹화)하는 데 사용되는 정량화할 수 없는 값입니다.

대부분의 .NET MAUI 모니터링 데이터는 RUM용 네이티브 Datadog iOS 및 Android SDK에 의해 수집되며, 동일한 기간 동안 보관됩니다.

*  iOS 이벤트별 텔레메트리 및 속성에 대해서는 [RUM iOS 수집 데이터][1]를 참조하세요.
*  Android 이벤트별 텔레메트리 및 속성에 대해서는 [RUM Android 수집 데이터][2]를 참조하세요.

##  .NET MAUI 계층에서 수집되는 항목 {% #whats-collected-by-the-net-maui-layer %}

이러한 이벤트는 네이티브 iOS 또는 Android SDK로 전달되기 전에 .NET MAUI SDK에서 발생합니다. 이러한 이벤트는 위에서 언급한 iOS 및 Android와 동일한 이벤트 스키마를 사용하며, MAUI 관련 참고 사항은 다음과 같습니다.

|  이벤트 |  트리거 |  참고 사항 |
|---|---|---|
| **뷰** | MAUI 페이지 탐색(`Application.PageAppearing`): Shell 경로 변경, `Navigation.PushAsync` 및 모달 포함 | `view.name`은 확인된 Shell 경로(예: `MainPage/DetailPage`)이며, Shell을 사용하지 않는 탐색의 경우 페이지 클래스 이름입니다. [뷰 명명 우선순위][3]를 참조하세요. |
| **액션** | `Button`, `ImageButton`, `Switch`, `CheckBox`, `Picker` 및 `TapGestureRecognizer`/`SwipeGestureRecognizer` | `action.target.name`을 탭할 때 `AutomationId` → `StyleId`(`x:Name`) → 컨트롤 유형 이름 순으로 결정됩니다. [액션 대상 명명 우선순위][4]를 참조하세요. |
| **리소스** |  모든 `HttpClient` 요청(`DiagnosticListener`을 통해 추적, 타사 라이브러리에서 보낸 요청 포함) |  플랫폼 계층이 아닌 .NET 계층에서 캡처되므로, 관리 코드에서 보낸 요청은 네이티브 HTTP 스택을 통해 나타나지 않는 경우에도 표시됩니다. |
| **오류** | 처리되지 않은 C# 예외(`AppDomain.UnhandledException`), 관찰되지 않은 작업 예외(`TaskScheduler.UnobservedTaskException`), 그리고 (선택 사항) `NativeCrashReportEnabled = true` | 일 때의 네이티브 iOS/Android 충돌. C# 오류에는 관리 코드의 스택 트레이스가 포함되며, 네이티브 충돌에는 플랫폼 스택 트레이스가 포함됩니다. [충돌 보고 및 Error Tracking][5]을 참조하세요. |

##  자동 데이터 수집 비활성화 {% #disabling-automatic-data-collection %}

Datadog에서 [**Digital Experience** > **Performance Monitoring** > **Application List**][6]로 이동하여 애플리케이션 설정에 액세스하세요. 클라이언트 IP 또는 지리적 위치 데이터 수집을 중단하려면 해당 설정을 선택 해제하세요.

코드에서 개별 MAUI 추적기를 사용자 지정하거나 비활성화하려면 [Track Navigation][7], [Track User Interactions][8] 및 [Track Network Requests][9]를 참조하세요.

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=ios#event-specific-attributes-ios
[2]: /ko/real_user_monitoring/setup/data_collected/?platform=android#event-specific-attributes-android
[3]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=maui#view-naming-priority
[4]: /ko/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=maui#action-target-naming-priority
[5]: /ko/real_user_monitoring/application_monitoring/maui/error_tracking/
[6]: https://app.datadoghq.com/rum/list
[7]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=maui
[8]: /ko/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=maui
[9]: /ko/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=maui
