## バックグラウンドイベント追跡を有効にする {% #enable-background-event-tracking %}

アプリケーションがバックグラウンドにある場合（アクティブなビューがない場合など）、クラッシュやネットワークリクエストなどのイベントを追跡できます。

RUM (リアルユーザーモニタリング) の設定に以下のスニペットを追加します。

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // …
  .trackBackgroundEvents(true)
  .build()
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
  // …
  .trackBackgroundEvents(true)
  .build();
```

{% /tab %}
{% /tabs %}

デフォルトでは、バックグラウンドイベントは追跡されません。

{% alert level="info" %}
バックグラウンドイベントを追跡するとセッション数が増加し、請求に影響を与える可能性があります。質問がある場合は、[Datadog サポートにお問い合わせください](https://docs.datadoghq.com/ja/help/)。
{% /alert %}
