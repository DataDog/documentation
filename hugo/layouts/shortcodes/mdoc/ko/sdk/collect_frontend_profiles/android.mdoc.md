{% img src="real_user_monitoring/android/android-profiling-ttid.png" alt="초기 표시 시간 중요 지표 이벤트의 Android 프로파일링 데이터." style="width:90%;" /%}

Android 프로파일링을 사용하면 사용자 세션 중 중요한 순간에 느린 메서드를 식별하고 최적화할 수 있습니다. Android 프로파일링은 [ProfilingManager Android API][1]를 기반으로 구축되었으며 장치의 CPU를 샘플링하여 애플리케이션 프로세스에서 메서드 호출 스택을 수집합니다.

{% alert level="warning" %}
Android 15(API 레벨 35) 이상을 실행하는 장치에서만 프로파일링 데이터가 생성됩니다. ANR 시스템 추적을 생성하려면 Android 16(API 레벨 36) 이상이 필요합니다.
{% /alert %}

### 전제 조건 {% #prerequisites %}

- Android 프로파일링에는 Android SDK 버전 3.16.0 이상이 필요합니다.

### 설정 {% #setup %}

#### 1단계 - RUM 설정 {% #step-1-set-up-rum %}

데이터 수집을 시작하려면 [Mobile RUM for Android][3]를 설정하세요.

#### 2단계 - 프로파일링 샘플링 속도 구성 {% #step-2-configure-the-profiling-sampling-rate %}

RUM SDK를 초기화하고 서로 독립적인 `setApplicationLaunchSampleRate` 및 `setContinuousSampleRate` 매개변수를 구성하세요.

- `setApplicationLaunchSampleRate`은 초기 디스플레이까지의 시간이 프로파일링되는 빈도를 결정합니다(예: 15는 100번의 실행 중 15번 프로파일링이 실행됨을 의미).
- `setContinuousSampleRate` 전체 표시 시간, 애플리케이션 응답 없음(ANR) 오류, 긴 작업 또는 [Critical Operations][4]의 작업이 프로파일링되는지 여부를 결정합니다(예: 15는 100개의 세션 중 15개 세션에서 전체 표시 시간, ANR, 긴 작업 및 작업이 프로파일링됨을 의미).

두 샘플링 속도 모두 [RUM 세션 샘플링 속도][5]에 추가로 적용됩니다. 

{% alert level="danger" %}
값을 지정하지 않으면 `setApplicationLaunchSampleRate` 및 `setContinuousSampleRate`의 기본값은 15%입니다.
{% /alert %}

```kotlin
  class SampleApplication : Application() {
      override fun onCreate() {
          super.onCreate()
          val configuration = Configuration.Builder(
              clientToken = "<CLIENT_TOKEN>",
              env = "<ENV_NAME>",
              variant = "<APP_VARIANT_NAME>"
          ).build()

          Datadog.initialize(this, configuration, trackingConsent)

          // Enable RUM (required for Profiling)
          val rumConfig = RumConfiguration.Builder(applicationId)
              .build()
          Rum.enable(rumConfig)

          // Enable Profiling
          Profiling.enable(
              ProfilingConfiguration.Builder()
                  .setApplicationLaunchSampleRate(15f)
                  .setContinuousSampleRate(15f)
                  .build()
          )
      }
  }
```

{% alert level="warning" %}
프로필의 총량은 `setApplicationLaunchSampleRate` 또는 `setContinuousSampleRate`에 구성된 백분율과 일치하지 않을 수 있습니다. 이러한 차이는 구형 장치의 프로파일링 지원 여부와 장치당 최대 프로파일링 빈도 등 데이터 수집기의 [속도 제한][6]으로 인해 발생합니다.
{% /alert %}

[ProfilingManager API][7]는 디버그 빌드 중에 속도 제한을 비활성화하는 기능도 지원합니다.

#### 3단계 - (선택 사항) 시스템 추적을 통한 ANR 프로파일링 비활성화 {% #step-3-optional-disable-anr-profiling-with-system-traces %}

Android 16(API 레벨 36) 이상을 실행하는 장치에서 SDK는 [ProfilingManager API][2]에 ANR 트리거를 등록합니다. 시스템이 애플리케이션에서 ANR을 감지하면 ANR 발생 직전 기간의 [시스템 추적][10]을 캡처합니다. SDK는 ANR을 RUM 오류로 보고하고 여기에 시스템 추적을 첨부합니다.

시스템 추적을 사용한 ANR 프로파일링은 기본적으로 활성화되어 있으며 `setContinuousSampleRate`와 독립적으로 작동합니다. 시스템 추적은 [RUM 세션 샘플링 속도][5]에 따라 추적되는 세션에 대해서만 수집됩니다.

시스템 추적은 CPU 집약적인 계산보다는 주로 스레드 경합, 차단 I/O 또는 프로세스 간 통신(IPC) 지연으로 인해 발생하는 ANR을 진단하는 데 도움이 됩니다. 시스템 추적은 시간 경과에 따른 스레드 상태와 시스템 수준 이벤트를 보여주며, 이를 통해 이러한 원인을 파악할 수 있습니다.

시스템 추적을 사용한 ANR 프로파일링을 비활성화하려면 2단계의 `ProfilingConfiguration.Builder()` 호출에 `enableAnrTrigger(false)`을 추가하세요.

```kotlin
  Profiling.enable(
      ProfilingConfiguration.Builder()
          .setApplicationLaunchSampleRate(15f)
          .setContinuousSampleRate(15f)
          .enableAnrTrigger(false)
          .build()
  )
```

{% alert level="info" %}
시스템은 트리거 기반 프로파일링에 자체 [속도 제한][6]을 적용하므로 모든 ANR에 시스템 추적이 첨부되지는 않습니다.
{% /alert %}

### 프로파일링 데이터 탐색 {% #explore-profiling-data %}

Sessions Explorer에서 `@profiling.has_profile` 속성을 사용하여 프로파일링된 이벤트로 필터링하고, 어떤 코드가 실행되었으며 사용자 경험에 어떤 영향을 미쳤는지 조사할 수 있습니다. 이는 세션, 뷰, 오류, 긴 작업, 중요 지표 및 작업에 사용할 수 있습니다.

#### 초기 표시 시간 및 전체 표시 시간 측정 중 {% #during-the-time-to-initial-display-and-time-to-full-display %}

Android 애플리케이션 실행 프로파일링 데이터는 RUM 세션의 [초기 표시 시간][8] 및 [전체 표시 시간][8] 중요 지표 이벤트에 첨부됩니다. 세션 사이드 패널, 뷰 사이드 패널 또는 중요 지표 사이드 패널에서 직접 초기 표시 시간 및 전체 표시 시간에 대한 프로필에 액세스할 수 있습니다.

{% img src="real_user_monitoring/android/android-profiling-ttfd.png" alt="전체 표시 시간 이벤트에 대한 Android 프로파일링 데이터." style="width:90%;" /%}

**플레임 그래프**를 사용하여 앱 시작 중 가장 많은 CPU 시간을 소비하는 메서드를 식별하고, **스레드 타임라인**을 사용하여 병렬 실행 패턴을 확인하며, **호출 그래프**를 사용하여 메서드 종속성을 추적하세요. 외부 분석이나 더 심층적인 조사를 위해 프로파일링 데이터를 다운로드할 수도 있습니다.

{% img src="real_user_monitoring/android/android-profiling-thread-timeline.png" alt="스레드 타임라인의 초기 표시 시간에 대한 Android 프로파일링 데이터." style="width:90%;" /%}

#### 애플리케이션 응답 없음 오류 발생 시 {% #during-application-not-responding-errors %}

Android 프로파일링 데이터는 RUM 세션의 [애플리케이션 응답 없음(ANR)][9] 오류에 첨부됩니다. 뷰 사이드 패널이나 오류 이벤트 사이드 패널에서 ANR 오류에 대한 프로필에 액세스할 수 있습니다.

{% img src="real_user_monitoring/android/android-profiling-anr-1.png" alt="메인 스레드의 잠금 경합을 보여주는 System Trace 탭이 표시된 애플리케이션 응답 없음 오류의 Android 프로파일링 데이터." style="width:90%;" /%}

Android 16(API 레벨 36) 이상을 실행하는 장치에서 ANR 오류에는 ANR 발생 시 운영 체제가 캡처한 시스템 추적도 포함될 수 있습니다. 시스템 추적을 사용하여 잠금 경합, I/O 또는 다른 스레드에서의 작업과 같이 메인 스레드를 차단한 원인을 조사하세요. 자세한 내용은 [3단계 - (선택 사항) 시스템 추적을 통한 ANR 프로파일링 비활성화](#step-3---optional-disable-anr-profiling-with-system-traces) 섹션을 참조하세요.

#### 긴 작업 중 {% #during-long-tasks %}

Android 프로파일링 데이터는 RUM 세션의 긴 작업 이벤트에 첨부됩니다. 뷰 사이드 패널이나 긴 작업 이벤트 사이드 패널에서 긴 작업에 대한 프로필에 액세스할 수 있습니다.

{% img src="real_user_monitoring/android/android-profiling-long-task.png" alt="긴 작업 이벤트에 대한 Android 프로파일링 데이터." style="width:90%;" /%}

#### 작업 중 {% #during-operations %}

Android 프로파일링 데이터는 RUM 세션의 작업 이벤트에 첨부됩니다. 뷰 사이드 패널이나 작업 이벤트 사이드 패널에서 작업 프로필에 액세스할 수 있습니다.

{% img src="real_user_monitoring/android/android-profiling-operation.png" alt="작업에 대한 Android 프로파일링 데이터." style="width:90%;" /%}

#### 프로파일링 페이지 내 {% #within-the-profiling-page %}
{% img src="real_user_monitoring/android/android_profiler_aggregate_experience.png" alt="Android 프로파일링 데이터의 통합 분석 화면." style="width:100%;" /%}

[**Real User Monitoring > Investigate > Profiles**][13]에 있는 프로파일링 페이지를 사용하면 여러 세션의 프로파일링 데이터를 한곳에서 분석하고 비교할 수 있습니다. 이 페이지를 사용하여 프로파일링된 세션을 하나씩 검사하는 대신 시스템 수준의 패턴을 파악하고, 리소스를 가장 많이 소비하는 메서드를 비교하며, 최적화 우선순위를 지정하세요. 안내에 따라 다음 단계를 진행할 수 있습니다.

1. **측정값 선택**: 애플리케이션 시작 측정값([초기 표시 시간][11] 또는 [전체 표시 시간][12]), 긴 작업 또는 [Critical Operations][4]의 작업 하나를 선택하세요. 선택적으로 버전이나 OS와 같은 RUM 속성으로 필터링하거나 p95와 같은 특정 분포로 범위를 좁힐 수 있습니다.
{% img src="real_user_monitoring/android/android_profiler_aggregate_experience_step_2.png" alt="집중할 측정값을 보여주는 Android 프로파일링 통합 분석 화면의 2단계." style="width:100%;" /%}

2. **비교(선택 사항)**: 나란히 비교할 두 그룹(예: 다른 버전, OS 유형 또는 백분위수 범위)을 정의하여 그룹 간의 성능 차이를 분리하세요.
{% img src="real_user_monitoring/android/android_profiler_aggregate_experience_step_3.png" alt="비교 방법을 보여주는 Android 프로파일링 통합 분석 화면의 3단계." style="width:100%;" /%}

3. **가장 느린 메서드 조사**: 집계된 프로필에서 가장 많은 시간을 소비하는 메서드를 검토하여 무엇을 먼저 최적화할지 우선순위를 정하세요. 호출 계층 구조를 탐색하여 해당 메서드가 서로 어떻게 연관되어 있는지, 스택 전반에서 어느 부분에 시간이 소요되는지 확인하거나, 비교를 선택한 경우 그룹 A와 그룹 B 간의 차이점을 확인하세요.
{% img src="real_user_monitoring/android/android_profiler_aggregate_experience_step_4a.png" alt="그룹 간 비교 결과를 보여주는 Android 프로파일링 집계 경험의 4단계." style="width:100%;" /%}
{% img src="real_user_monitoring/android/android_profiler_aggregate_experience_step_4b.png" alt="그룹 간 플레임 그래프 비교를 보여주는 Android 프로파일링 집계 경험의 4단계." style="width:100%;" /%}

#### AI로 프로파일링 데이터 분석 {% #analyze-profiling-data-with-ai %}

- **[Bits Chat][14]**: 초기 표시 시간, 전체 표시 시간, ANR 오류, 긴 작업 또는 오퍼레이션과 같은 느린 이벤트의 측면 패널을 엽니다. 그런 다음 Bits Chat에게 이벤트가 느려진 원인을 물어보세요. 프로파일링 페이지에서 Bits Chat에게 세션 전반의 시스템 수준 병목 현상을 식별해 달라고 요청하세요.
- **[Datadog MCP Server][15]**: AI 에이전트 및 IDE에서 RUM 이벤트를 조회하고 프로파일링 데이터를 분석하세요. [`profiling` 도구 모음][16]이 필요합니다.

[1]: https://developer.android.com/topic/performance/tracing/profiling-manager/overview
[2]: https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture
[3]: /ko/real_user_monitoring/application_monitoring/android
[4]: /ko/real_user_monitoring/track_critical_operations/?tab=android
[5]: /ko/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=android
[6]: https://developer.android.com/topic/performance/tracing/profiling-manager/will-my-profile-always-be-collected#how-rate-limiting-works
[7]: https://developer.android.com/topic/performance/tracing/profiling-manager/debug-mode
[8]: /ko/real_user_monitoring/setup/enable_rum/track_application_startups/?platform=android
[9]: /ko/real_user_monitoring/setup/data_collected/?platform=android#error-attributes
[10]: https://developer.android.com/topic/performance/tracing
[11]: https://developer.android.com/topic/performance/issues/launch-time#time-initial
[12]: https://developer.android.com/topic/performance/issues/launch-time#time-full
[13]: https://app.datadoghq.com/rum/profiling
[14]: /ko/real_user_monitoring/investigate_problems/troubleshoot_with_ai/bits_chat/
[15]: /ko/mcp_server/tools/#profiling
[16]: /ko/mcp_server/setup/#toolsets
