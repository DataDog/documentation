---
description: beforeSend コールバックを使用して、Datadog に送信される前に RUM イベントを拡充、変更、またはフィルタリングし、データ制御を強化します。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: ドキュメント
  text: Explorer で RUM データを可視化する
- link: https://learn.datadoghq.com/courses/custom-data-rum-javascript
  tag: Learning Center
  text: JavaScript Web アプリケーション向けの RUM でカスタムデータを収集する
title: beforeSend を使用してブラウザ RUM データを拡充および制御する
---
## 概要 {#overview}

RUM Browser SDK は RUM イベントをキャプチャし、その主要な属性を設定します。`beforeSend`コールバック関数を使用すると、RUM SDK によって収集されたすべてのイベントに、Datadog に送信される前にアクセスできます。

RUMイベントをインターセプトすることで、次のことが可能になります。

* RUM イベントにコンテキスト属性を追加して拡充する
* RUM イベントの内容を変更したり、機密情報を含む文字列をマスキングしたりする ([編集可能なプロパティのリスト][1]を参照)
* 選択した RUM イベントを破棄する

## イベントとコンテキストの構造 {#event-and-context-structure}
`beforeSend`コールバック関数を使用すると、`event`と`context`の 2 つのオブジェクトにアクセスできます。

```javascript
function beforeSend(event, context)
```

### イベント {#event}
イベントは RUM Browser SDK によって生成されます。さまざまなイベントタイプと収集される属性の詳細については、[収集される RUM データ][2]のドキュメントを参照します。

`event.type`プロパティを使用すると、イベントのタイプを識別できます。

```json
{
    ...,
    "event.type": "resource",
    ...
}
```

### コンテキスト {#context}
コンテキストは、イベントの作成をトリガーするブラウザ API で構成されています。コンテキストの値は`event.type`によって異なります。
| RUM イベントタイプ       | コンテキスト                                                         |
|----------------------|-----------------------------------------------------------------|
| ビュー                 | [Location][3]                                                   |
| アクション               | [Event][4]                                                      |
| リソース (XHR)       | [XMLHttpRequest][5] および [PerformanceResourceTiming][6]          |
| リソース (Fetch)     | [Request][7]、[Response][8]、および [PerformanceResourceTiming][6] |
| リソース (その他)     | [PerformanceResourceTiming][6]                                  |
| エラー                | [Error][9] またはエラーとして発生したその他の値                |
| Long Task            | [PerformanceLongTaskTiming][10]                                 |

コンテキストオブジェクトの構造の詳細については、[Browser SDK リポジトリ][11]を参照します。

## 例 {#examples}

### 中断されたリクエストの追跡 {#track-aborted-requests}

以下の`beforeSend`設定を使用して、中断されたリクエストを追跡します。追加のコンテキスト属性は、**必ず**`event.context`オブジェクトに格納します。

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
    ...,
    beforeSend: (event, context) => {
        if (event.type === 'resource' && context.isAborted) {
            event.context.aborted = true
        }
        return true
    },
    ...
});
```

以下のタブには、この例の`beforeSend`イベントおよびコンテキストオブジェクトに含まれる情報が表示されています。

{{< tabs >}}
{{% tab "イベント" %}}

```json
{
    "application": {
        "id": "<YOUR_APPLICATION_ID>"
    },
    "date": 1623933472075,
    "service": "shopist-web-ui",
    "session": {
        "type": "user",
        "id": "308f14ac-2a27-4b50-945c-be345778994f",
        "has_replay": true
    },
    "view": {
        "id": "768f0eb9-39c5-4a1f-9c13-476bd08166bb",
        "referrer": "http://localhost:3000/",
        "url": "http://localhost:3000/"
    },
    "resource": {
        "id": "e5d1d3a4-7240-4910-bd0a-af253e06d301",
        "type": "fetch",
        "duration": 2577300000,
        "method": "get",
        "status_code": 200,
        "url": "https://api.shopist.io/products.json",
        "size": 10307,
        "download": {
            "duration": 1800000,
            "start": 2575500000
        },
        "first_byte": {
            "duration": 2574600000,
            "start": 900000
        }
    },
    "type": "resource",
    "context": {
        "browser_test": false,
        "usr.email": "jane@doe.com",
        "usr.id": "f57eg30cc9"
    }
}
```
{{% /tab %}}
{{% tab "コンテキスト" %}}

```json
{
    "isAborted": false,
    "performanceEntry": {
        "name": "https://api.shopist.io/products.json",
        "entryType": "resource",
        "startTime": 230,
        "duration": 2577.300000011921,
        "initiatorType": "fetch",
        "nextHopProtocol": "h2",
        "workerStart": 0,
        "redirectStart": 0,
        "redirectEnd": 0,
        "fetchStart": 230,
        "domainLookupStart": 230,
        "domainLookupEnd": 230,
        "connectStart": 230,
        "connectEnd": 230,
        "secureConnectionStart": 230,
        "requestStart": 230.90000000596046,
        "responseStart": 2805.5,
        "responseEnd": 2807.300000011921,
        "transferSize": 10743,
        "encodedBodySize": 10307,
        "decodedBodySize": 10307,
        "serverTiming": [],
        "workerTiming": []
    },
    "response": {
        "body": (...),
        "bodyUsed": true,
        "headers": Headers {},
        "ok": true,
        "redirected": false,
        "status": 200,
        "statusText": "",
        "type": "basic",
        "url": "https://api.shopist.io/products.json"
    },
    "requestInput": "https://api.shopist.io/products.json",
    "requestInit": {
        "headers": [
            [
                "Content-Type",
                "application/json; charset=utf-8"
            ],
            [
                "x-datadog-origin",
                "rum"
            ],
            [
                "x-datadog-parent-id",
                "595857188965892467"
            ],
            [
                "x-datadog-sampled",
                "1"
            ],
            [
                "x-datadog-sampling-priority",
                "1"
            ],
            [
                "x-datadog-trace-id",
                "796856647783126791"
            ]
        ],
        "method": "get",
        "cache": "no-cache"
    }
}
```
{{% /tab %}}
{{< /tabs >}}

### フロントエンドエラーの破棄 {#discard-a-frontend-error}

以下の`beforeSend`設定を使用して、メッセージに「profile is not defined」が含まれるフロントエンドエラーを破棄します。

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
    ...,
    beforeSend: (event, context) => {
        // discard a RUM error if its message includes 'profile is not defined'
        if (event.type === 'error' && event.error.message.includes('profile is not defined')) {
            return false
        }
    },
    ...
});
```

以下のタブには、この例の`beforeSend`イベントおよびコンテキストオブジェクトに含まれる情報が表示されています。

{{< tabs >}}
{{% tab "イベント" %}}

```json
{
    "application": {
        "id": "75d50c62-8b66-403c-a453-aaa1c44d64bd"
    },
    "date": 1623941859639,
    "service": "shopist-web-ui",
    "session": {
        "type": "user",
        "id": "4203a142-1e3c-41b0-822d-316705d98f19",
        "has_replay": true
    },
    "view": {
        "id": "0a771c95-9bc4-4640-978e-ad28da64da45",
        "referrer": "http://localhost:3000/profile",
        "url": "http://localhost:3000/profile-edit"
    },
    "action": {
        "id": "7b30e681-ce5c-47a8-ac22-6aff8be59744"
    },
    "error": {
        "id": "3c0295b1-da48-4827-93c9-ea06be4aafd9",
        "message": "profile is not defined",
        "source": "source",
        "stack": "ReferenceError: profile is not defined\n  at VueComponent.discardEdit @ http://localhost:3000/_nuxt/pages/profile-edit.js:911:41\n  at invokeWithErrorHandling @ http://localhost:3000/_nuxt/commons.app.js:12167:26\n  at VueComponent.invoker @ http://localhost:3000/_nuxt/commons.app.js:12492:14\n  at invokeWithErrorHandling @ http://localhost:3000/_nuxt/commons.app.js:12167:26\n  at VueComponent.Vue.$emit @ http://localhost:3000/_nuxt/commons.app.js:14196:9\n  at VueComponent.cancelDraft @ http://localhost:3000/_nuxt/pages/profile-edit.js:828:12\n  at invokeWithErrorHandling @ http://localhost:3000/_nuxt/commons.app.js:12167:26\n  at HTMLButtonElement.invoker @ http://localhost:3000/_nuxt/commons.app.js:12492:14\n  at HTMLButtonElement.original._wrapper @ http://localhost:3000/_nuxt/commons.app.js:17221:25",
        "type": "ReferenceError",
        "handling": "unhandled"
    },
    "type": "error",
    "context": {
        "browser_test": false,
        "usr.email": "jane@doe.com",
        "usr.id": "f57eg30cc9"
    }
}
```
{{% /tab %}}
{{% tab "コンテキスト" %}}

```json
{
    "error": {
        "message": "profile is not defined",
        "stack": "ReferenceError: profile is not defined\n  at VueComponent.discardEdit @ http://localhost:3000/_nuxt/pages/profile-edit.js:911:41\n  at invokeWithErrorHandling @ http://localhost:3000/_nuxt/commons.app.js:12167:26\n  at VueComponent.invoker @ http://localhost:3000/_nuxt/commons.app.js:12492:14\n  at invokeWithErrorHandling @ http://localhost:3000/_nuxt/commons.app.js:12167:26\n  at VueComponent.Vue.$emit @ http://localhost:3000/_nuxt/commons.app.js:14196:9\n  at VueComponent.cancelDraft @ http://localhost:3000/_nuxt/pages/profile-edit.js:828:12\n  at invokeWithErrorHandling @ http://localhost:3000/_nuxt/commons.app.js:12167:26\n  at HTMLButtonElement.invoker @ http://localhost:3000/_nuxt/commons.app.js:12492:14\n  at HTMLButtonElement.original._wrapper @ http://localhost:3000/_nuxt/commons.app.js:17221:25"
    }
}
```
{{% /tab %}}
{{< /tabs >}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser#modify-rum-events
[2]: /ja/real_user_monitoring/setup/data_collected/?platform=browser
[3]: https://developer.mozilla.org/en-US/docs/Web/API/Location
[4]: https://developer.mozilla.org/en-US/docs/Web/API/Event
[5]: https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest
[6]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming
[7]: https://developer.mozilla.org/en-US/docs/Web/API/Request
[8]: https://developer.mozilla.org/en-US/docs/Web/API/Response
[9]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error
[10]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceLongTaskTiming
[11]: https://github.com/DataDog/browser-sdk/blob/main/packages/rum-core/src/domainContext.types.ts