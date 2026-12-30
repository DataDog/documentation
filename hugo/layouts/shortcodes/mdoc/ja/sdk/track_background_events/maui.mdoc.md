{% alert level="info" %}
バックグラウンドイベントを追跡するとセッション数が増加し、課金に影響する可能性があります。ご質問がある場合は、[Datadog サポートにお問い合わせください][1]。
{% /alert %}

アプリケーションがバックグラウンドにある場合 (アクティブなビューがない場合など) でも、クラッシュやネットワークリクエストなどのイベントを追跡できます。バックグラウンドイベントを追跡することで、ビューが表示される前や、ユーザーがアプリをバックグラウンドに移動した後に発生したクラッシュを報告するのにも役立ちます。

バックグラウンドイベントを追跡するには、RUM (リアルユーザーモニタリング) を有効にする際に `TrackBackgroundEvents` を `true` に設定します:

```csharp
.UseDatadogRum(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",
    TrackBackgroundEvents = true,
})
```

[1]: /ja/help/
