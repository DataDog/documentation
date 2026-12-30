## 自動リソース収集 {% #automated-resource-collection %}

`DatadogTrackedWebRequest` を `UnityWebRequest` のドロップイン代替として使用すると、HTTP 呼び出しをリソースとして自動的に追跡できます: 

```csharp
var request = DatadogTrackedWebRequest.Get("https://api.example.com/users");
yield return request.SendWebRequest();
```

`DatadogTrackedWebRequest` は [Datadog distributed tracing][1] も有効にします。分散トレーシングを有効にするには、{% ui %}[Project Settings](プロジェクト設定){% /ui %} の Datadog セクションにある {% ui %}[First Party Hosts](ファーストパーティホスト){% /ui %} を、分散トレーシングをサポートするドメインに設定します。{% ui %}[Trace Sample Rate](トレースサンプリングレート){% /ui %} 設定を使用して、分散トレーシングのサンプリングレートを変更することもできます。

{% ui %}[First Party Hosts]{% /ui %} はワイルドカードを許可しませんが、指定したドメインのどのサブドメインにも一致します。例えば、`api.example.com`は`staging.api.example.com`および`prod.api.example.com`には一致しますが、`news.example.com`には一致しません。

## 手動リソース収集 {% #manual-resource-collection %}

サードパーティプロバイダーの API などのカスタムリソースを追跡するには、ロードの前後でリソースの追跡を開始・停止します:

```csharp
DatadogSdk.Instance.Rum.StartResource(
    "resource-key",
    RumHttpMethod.Get,
    url
);

// Later, when the response arrives
DatadogSdk.Instance.Rum.StopResource(
    "resource-key",
    200,
    RumResourceType.Image
);
```

リクエストが失敗した場合は、代わりに `StopResourceWithError` または `StopResourceWithErrorInfo` を使用します。SDK がリソースの開始と完了を照合できるように、`resourceKey` 文字列は同時にアクティブなリソース間で一意である必要があります。

収集される属性については、[収集データ][2] を参照します。

[1]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=unity
[2]: /ja/real_user_monitoring/setup/data_collected/?platform=unity
