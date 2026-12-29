## セッションのサンプルレートを設定する {% #configure-the-session-sample-rate %}

セッションのサンプルレートは、Datadog に送信される RUM セッションの割合を制御します。RUM を有効にする際は、`SessionSampleRate` に 0 から 100 までの値を設定します。デフォルトは `100.0` で、すべてのセッションが保持されます。

```csharp
.UseDatadogRum(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",
    SessionSampleRate = 100.0,
})
```

セッションのサンプルレートは調整できますが、Datadog は保持するデータ量の制御に [保持フィルター][1] の使用を推奨しています。

## セッション ID を取得する {% #retrieve-the-session-id %}

RUM セッション ID の取得は、トラブルシューティングに役立ちます。例えば、サポートへの問い合わせ、メール、バグ報告にセッション ID を添付すると、サポートチームが後で Datadog 内のユーザーセッションを検索できます。

実行時に RUM セッション ID にアクセスするには、`DdRum.GetCurrentSessionId()` を使用します (.NET MAUI SDK v0.2.0 以降が必要です)。セッションがまだアクティブでない場合は、`null` が返されます: 

```csharp
string? sessionId = DdRum.GetCurrentSessionId();
```

[1]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
