## セッションのサンプルレートの設定 {% #configure-the-session-sample-rate %}

`DatadogRumConfiguration` の `sessionSamplingRate` パラメータを使用して、SDK(ソフトウェア開発キット) が Datadog に送信するセッションの割合を `0.0` から `100.0` の間で設定します。デフォルトは `100.0` (すべてのセッション) です: 

```dart
final configuration = DatadogConfiguration(
    // other configuration...
    rumConfiguration: DatadogRumConfiguration(
        applicationId: '<YOUR_APPLICATION_ID>',
        sessionSamplingRate: 100.0,
    ),
);
```

セッションのサンプルレートは調整できますが、Datadog では保持するデータ量の制御に [保持フィルタ][1] を使用することを推奨しています。パラメータの完全なリファレンスについては、[初期化パラメータ][2]を参照してください。

## セッション ID(識別子) の取得 {% #retrieve-the-session-id %}

RUM(リアルユーザーモニタリング) セッション ID の取得は、トラブルシューティングに役立ちます。例えば、サポートチームが後で Datadog 内のユーザーセッションを見つけられるように、サポートリクエスト、メール、またはバグレポートにセッション ID を添付できます。

`sessionStarted` イベントを待たずに、実行時に RUM セッション ID にアクセスできます: 

```dart
final sessionId = await DatadogSdk.instance.rum?.getCurrentSessionId();
```

[1]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[2]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=flutter#initialization-parameters
