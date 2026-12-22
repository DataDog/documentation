## セッションのサンプリングレートの設定 {% #configure-the-session-sample-rate %}

RUM 設定の `sessionSampleRate` パラメータを使用して、SDK が Datadog に送信するセッションの割合を設定します: すべてのセッションを送信する場合は `100`、送信しない場合は `0` を指定します。追跡対象のセッションからのみ RUM イベントが送信されます。デフォルト値は `100` です: 

```javascript
const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    TrackingConsent.GRANTED,
    {
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>',
            sessionSampleRate: 100,
        }
    }
);
```

セッションのサンプリングレートは調整できますが、Datadog は保持するデータ量の制御に [保持フィルター][1] の使用を推奨します。パラメータの完全なリファレンスについては、[初期化パラメータ][2] を参照してください。

## セッション ID の取得 {% #retrieve-the-session-id %}

RUM セッション ID の取得は、トラブルシューティングに役立ちます。例えば、サポートチームが後で Datadog でユーザーセッションを見つけられるように、サポートリクエスト、メール、バグレポートにセッション ID を添付できます。

実行時に RUM セッション ID にアクセスする方法は次のとおりです: 

```javascript
import { DdRum } from '@datadog/mobile-react-native';

const rumSessionId = await DdRum.getCurrentSessionId();
```

[1]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[2]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=react_native#initialization-parameters
