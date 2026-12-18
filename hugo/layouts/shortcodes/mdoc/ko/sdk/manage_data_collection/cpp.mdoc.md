추적 동의를 구성하려면 [Datadog SDK 설치][1]의 **추적 동의 구성(GDPR 규정 준수)** 단계를 참조하세요.

### 현재 세션 중지{% #stop-the-current-session %}

현재 RUM 세션을 명시적으로 종료하려면 `StopSession`를 호출하세요. `StartView()`, `StartAction()` 또는 `AddAction()`을 다음에 호출하면 자동으로 새 세션이 시작됩니다. 새 세션이 사용자 동작에 의해 트리거되는 경우, 이전 세션의 마지막 활성 뷰가 새 세션에서 다시 시작됩니다.

{% tabs %}
{% tab label="C++" %}

```cpp
rum->StopSession();
```

{% /tab %}
{% tab label="C" %}

```c
dd_rum_stop_session(rum);
```

{% /tab %}
{% /tabs %}

### SDK 중지{% #stop-the-sdk %}

{% tabs %}
{% tab label="C++" %}

C++에서 `Core` 및 `Rum`는 `std::shared_ptr` 참조로 관리됩니다. SDK는 코어에 대한 마지막 참조가 해제되면 자동으로 중지되므로 일반적인 사용 시 명시적인 정리 작업은 필요하지 않습니다.

범위를 벗어나기 전에 SDK를 중지하려면 `Stop()`을 명시적으로 호출하세요.

```cpp
core->Stop();
```

{% /tab %}
{% tab label="C" %}

C API는 명시적인 리소스 관리가 필요합니다. C API를 통해 생성된 모든 객체에 대해 일치하는 삭제 함수를 호출하세요. `dd_core_stop`를 호출하여 모든 백그라운드 활동을 중지한 다음, 각 기능을 해제하고 코어를 해제하세요.

```c
dd_core_stop(core);
dd_rum_destroy(rum);
dd_core_destroy(core);
```

{% /tab %}
{% /tabs %}

[1]: /ko/real_user_monitoring/setup/install/?platform=cpp
