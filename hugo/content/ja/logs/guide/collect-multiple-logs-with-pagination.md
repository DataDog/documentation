---
further_reading:
- link: /logs/log_configuration/processors
  tag: ドキュメント
  text: ログの処理方法を確認する
- link: /logs/log_configuration/parsing
  tag: ドキュメント
  text: パースの詳細を確認する
- link: /logs/live_tail/
  tag: ドキュメント
  text: Datadog ライブテール機能
- link: /logs/explorer/
  tag: ドキュメント
  text: ログの探索方法を確認する
- link: /logs/logging_without_limits/
  tag: ドキュメント
  text: 制限なしのログ記録*
title: ページネーションを使用して複数のログを収集する
---
## 概要 {#overview}

[Logs API][1] が 1 回のレスポンスで返す最大ログ数を超えるログリストを取得するには、ページネーションを使用します。最大値は、v1 API の場合は `1000` 件のログ、v2 API の場合は `5000` 件のログです。

適切な API エンドポイントに POST リクエストを送信することで、Datadog サイトからログを取得できます。URL 内の `<DATADOG_SITE>` を実際の Datadog サイトのドメイン (` に置き換えます{{< region-param key="dd_site" >}}`).

{{< tabs >}}

{{% tab "V1 API" %}}

まず、特定のコンテキストのログを取得するためのクエリを作成します。たとえば、設定した期間内の特定のクエリに対しては次のようになります。

```bash
curl -X POST "https://api.<DATADOG_SITE>/api/v1/logs-queries/list" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_CLIENT_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_CLIENT_APP_KEY}" \
-d '{
        "limit": 50,
        "query": "*",
        "sort": "desc",
        "time": {
            "from": "2019-08-06T00:00:00Z",
            "to": "2019-08-07T00:00:00Z"
        }
    }'
```

結果の例:

```json
{
  "logs": ["(...)"],
  "nextLogId": "AAAAAAAAAAAAAAAABBBBBBBBBBBBBBCCCCCCCCCCDDDDDDDDDD",
  "status": "done",
  "requestId": "cDdWYB0tAm1TYHFsQVZ2R05QWm9nQXx5cFM4aExkLVFPNlhZS21RTGxTUGZ3"
}
```

`logs` パラメータはログオブジェクトの配列であり、最大でクエリ内の `limit` パラメータで定義された数と同じ数のログが含まれます。このパラメータはデフォルトで `50` ですが、最大 `1000` まで設定できます。クエリに一致したログの数が `limit` を超える場合、`nextLogId` パラメータは `null` と等しくなりません。

**`nextLogId` パラメータが `null` 以外の値を返す場合、入力したクエリが返されたログだけでなく、それ以上のログに一致したことを示しています**。

ログの次のページを取得するには、前回の呼び出しで返された `nextLogId` の値を `startAt` パラメータに指定して、クエリを再送信します。

```bash
curl -X POST "https://api.<DATADOG_SITE>/api/v1/logs-queries/list" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_CLIENT_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_CLIENT_APP_KEY}" \
-d '{
        "limit": 1000,
        "query": "*",
        "startAt": "AAAAAAAAAAAAAAAABBBBBBBBBBBBBBCCCCCCCCCCDDDDDDDDDD",
        "sort": "desc",
        "time": {
            "from": "2019-08-06T00:00:00Z",
            "to": "2019-08-07T00:00:00Z"
        }
    }'
```

結果は以下の通りです。

```json
{
  "logs": ["(...)"],
  "nextLogId": "EEEEEEEEEEEEEEEEFFFFFFFFFFFFFFGGGGGGGGGGHHHHHHHHHH",
  "status": "done",
  "requestId": "YVhETk5jQy1TQkDFSFjqU3fhQMh5QXx6M2pSUlA1ODhXNk5PT2NOSUVndThR"
}
```

ログのすべてのページを確認するには、前回の呼び出しで返された `nextLogId` の値を `startAt` パラメータに指定して、クエリを再送信し続けます。`nextLogId` が `null` を返すと、クエリに関連付けられたすべてのログページが取得されたことになります。

**注**: ページネーション結果をより細かく制御するには、`time` パラメータに絶対値を指定します。`now` キーワードは使用しません。

{{% /tab %}}

{{% tab "V2 API" %}}
まず、特定のコンテキストのログを取得するためのクエリを作成します。たとえば、設定した期間内の特定のクエリに対しては次のようになります。

```bash
curl -X POST "https://api.<DATADOG_SITE>/api/v2/logs/events/search" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_CLIENT_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_CLIENT_APP_KEY}" \
-d '{
      "filter":
              {
                "from": "2019-08-06T00:00:00Z",
                "to": "2019-08-07T00:00:00Z",
                "query": "@datacenter:us @role:db"
               },
      "page":
              {
                  "limit":50
        }
}'
```
結果の例:

```json
{
  "meta": {
    "page": {
      "after": "eyJhZnRlciI6IkFRQUFBWE4tV0ZVbzZFRGRnZ0FBQUFCQldFNHRWMFpwVG1jelgwRTJURjlaVjBGQlFRIn0"
    }
  },
  "data": [
    {
      "attributes": {"..."},
      "id": "AQAAAXN-WFUo6EDdggAAAABBWE4tV0ZpTmczX0E2TF9ZV0FBQQ",
      "type": "log"
    }
  ],
  "links": {
    "next": "https://api.datadoghq.com/api/v2/logs/events?filter%5Bto%5D=1595552587369&page%5Bcursor%5D=eyJhZnRlciI6IkFRQUFBWE4tV0ZVbzZFRGRnZ0FBQUFCQldFNHRWMFpwVG1jelgwRTJURjlaVjBGQlFRIn0&page%5Blimit%5D=1&filter%5Bfrom%5D=1595552579929"
  }
}
```
`data` パラメータはログオブジェクトの配列であり、最大でクエリ内の `limit` パラメータで定義された数と同じ数のログが含まれます。このパラメータはデフォルトで `10` ですが、最大 `5000` まで設定できます。

ログの次のページを確認するには、前回の呼び出しで返された `after` の値を `cursor` パラメータに指定して、クエリを再送信し続けます。`data` が `null` を返したら、クエリに関連付けられたログの全ページを取得したことになります。

```bash
curl -X POST https://api.<DATADOG_SITE>/api/v2/logs/events/search \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_CLIENT_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_CLIENT_APP_KEY}" \
-d '{
      "filter":
              {
                "from": "2019-08-06T00:00:00Z",
                "to": "2019-08-07T00:00:00Z",
                "query": "@datacenter:us @role:db"
               },
      "page":
              {
                  "cursor": "eyJhZnRlciI6IkFRQUFBWE4tV0ZVbzZFRGRnZ0FBQUFCQldFNHRWMFpwVG1jelgwRTJURjlaVjBGQlFRIn0",
                  "limit": 50
        }
}'
```
結果は以下の通りです。

```json
{
  "meta": {
    "page": {
      "after": "eyJhZnRlciI6IkFRQUFBWE4tV0VsdzZFRGRnUUFBQUFCQldFNHRWMFV5UzJjelgwRTJURjlaY1d0QlFRIn0"
    }
  },
  "data": [
    {
      "attributes": {"..."},
      "id": "AQAAAXN-WElw6EDdgQAAAABBWE4tV0UyS2czX0E2TF9ZcWtBQQ",
      "type": "log"
    }
  ],
  "links": {
    "next": "https://api.datadoghq.com/api/v2/logs/events?filter%5Bto%5D=1595552587369&page%5Bcursor%5D=eyJhZnRlciI6IkFRQUFBWE4tV0VsdzZFRGRnUUFBQUFCQldFNHRWMFV5UzJjelgwRTJURjlaY1d0QlFRIn0&page%5Blimit%5D=10&filter%5Bfrom%5D=1595552579929"
  }
}
```

{{% /tab %}}

{{< /tabs >}}

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

*Logging without Limits は Datadog, Inc. の商標です。

[1]: /ja/api/v1/logs/#get-a-list-of-logs