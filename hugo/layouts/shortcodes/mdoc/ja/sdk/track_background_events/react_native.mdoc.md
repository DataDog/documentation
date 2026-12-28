{% alert level="info" %}
バックグラウンドイベントを追跡するとセッション数が増加し、請求に影響する可能性があります。ご質問がある場合は、[Datadog サポートにお問い合わせください][1]。
{% /alert %}

アプリケーションがバックグラウンドにある場合 (アクティブなビューがない場合など)、クラッシュやネットワークリクエストなどのイベントを追跡できます。

Datadog の構成の初期化時に、次のスニペットを追加します。

```javascript
rumConfiguration.trackBackgroundEvents = true;
```

[1]: /ja/help/
