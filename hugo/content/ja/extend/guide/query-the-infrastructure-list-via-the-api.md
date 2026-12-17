---
aliases:
- /ja/developers/faq/query-the-infrastructure-list-via-the-api
- /ja/developers/guide/query-the-infrastructure-list-via-the-api/
title: API を使用したインフラストラクチャリストのクエリ
---
Datadog の上級ユーザーであれば、[API][1] を使用して、[インフラストラクチャリスト][2] や [ホストマップ][3] で確認できるようなインフラストラクチャに関する一般的なデータをクエリすることもできます。これは、[api/v1/hosts][4] エンドポイントへの API GET リクエストで行うことができます。

## 例 {#examples}

たとえば、`env:prod` タグと `role:elasticsearch` タグの両方が付いたすべてのホストについて一般的なデータをクエリする場合は、完全一致を指定するために `tag:` プレフィックスを使用します。Python の `requests` ライブラリを使用して、次の API 呼び出しを行うことができます。

```python
import requests
s = requests.session()
s.params = {
  'api_key': '<DATADOG_API_KEY>',
  'application_key': '<YOUR_APPLICATION_KEY>',
  'filter': 'tag:env:prod,tag:role:elasticsearch'
}
infra_link = 'https://app.datadoghq.com/api/v1/hosts'
infra_content = s.request(
  method='GET', url=infra_link, params=s.params
).json()
```

インフラストラクチャ内のすべてのホストを反復処理するには、以下を使用します。

```python
import requests
def iterate_all_hosts():
  s = requests.session()
  s.params = {
    'api_key': '<DATADOG_API_KEY>',
    'application_key': '<YOUR_APPLICATION_KEY>',
    'include_muted_hosts_data': False,
    'include_hosts_metadata': False,
    'start': 0
  }
  infra_link = 'https://app.datadoghq.com/api/v1/hosts?count=1000'
  while True:
    response = s.request(method='GET', url=infra_link, params=s.params).json()
    for host in response['host_list']:
        yield host
    if response['total_returned'] == 0:
        return
    s.params['start'] += response['total_returned']

for host in iterate_all_hosts():
    print(host['host_name'])
```

## フィルタ構文 {#filter-syntax}

`filter` パラメータは、スペースまたはカンマで区切られた 1 つ以上の条件を受け取ります。ホストはすべての条件に一致する必要があります。

| 条件 | 一致する対象 | 例 |
|---|---|---|
| `<text>` |  ホスト名、エイリアス、タグ、アプリ、およびエージェントメタデータに対する部分一致(大文字と小文字を区別しない)。3 文字未満のテキストは、そのテキストと完全に一致するフィールドのみに一致します。| `web-prod` |
| `tag:<key>:<value>` | そのタグを完全一致で持つホスト | `tag:env:prod` |
| `field:apps:<app>` | そのアプリを実行しているホスト | `field:apps:nginx` |
| `field:metadata_platform:<value>` | そのプラットフォームを使用しているホスト同じ構文は `metadata_agent_version`、`metadata_machine`、`metadata_processor` にも使用できます (例: `field:metadata_machine:<value>`)。| `field:metadata_platform:linux` |
| `exists:tag:<key>` | そのキーを持つタグがあるホスト | `exists:tag:team` |
| `exists:field:<field>` | そのフィールドの値が空ではないホスト | `exists:field:metadata_platform` |
| `!<term>` | その条件に一致するホストを除外する | `!tag:env:staging` |

フィルタは、`AND`、`OR`、`NOT` のキーワード、または `*` のワイルドカードをサポートしていません。単一のホストを検索するには、完全なホスト名でフィルタリングし、応答内の `name`、`host_name`、および `aliases` を確認します。一致するものがない検索では、`404` ではなく空の `host_list` が返されます。

[1]: /ja/api/
[2]: https://app.datadoghq.com/infrastructure
[3]: https://app.datadoghq.com/infrastructure/map
[4]: https://docs.datadoghq.com/ja/api/v1/hosts/