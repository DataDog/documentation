## 自動リソース収集 {% #automated-resource-collection %}

RUM を有効にすると、Browser SDK はすべての RUM ビュー(ページ読み込み)について、[XMLHttpRequest][1](XHR)や Fetch リクエストに加え、画像、CSS ファイル、JavaScript アセット、フォントファイルなどのリソースとアセットを自動的に収集します。それぞれについて RUM リソースイベントが生成され、詳細なタイミングとメタデータが含まれます。

RUM リソースは、収集時にアクティブな RUM ビューに関連するすべてのコンテキストを継承します。

### 早期データ収集 {% #early-data-collection %}

Browser SDK v7 以降、SDK は初期化前に発生する XHR および Fetch リクエストとリソースを自動的に収集します。一部の早期リソースでは、ステータスコードなどのプロパティが欠落している場合があります。

Browser SDK v6.21.0 から v6.x では、`trackEarlyRequests` 初期化パラメーターを `true` に設定して、早期データ収集を有効にします。このパラメーターは v7 で削除されました。[Browser SDK アップグレードガイド][16]を参照してください。

{% alert level="danger" %}
`beforeSend` を使用する場合、初期リクエストに関連付けられたプロパティが未定義になる可能性があります。
{% /alert %}

例: 

```javascript
window.DD_RUM.init({
    ...
    beforeSend(event, eventContext) {
      if (event.type === 'resource' && event.resource.type === 'xhr') {
        eventContext.xhr.response // This might now break because `eventContext.xhr` is not necessarily defined
      }
    }
})
```

### サードパーティリソースの特定 {% #identify-third-party-resources %}

RUM は、リソース URL のホスト部分からリソースプロバイダーの名前とカテゴリを推測します。リソース URL のホストが現在のページ URL のホストと一致する場合、カテゴリは `first party` に設定されます。それ以外の場合、カテゴリは、例えば `cdn`、`analytics`、または `social` になります。

## GraphQL リクエストの追跡 {% #track-graphql-requests %}

Browser SDK は、GraphQL リクエストにオペレーション固有のメタデータを自動的に付加できるため、RUM で個々のオペレーションを特定してデバッグしやすくなります。

SDK の初期化中に `allowedGraphQlUrls` を設定して、どのエンドポイントを GraphQL として扱うかを指定します。

```javascript
import { datadogRum } from '@datadog/browser-rum'

datadogRum.init({
    applicationId: '<DATADOG_APPLICATION_ID>',
    clientToken: '<DATADOG_CLIENT_TOKEN>',
    site: 'datadoghq.com',
    allowedGraphQlUrls: [
        "https://api.example.com/graphql",
    ]
})
```

追加データを収集するには、拡張設定を使用します。

```javascript
datadogRum.init({
    allowedGraphQlUrls: [
        {
            match: "https://api.example.com/graphql",
            trackPayload: true,          // Include GraphQL query (limited to 32 KB)
            trackResponseErrors: true    // Capture GraphQL errors from responses
        }
    ]
})
```

該当するリクエストについて、SDK はオペレーションの種類、オペレーション名、変数に加え、オプションで GraphQL クエリのペイロードとレスポンスのエラーを自動的に抽出します。収集される属性の完全なリストについては、[GraphQL attributes][2]を参照してください。

**注**: 必要に応じて(機密データをマスキングする場合など)、[`beforeSend` callback][3]で GraphQL 変数を変更できます。

## WebSocket 接続の追跡 {% #track-websocket-connections %}

{% callout url="" header="プレビュー" btn_hidden=true %}
WebSocket モニタリングはプレビュー版です。`betaTrackWebSockets` オプションおよび収集される属性は、一般提供開始前に変更される可能性があります。アクセスをリクエストする必要はありません。有効にするには、`betaTrackWebSockets` を `true` に設定します。
{% /callout %}

Browser SDK は [WebSocket][13] 接続を収集できます。各接続は、`resource.type:websocket` を持つ RUM リソースイベントとして報告されます。このイベントは、追跡された接続の存続期間について、接続が開くまでにかかった時間、接続が開いていた時間、接続がどのように終了したか、および各方向で交換されたメッセージの数を要約します。RUM Explorer でこれらのイベントを使用して、失敗した接続、低速な接続、または予期せず終了した接続を調査します。

この機能には、Browser SDK v7.16.0 以降が必要です。

### WebSocket 追跡のセットアップ {% #set-up-websocket-tracking %}

SDK の初期化中に [`betaTrackWebSockets`][14] を `true` に設定します。WebSocket の収集は、リソース収集が有効になっている場合（`trackResources: true`）にのみ実行されます。

```javascript
import { datadogRum } from '@datadog/browser-rum'

datadogRum.init({
    applicationId: '<DATADOG_APPLICATION_ID>',
    clientToken: '<DATADOG_CLIENT_TOKEN>',
    site: 'datadoghq.com',
    trackResources: true,
    betaTrackWebSockets: true
})
```

SDK は、ユーザーがページを離れたとき、またはセッションが終了したときにまだ開いている接続を報告します。`resource.websocket.tracking_end_reason` 属性は、追跡が停止した理由を示します。[WebSocket attributes][15]を参照してください。

### WebSocket URL 内の機密データのマスキング {% #redact-sensitive-data-in-websocket-urls %}

SDK は、WebSocket URL からクエリ文字列を自動的に削除します。パスや認証情報を含む URL の残りの部分は、そのまま収集されます。パス内の識別子などの機密データが含まれている場合は、[`beforeSend` callback][3]を使用してマスキングします。

Datadog は SDK が送信するイベントから WebSocket リソースを構築するため、リソースイベント自体を変更することはできません。代わりに、`vital.type` が `websocket` である `vital` 型の SDK イベントを変更します。

これらのイベントの以下のプロパティを変更できます。

| 属性                             | 型   | 説明                                                        |
| ------------------------------------- | ------ | ------------------------------------------------------------------ |
| `vital.websocket.url`                 | 文字列 | WebSocket 接続の URL。                                |
| `vital.websocket.requested_protocols` | 配列  | WebSocket 接続を開く際に要求されたサブプロトコル。   |
| `vital.websocket.selected_protocol`   | 文字列 | WebSocket 接続に対してサーバーが選択したサブプロトコル。|
| `vital.websocket.close_reason`        | 文字列 | WebSocket 接続が閉じられた理由。                     |

例えば、WebSocket URL からルーム識別子をマスキングするには、次のようにします。

```javascript
datadogRum.init({
    ...,
    betaTrackWebSockets: true,
    beforeSend: (event) => {
        if (event.type === 'vital' && event.vital.type === 'websocket') {
            // The URL is not present on every WebSocket event, so check that it exists
            if (event.vital.websocket.url) {
                event.vital.websocket.url = event.vital.websocket.url.replace(/\/rooms\/[^/]+/, '/rooms/REDACTED')
            }
        }
        return true
    }
})
```

単一のイベント名だけでなく、すべての `websocket` イベントにマスキングを適用します。SDK は接続ごとに複数の `websocket` イベントを送信し、そのうちの複数に URL が含まれます。

**注**: WebSocket イベントは `beforeSend` で破棄できません。`beforeSend` が WebSocket イベントに対して `false` を返す場合でも、SDK はそのイベントを送信し、ブラウザのコンソールに警告を記録します。WebSocket 接続の収集を停止するには、設定から `betaTrackWebSockets` を削除します。

## ネットワークヘッダーの収集 {% #collect-network-headers %}

リソースのリクエストヘッダーと応答ヘッダーを収集するには、`trackResourceHeaders` を設定します。設定の詳細については [`RumInitConfiguration.trackResourceHeaders`][4] を、収集される属性については [Resource network headers][5] を参照してください。

## RUM リソースと APM トレースのリンク {% #link-rum-resources-to-apm-traces %}

リクエストがスタックの各層を移動する際のエンドツーエンドの可視性を確保するには、RUM データを対応するバックエンドトレースと接続します。これにより、以下のことが可能になります。

* ユーザーに表示されたエラーの原因となったバックエンドの問題を特定します。
* スタック内の問題によってユーザーがどの程度影響を受けているかを把握します。
* フレームグラフで完全なエンドツーエンドのリクエストを確認し、正確なコンテキストを保ちながら RUM と APM の間を行き来できます。

この機能の設定に関する詳細については、[Track Frontend-to-Backend Traces][6]を参照してください。

{% img src="real_user_monitoring/browser/resource_performance_graph.png" alt="RUM リソースの APM トレース情報" /%}

## クロスオリジンリソース{% #cross-origin-resources %}

一部のリソースタイミングと属性は、[Resource Timing API][7]を使用して収集されます。ただし、リソースが現在のページとは異なる URL から取得される場合(例: `www.example.com` でホストされている Web アプリケーションが `static.example.com` からリソースを読み込む場合)、ブラウザのセキュリティポリシーにより、この情報の一部へのアクセスが制限されます。

### リソースタイミング{% #resource-timings %}

詳細なリソースタイミングを収集するには、クロスオリジンリソースに `Timing-Allow-Origin` HTTP レスポンスヘッダーを追加します。例えば、任意のオリジンに対してリソースタイミングへのアクセスを許可するには、`Timing-Allow-Origin: *` を使用します。CORS の詳細については、MDN Web Docs の [Cross-origin timing information][8]を参照してください。

### リソースステータスコード{% #resource-status-code %}

リソースステータスコードを収集するには、`Access-Control-Allow-Origin` HTTP レスポンスヘッダーと `crossorigin` 属性を関連する HTML タグに追加して、クロスオリジンリソースへのアクセスを許可します。例えば、任意のオリジンに対してリソースステータスコードへのアクセスを許可するには、`Access-Control-Allow-Origin: *` を使用し、HTML タグに `crossorigin="anonymous"` を追加します。詳細については、MDN Web Docs の [`Access-Control-Allow-Origin` ヘッダー][9] および [`crossorigin` 属性][10] を参照します。

**注**: 一部のフィールドは、すべてのブラウザで使用できない場合があります。例えば、`resource.status_code` は Safari では利用できません。[ブラウザの互換性][11] を参照します。

リソースに対して収集されるタイミングと属性については、[収集されるデータ][12] を参照します。

[1]: https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest
[2]: /ja/real_user_monitoring/setup/data_collected/?platform=browser#graphql-attributes
[3]: /ja/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser#modify-rum-events
[4]: https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html#trackresourceheaders
[5]: /ja/real_user_monitoring/setup/data_collected/?platform=browser#resource-network-headers
[6]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser
[7]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming
[8]: https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Resource_timing#cross-origin_timing_information
[9]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Allow-Origin
[10]: https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin
[11]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming/responseStatus#browser_compatibility
[12]: /ja/real_user_monitoring/setup/data_collected/?platform=browser#resource-timing-attributes
[13]: https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API
[14]: https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html#betatrackwebsockets
[15]: /ja/real_user_monitoring/setup/data_collected/?platform=browser#websocket-attributes
[16]: /ja/real_user_monitoring/guide/browser-sdk-upgrade/#early-requests-always-collected
