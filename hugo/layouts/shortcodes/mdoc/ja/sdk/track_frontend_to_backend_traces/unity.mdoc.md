### セットアップ {% #setup %}

**注**: RUM(リアルユーザーモニタリング)とトレースを設定すると、RUM で APM(アプリケーションパフォーマンスモニタリング)の有料データが使用されるため、APM の請求に影響する可能性があります。

1. [RUM Unity Monitoring][1] をセットアップします。

2. ネットワークリクエストには、`UnityWebRequest`をそのまま置き換えられるように設計された`UnityWebRequest`のラッパーである`DatadogTrackedWebRequest`を使用します。`DatadogTrackedWebRequest` は、Datadog 分散トレーシングを有効にします。

3. [{% ui %}Project Settings{% /ui %}](プロジェクト設定)で、[{% ui %}First Party Hosts{% /ui %}](ファーストパーティホスト)を分散トレーシングをサポートするドメインに設定します。

    [{% ui %}First Party Hosts{% /ui %}] ではワイルドカードを使用できませんが、指定したドメインのすべてのサブドメインに一致します。例えば、`api.example.com`は`staging.api.example.com`や`prod.api.example.com`には一致しますが、`news.example.com`には一致しません。

4. _(任意)_バックエンドのトレースを指定した割合で保持するには、[{% ui %}Project Settings{% /ui %}] で [{% ui %}Tracing Sampling Rate{% /ui %}](トレースのサンプリング率)を設定します。これは、プロジェクト設定の [{% ui %}Trace Sample Rate{% /ui %}](トレースのサンプルレート)に対応し、0 から 100 までの割合で指定します。

5. _(任意)_トレースコンテキストをすべてのリソースリクエストに挿入するか、サンプリングされたリクエストのみに挿入するかを制御するには、[{% ui %}Project Settings{% /ui %}] で [{% ui %}Trace Context Injection{% /ui %}](トレースコンテキストの挿入)を [{% ui %}All{% /ui %}](すべて)または [{% ui %}Only Sampled{% /ui %}](サンプリング対象のみ)に設定します。

[1]: /ja/real_user_monitoring/setup/install/?platform=unity
