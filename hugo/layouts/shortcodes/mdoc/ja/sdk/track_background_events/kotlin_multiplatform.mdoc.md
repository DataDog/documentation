## バックグラウンドイベントの追跡の有効化 {% #enable-background-event-tracking %}

アプリケーションがバックグラウンドにある場合(アクティブなビューがない場合など)、クラッシュやネットワークリクエストなどのイベントを追跡できます。

RUM 設定に次のスニペットを追加します: 

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // …
  .trackBackgroundEvents(true)
  .build()
```

デフォルトでは、バックグラウンドイベントは追跡されません。

{% alert level="info" %}
バックグラウンドイベントを追跡するとセッション数が増加し、請求に影響を与える可能性があります。ご質問がある場合は、[Datadog サポートにお問い合わせください](https://docs.datadoghq.com/ja/help/)。
{% /alert %}
