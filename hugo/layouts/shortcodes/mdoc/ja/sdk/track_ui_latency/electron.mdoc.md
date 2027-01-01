Core Web Vitals とビューの読み込み時間は、Browser SDK によってレンダラープロセスで収集されます。[Browser SDK の UI レイテンシを追跡][1] を参照します。

## カスタム継続時間バイタル {% #custom-duration-vitals %}

メインプロセスでは、すでにわかっている継続時間を記録するか、開始呼び出しと停止呼び出しの間の継続時間を測定します。

```typescript
import { addDurationVital, startDurationVital, stopDurationVital } from '@datadog/electron-sdk';

addDurationVital('database.migration', {
  startTime: Date.now() - 1_500,
  duration: 1_500,
  context: { database: 'documents' },
});

startDurationVital('document.open', {
  vitalKey: 'document-42',
  context: { source: 'recent-files' },
});
await openDocument();
stopDurationVital('document.open', {
  vitalKey: 'document-42',
  context: { result: 'success' },
});
```

- 時間は ms 単位です。
- `vitalKey` を使用して、名前が同じで互いに重なる継続時間を測定します。これは測定を識別するものであり、イベントには含まれません。
- 保留中のバイタルと同じ`name`および`vitalKey`でバイタルを開始すると、保留中の測定が置き換えられます。
- SDK は開始呼び出しと停止呼び出しのオプションをマージし、停止時の値が優先されます。不明なバイタルを停止しても何も起こりません。
- 測定の開始と停止は同じプロセスで行います。レンダラーで継続時間を測定するには、対応する `@datadog/browser-rum` API を使用します。

[1]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser
