## セッションのサンプリングレート設定 {% #configure-the-session-sample-rate %}

メインプロセスの `init` 呼び出しで `sessionSampleRate` を設定し、収集するセッションの割合を `0` から `100` の範囲で制御します。`0` はセッションを収集せず、`100` (デフォルト)はすべてのセッションを収集します。

```typescript
await init({
  // ...
  sessionSampleRate: 80,
});
```

メインプロセスは、自身およびメインプロセスを通じて報告を行うレンダラープロセスのセッションを管理します。`sessionPersistence` を含む、レンダラーの `datadogRum.init` 呼び出しで設定されたサンプリングオプションは無視されます。

`sessionReplaySampleRate`および `profilingSampleRate` は、サンプリングされたセッションにのみ適用されます。`sessionSampleRate: 0` の場合、どのセッションでも Session Replay は記録されず、プロファイリングも行われません。

## セッションの停止 {% #stop-a-session %}

共有デバイスやキオスク端末からエンドユーザーがサインアウトする場合などに、メインプロセスで `stopSession` を呼び出して現在のセッションを終了します。どのウィンドウであっても、次のエンドユーザーの操作によって新しいセッションが開始されます。

```typescript
import { stopSession } from '@datadog/electron-sdk';

stopSession();
```

## セッションの有効期限{% #session-expiration %}

セッション中にメインプロセスとレンダラープロセスで生成されたすべての RUM (リアルユーザーモニタリング)イベントは、同じ `session.id` を共有します。`init` が完了する前に開かれたウィンドウからは、セッションを維持する操作を含め、データは一切送信されません。エンドユーザーがそのようなウィンドウのみを操作した場合、15 分間操作がないとセッションは期限切れとなり、新しいセッションは開始されません。詳細については、[トラブルシューティング][1]を参照します。

[1]: /ja/real_user_monitoring/reference/troubleshooting/?platform=electron#browser-windows-opened-before-init-completes-are-not-tracked
