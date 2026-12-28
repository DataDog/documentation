## 세션 샘플링 비율 구성 {% #configure-the-session-sample-rate %}

세션 샘플링 비율은 Datadog으로 전송되는 RUM 세션의 비율을 제어합니다. `RumConfig`에서 0.0과 100.0 사이의 값으로 설정합니다. 기본값은 100.0이며, 모든 세션을 유지합니다.

{% tabs %}
{% tab label="C++" %}

```cpp
datadog::RumConfig rum_config("<rum_application_id>");
rum_config.SetSessionSampleRate(100.0f);
```
{% /tab %}
{% tab label="C" %}

```c
dd_rum_config_t* rum_config = dd_rum_config_create("<rum_application_id>");
dd_rum_config_set_session_sample_rate(rum_config, 100.0f);
```
{% /tab %}
{% /tabs %}

세션 샘플링 비율을 조정할 수 있지만, Datadog은 [보존 필터][1]를 사용하여 보존되는 데이터량을 제어할 것을 권장합니다.

## 세션 ID 가져오기 {% #retrieve-the-session-id %}

RUM 세션 ID를 검색하면 문제 해결에 도움이 될 수 있습니다. 예를 들어, 지원 요청, 이메일 또는 버그 보고서에 세션 ID를 첨부하면, 지원팀이 나중에 Datadog에서 사용자 세션을 찾을 수 있습니다.

런타임에 RUM 세션 ID에 액세스하려면 RUM을 구성할 때 컨텍스트 수신기를 등록합니다(C++ SDK v0.8.0 이상 필요). SDK는 시작 시 현재 상태로 수신기를 한 번 호출하고, 세션, 뷰 또는 익명 사용자 ID가 변경될 때마다 다시 호출합니다. 수신기는 SDK 내부 스레드에서 실행되므로 스레드 안전성을 갖추고 신속하게 반환해야 합니다.

활성 세션이 없거나 활성 세션이 샘플링되지 않은 경우 세션 ID는 모두 0입니다.

{% tabs %}
{% tab label="C++" %}

```cpp
rum_config.SetContextReceiver([&](const datadog::RumContextMessage& msg) {
    // The current session ID is available in msg.session_id
});
```
{% /tab %}
{% tab label="C" %}

```c
static void on_rum_context(const dd_rum_context_message_t* msg, void* userdata) {
    // The current session ID is available in msg->session_id
}

dd_rum_config_set_context_receiver(rum_config, on_rum_context);
```
{% /tab %}
{% /tabs %}

[1]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
