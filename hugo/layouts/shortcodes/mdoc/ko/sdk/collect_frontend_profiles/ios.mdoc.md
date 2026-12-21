**참고**: macOS에서는 프로파일링을 사용할 수 없습니다.

{% img src="real_user_monitoring/ios/ios-profiling-ttid.png" alt="초기 표시 시간 바이탈 이벤트의 iOS 프로파일링 데이터." style="width:90%;" /%}

iOS 프로파일링은 사용자 세션 중 중요한 순간에 느린 메서드를 식별하고 최적화하는 데 도움을 줍니다. iOS 프로파일링은 [mach 커널 API][1]를 기반으로 구축되었으며 모든 애플리케이션 스레드를 주기적으로 샘플링하여 호출 스택을 수집합니다. 

### 전제 조건 {% #prerequisites %}

- 애플리케이션 실행 프로파일링에는 iOS SDK 버전 3.6.0+가 필요합니다.
- 연속 프로파일링에는 iOS SDK 버전 3.14.0+가 필요합니다.

### 설정 {% #setup %}

#### 1단계 - RUM 설정 {% #step-1-set-up-rum %}
데이터 수집을 시작하려면 [Mobile RUM for iOS][3]를 설정하세요.

#### 2단계 - 프로파일링 샘플링 비율 구성 {% #step-2-configure-the-profiling-sampling-rate %}

RUM SDK를 초기화하고 서로 독립적인 `applicationLaunchSampleRate` 및 `continuousSampleRate` 매개변수를 구성합니다.

- `applicationLaunchSampleRate` 매개변수는 초기 화면 표시까지 걸린 시간을 얼마나 자주 프로파일링할지 결정합니다(예: 5는 100번 실행할 때마다 5번 프로파일링한다는 의미입니다).
- `continuousSampleRate` 전체 화면 표시까지 걸린 시간, 애플리케이션 멈춤, 오래 걸리는 작업 또는 [중요 작업][7]을 프로파일링할지 결정합니다(예: 5는 100개 세션 중 5개 세션에서 전체 화면 표시까지 걸린 시간, 애플리케이션 멈춤, 오래 걸리는 작업 및 중요 작업을 프로파일링한다는 의미입니다).

두 샘플링 비율 모두 [RUM 세션 샘플링 비율][4]에 추가로 적용됩니다.

애플리케이션 실행 프로파일링은 `Profiling.enable` 호출 후 다음 실행부터 적용됩니다. SDK는 샘플링 비율을 저장하고 `main` 실행 전에 이를 읽습니다.

{% alert level="danger" %}
값이 지정되지 않은 경우 `applicationLaunchSampleRate` 및 `continuousSampleRate`의 기본값은 모두 5%입니다.
{% /alert %}

```swift
    import DatadogCore
    import DatadogRUM
    import DatadogProfiling

    // Initialize Datadog SDK with your configuration
    Datadog.initialize(
      with: Datadog.Configuration(
        clientToken: "<client token>",  // From Datadog UI
        env: "<environment>",           // for example, "production", "staging"
        service: "<service name>"       // Your app's service name
      ),
      trackingConsent: trackingConsent  // GDPR compliance setting
    )

    // Enable RUM feature
    RUM.enable(
      with: RUM.Configuration(
        applicationID: "<rum application id>"
      )
    )

    // Enable Profiling feature
    Profiling.enable(with:
        Profiling.Configuration(
            applicationLaunchSampleRate: 5.0,
            continuousSampleRate: 5.0
        )
    )
```

### 프로파일링 데이터 탐색 {% #explore-profiling-data %}

Sessions Explorer에서 `@profiling.has_profile` 속성을 사용해 프로파일링된 이벤트만 표시하도록 필터링하고, 어떤 코드가 실행되었으며 사용자 경험에 어떤 영향을 미쳤는지 조사할 수 있습니다. 이는 세션, 뷰, 오류, 장기 실행 작업, 바이탈 및 작업에 사용할 수 있습니다.

#### 초기 표시 시간 및 전체 표시 시간 동안 {% #during-the-time-to-initial-display-and-time-to-full-display %}

iOS 애플리케이션 실행 프로파일링 데이터(`applicationLaunchSampleRate`에 의해 샘플링됨)는 [초기 표시 시간][5] 바이탈 이벤트에 첨부되며 초기 표시 시간에 중지됩니다. [전체 표시 시간][5]은 `continuousSampleRate`에 의해 샘플링된 세션에서만 프로파일링됩니다. 세션 사이드 패널, 뷰 사이드 패널 또는 바이탈 사이드 패널에서 직접 초기 표시 시간 및 전체 표시 시간에 대한 프로필에 액세스할 수 있습니다.

{% img src="real_user_monitoring/ios/ios-profiling-ttfd.png" alt="전체 표시 시간 바이탈 이벤트의 iOS 프로파일링 데이터." style="width:90%;" /%}

**플레임 그래프**를 사용하여 앱 실행 중 실제 경과 시간이 가장 많이 소요되는 함수를 식별하고, **스레드 타임라인**을 사용하여 병렬 실행 패턴을 확인하며, **콜 그래프**를 사용하여 함수 종속성을 추적하세요. 외부 분석이나 더 깊은 조사를 위해 프로파일링 데이터를 다운로드할 수도 있습니다.

{% img src="real_user_monitoring/ios/ios-profiling-thread-timeline.png" alt="스레드 타임라인의 초기 표시 시간에 대한 iOS 프로파일링 데이터." style="width:90%;" /%}

#### 애플리케이션 응답 중단 중 {% #during-application-hangs %}

iOS 프로파일링 데이터는 RUM 세션의 [애플리케이션 응답 중단][6]에 첨부됩니다. 뷰 사이드 패널 또는 오류 이벤트 사이드 패널에서 애플리케이션 응답 중단에 대한 프로필에 액세스할 수 있습니다.

{% img src="real_user_monitoring/ios/ios-profiling-app-hang.png" alt="애플리케이션 응답 중단 이벤트의 iOS 프로파일링 데이터." style="width:90%;" /%}

#### 장기 실행 작업 중 {% #during-long-tasks %}

iOS 프로파일링 데이터는 RUM 세션의 장기 실행 작업 이벤트에 첨부됩니다. 뷰 사이드 패널 또는 장기 실행 작업 이벤트 사이드 패널에서 장기 실행 작업에 대한 프로필에 액세스할 수 있습니다.

{% img src="real_user_monitoring/ios/ios-profiling-long-task.png" alt="장기 실행 작업 이벤트의 iOS 프로파일링 데이터." style="width:90%;" /%}

#### 작업 중 {% #during-operations %}

iOS 프로파일링 데이터는 RUM 세션의 작업 이벤트에 첨부됩니다. 뷰 사이드 패널 또는 작업 이벤트 사이드 패널에서 작업에 대한 프로필에 액세스할 수 있습니다.

{% img src="real_user_monitoring/ios/ios-profiling-operation.png" alt="작업 이벤트 내의 iOS 프로파일링 데이터." style="width:90%;" /%}

#### 프로파일링 페이지 내 {% #within-the-profiling-page %}
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience.png" alt="iOS 프로파일링 데이터의 집계 보기." style="width:100%;" /%}

[**Real User Monitoring > Investigate > Profiles**][8]의 프로파일링 페이지를 사용하면 세션 전반의 프로파일링 데이터를 한곳에서 분석하고 비교할 수 있습니다. 이를 사용하여 프로파일링된 세션을 하나씩 검사하는 대신 시스템 수준의 패턴을 파악하고, 가장 많은 시간을 소비하는 메서드를 비교하며, 최적화 우선순위를 정하세요. 가이드 경험은 다음 단계를 안내합니다.

1. **측정값 선택**: 애플리케이션 시작 측정값([초기 표시 시간][5] 또는 [전체 표시 시간][5]), 장기 실행 작업 또는 [중요 작업][7]의 작업을 선택합니다. 선택적으로 버전이나 OS와 같은 RUM 속성으로 필터링하거나 p95와 같은 특정 분포로 범위를 좁힙니다.
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience_step_2.png" alt="집중할 측정값을 보여주는 iOS 프로파일링 집계 경험의 2단계." style="width:100%;" /%}

2. **비교(선택 사항)**: 두 그룹(예: 서로 다른 버전, OS 유형 또는 백분위수 범위)을 정의하고 나란히 비교하여 그룹 간 성능 차이를 파악합니다.
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience_step_3.png" alt="비교 방법을 보여주는 iOS 프로파일링 집계 경험의 3단계." style="width:100%;" /%}

3. **가장 느린 메서드 조사**: 집계된 프로필에서 가장 많은 시간을 소비하는 메서드를 검토하여 무엇을 먼저 최적화할지 우선순위를 정합니다. 호출 계층 구조를 탐색하여 해당 메서드들이 어떻게 연관되어 있고 스택 전체에서 시간이 어디에 소요되는지 확인하거나, 비교를 선택한 경우 그룹 A와 그룹 B 간의 차이점을 확인합니다.
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience_step_4a.png" alt="그룹 간 비교 결과를 보여주는 iOS 프로파일링 집계 경험의 4단계." style="width:100%;" /%}
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience_step_4b.png" alt="그룹 간 플레임 그래프 비교를 보여주는 iOS 프로파일링 집계 경험의 4단계." style="width:100%;" /%}

#### AI로 프로파일링 데이터 분석 {% #analyze-profiling-data-with-ai %}

- **[Bits Chat][9]**: 초기 표시 시간, 전체 표시 시간, 애플리케이션 응답 중단, 장기 실행 작업 또는 작업과 같은 느린 이벤트의 사이드 패널을 엽니다. 그런 다음 Bits Chat에게 무엇이 이벤트를 느리게 만들었는지 물어보세요. 프로파일링 페이지에서 Bits Chat에게 세션 전반에 걸친 시스템 수준의 병목 현상을 식별하도록 요청하세요.
- **[Datadog MCP Server][10]**: AI 에이전트 및 IDE에서 RUM 이벤트를 조회하고 프로파일링 데이터를 분석합니다. [`profiling` 도구 세트][11]가 필요합니다.

[1]: https://developer.apple.com/documentation/kernel/mach
[3]: /ko/real_user_monitoring/application_monitoring/ios
[4]: /ko/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=ios
[5]: /ko/real_user_monitoring/setup/enable_rum/track_application_startups/?platform=ios
[6]: /ko/real_user_monitoring/setup/data_collected/?platform=ios#error-attributes
[7]: /ko/real_user_monitoring/track_critical_operations/?tab=ios
[8]: https://app.datadoghq.com/rum/profiling
[9]: /ko/real_user_monitoring/investigate_problems/troubleshoot_with_ai/bits_chat/
[10]: /ko/mcp_server/tools/#profiling
[11]: /ko/mcp_server/setup/#toolsets
