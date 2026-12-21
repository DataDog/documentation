## セッションのサンプリングレートの設定 {% #configure-the-session-sample-rate %}

セッションのサンプリングレートは、Datadog に送信される RUM (リアルユーザーモニタリング) セッションの割合を制御します。`RumConfig` で 0.0 から 100.0 の間の値に設定します。デフォルトは 100.0 で、すべてのセッションが保持されます。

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

セッションのサンプリングレートを調整することは可能ですが、Datadog では保持するデータ量を制御するために [保持フィルター][1] を使用することを推奨しています。

## セッション ID の取得 {% #retrieve-the-session-id %}

RUM セッション ID を取得することは、トラブルシューティングに役立ちます。例えば、サポートチームが後で Datadog 内のユーザーセッションを見つけられるように、サポートリクエスト、メール、またはバグレポートにセッション ID を添付することができます。

実行時に RUM セッション ID にアクセスするには、RUM の設定時にコンテキストレシーバーを登録します (C++ SDK (ソフトウェア開発キット) v0.8.0 以降が必要です)。SDK は起動時に現在の状態を渡してレシーバーを 1 回呼び出し、その後はセッション、ビュー、または匿名ユーザー ID が変更されるたびに呼び出します。レシーバーは SDK 内部のスレッドで実行されるため、スレッドセーフであり、速やかに処理を終える必要があります。

アクティブなセッションがない場合、またはアクティブなセッションがサンプリングされていない場合、セッション ID はすべてゼロになります。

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

[1]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
