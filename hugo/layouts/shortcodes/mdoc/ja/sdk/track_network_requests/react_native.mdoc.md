## 自動リソース収集 {% #automated-resource-collection %}

ネットワークリクエストを RUM (リアルユーザーモニタリング) リソースとして自動的に追跡するには、RUM 設定で `trackResources` を `true` に設定します。

```javascript
rumConfiguration: {
    applicationId: '<DATADOG_APPLICATION_ID>',
    trackResources: true,
    firstPartyHosts: [
        { match: 'example.com', propagatorTypes: [PropagatorType.DATADOG, PropagatorType.TRACECONTEXT] }
    ]
}
```

これにより、[XMLHttpRequest][1] および Fetch リクエストがリソースとして自動的に追跡されます。`firstPartyHosts`を使用して、それらのホストへのリクエストに対する分散トレーシングを有効にします。

## 手動リソース収集 {% #manual-resource-collection %}

カスタムリソースを追跡するには、リソースが読み込まれる前に追跡を開始し、読み込み後に停止します。

```javascript
DdRum.startResource('<RESOURCE_KEY>', 'GET', url, {}, Date.now());
// ... perform the request ...
DdRum.stopResource('<RESOURCE_KEY>', 200, 'xhr', undefined, {}, Date.now());
```

## リソースタイミング {% #resource-timings %}

リソース追跡では、以下のタイミングが提供されます。

-   `First Byte`: リクエストがスケジュールされてからレスポンスの最初のバイトが届くまでの時間。これには、ネイティブレベルでのリクエスト準備にかかる時間、ネットワーク遅延、およびサーバーがレスポンスを準備するのにかかった時間が含まれます。
-   `Download`: レスポンスの受信にかかった時間。

リソースに対して収集される属性については、[収集データ][2] を参照します。

[1]: https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest
[2]: /ja/real_user_monitoring/setup/data_collected/?platform=react_native
