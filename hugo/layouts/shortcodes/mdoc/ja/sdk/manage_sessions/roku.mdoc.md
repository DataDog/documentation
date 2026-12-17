## セッションのサンプリングレートの設定 {% #configure-the-session-sample-rate %}

セッションのサンプリングレートは、Datadog に送信される RUM(リアルユーザーモニタリング) セッションの割合を制御します。SDK を初期化する際に、`sessionSampleRate` を 0 から 100 までの整数に設定します。デフォルトは 100 で、すべてのセッションが保持されます。

```vb.net
datadogroku_initialize({
    clientToken: "<CLIENT_TOKEN>",
    applicationId: "<APPLICATION_ID>",
    site: "{% region-param key="roku_site" /%}",
    env: "<ENV_NAME>",
    sessionSampleRate: 100,
    launchArgs: args
})
```

セッションのサンプリングレートは調整できますが、保持するデータ量の制御には [保持フィルター][1] の使用を Datadog は推奨しています。

## セッション ID の取得 {% #retrieve-the-session-id %}

Roku SDK では、実行時に RUM セッション ID を取得できません。

[1]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
