{% alert level="info" %}
バックグラウンドイベントを追跡するとセッション数が増加し、請求に影響を与える可能性があります。ご不明な点がございましたら、[Datadog サポートにお問い合わせください][1]。
{% /alert %}

アプリケーションがバックグラウンドにある場合 (アクティブなビューがない場合など)、クラッシュやネットワークリクエストなどのイベントを追跡できます。

バックグラウンドイベントを追跡するには、`DatadogRumConfiguration` で `trackBackgroundEvents` を `true` に設定します。このオプションには、Flutter SDK バージョン 2.13.0 以降が必要です。

```dart
final configuration = DatadogConfiguration(
  // ...
  rumConfiguration: DatadogRumConfiguration(
    applicationId: '<APPLICATION_ID>',
    trackBackgroundEvents: true,
  ),
);
```

[1]: /ja/help/
