## メインプロセスのトレース {% #main-process-traces %}

Electron SDK は `dd-trace-js` を使用し、設定するため、トレースに追加のセットアップは不要です。SDK は、以下のメインプロセスの活動に対してトレースを生成します。

- ネットワークリクエスト
- コマンド実行

メインプロセスが行うリクエストには、トラッキングへの同意が `'granted'` または `'pending'` の場合、トレースヘッダーが付与されます。同意が拒否された場合、トレースヘッダーは付与されません。[データ収集の管理][1] を参照します。

### トレースサンプリングレート {% #trace-sampling-rate %}

メインプロセスの `init` 呼び出しで `traceSampleRate` を設定し、`traceSamplingRules` ルールが一致しない場合に保持するメインプロセスのトレースの割合を `0` から `100` の間で指定します。デフォルトは `100` です。

### トレースサンプリングルール {% #trace-sampling-rules %}

`traceSamplingRules` を使用して、SDK が保持するメインプロセスのトレースを制御します。ルートトレースが開始されると、SDK はルールを順番に評価します。最初に一致したルールによって保持するトレースの割合が設定され、どのルールにも一致しないトレースには `traceSampleRate` が使用されます。

| フィールド | 必須 | 説明 |
|-------|----------|-------------|
| `sampleRate` | はい | 一致したトレースのうち保持する割合 (`0` から `100` まで)。|
| `name` | いいえ | ルートスパンの操作名（`http.request` など）と一致します。|
| `resource` | いいえ | ルートスパンのリソース（HTTP メソッド `GET` など）と一致します。|
| `tags` | いいえ | ルートスパンのタグを名前と値で照合します。設定されたすべてのタグが一致する必要があります。|

パターンは、大文字と小文字を区別しないグロブです。子スパンは、ルートスパンのサンプリング判定を継承します。

```typescript
await init({
  // ...
  traceSamplingRules: [{ tags: { 'http.url': '*/health' }, sampleRate: 0 }],
});
```

## レンダラープロセスのトレース {% #renderer-process-traces %}

レンダラープロセスが行うリクエストをバックエンドのトレースに接続するには、Browser SDK で `allowedTracingUrls` を設定します。[Browser SDK でフロントエンドからバックエンドへのトレースを追跡する方法][2] を参照します。

[1]: /ja/real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=electron#tracking-consent
[2]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser
