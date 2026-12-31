---
description: データベースに接続したり、自分でシステムカタログにクエリしたりすることなく、誰が PostgreSQL データにアクセスできるか、またどのようにそのアクセス権を得たかを確認します。
further_reading:
- link: /database_monitoring/
  tag: ドキュメント
  text: Database Monitoring
- link: /database_monitoring/schema_explorer/
  tag: ドキュメント
  text: Schema Explorer
- link: /account_management/rbac/permissions/
  tag: ドキュメント
  text: ロールベースのアクセス制御
title: Database Monitoring Role Observability
---
{{< callout url="https://app.datadoghq.com/forms/share/e5e882f61f3c52f41b235035f4a9af213cc0605812945c987859a9490d10c1b6" btn_hidden="false" header="[Preview](プレビュー)" >}}
Database Monitoring Role Observability はプレビュー段階です。API は一般提供開始前に変更される可能性があります。
{{< /callout >}}

## 概要 {#overview}

Role Observability を使用すると、データベースに接続したり、自分でシステムカタログにクエリしたりすることなく、誰が PostgreSQL データにアクセスできるか、またどのようにそのアクセス権を得たかを確認できます。`conf.d/postgres.d/conf.yaml` の `collect_roles.enabled` オプション (デフォルトではオフ) で Role Observability を有効にすると、Datadog は 10 分ごとに監視対象の各インスタンスからロールと権限の情報を収集し、実効アクセス権を示すビューにまとめます。Role Observability は、各権限付与の背後にある関係、継承、メンバーシップを明らかにします。

このページでは、以下の方法について説明します。

- 監視対象の PostgreSQL データベースでロールと権限のデータが収集されていることを確認する
- Datadog API または MCP サーバーを介して、ロール、権限、メンバーシップの関係を照会する
- 特定のデータベース、スキーマ、またはテーブルに誰がアクセスできるかを調査する

## 要件 {#requirements}

- A PostgreSQL database monitored by [Database Monitoring][3].
- Datadog Agent バージョン 7.86 以降。
- Agent でロール収集が有効になっていること。`conf.d/postgres.d/conf.yaml` で `collect_roles.enabled: true` を設定し、Agent を再起動します。`collect_roles.enabled` はデフォルトで `false` です。特定のインスタンスからデータが送信されていることを確認するには、`GET /access/status` を呼び出します。詳細については、[API の使用](#using-the-api)を参照します。

## ロールおよびアクセスデータのクエリ {#query-role-and-access-data}

Role Observability のデータは、Datadog API と [Datadog MCP server][2] を通じて利用できます。

Role Observability は、Database Monitoring がそのインスタンスから収集した最新のロールと権限のスナップショットに基づいて、すべての回答を導き出します。Role Observability は収集されたメタデータのみを読み取り、データベースへの接続、ロールとしてのクエリの実行、権限付与の変更は行いません。

### MCP server の使用 {#using-the-mcp-server}

[Datadog MCP server][2] を使用して、誰がデータにアクセスできるか、またその理由をコーディングエージェントに問い合わせます。エージェントへの追加方法については、[Datadog MCP server のセットアップ][4]を参照します。これらのツールは `dbm` ツールセットに含まれます: 

<table style="width: 100%;">
  <thead>
    <tr>
      <th style="width: 50%;">Tool</th>
      <th style="width: 50%;">説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;"><code>list_datadog_database_role_access_instances</code></td>
      <td>ロールと権限のデータを送信しているインスタンスを、各インスタンスの収集状態および対象データベースとともに一覧表示します。インスタンス名を指定しない場合に、エージェントがインスタンス名を検索するために使用します。</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_role_access_status</code></td>
      <td>インスタンスとデータベースについて、ロールおよび権限データが収集済みで利用可能かどうかを確認します。</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>list_datadog_database_roles</code></td>
      <td>インスタンス上のロールと、次のような属性を一覧表示します:  <code>LOGIN</code> および <code>SUPERUSER</code>。エージェントはこれを使用して、ロール名を他のツールが受け取るロール OID に変換します。</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_role</code></td>
      <td>1つのロールの属性、直接メンバーシップ、およびロール設定を取得します。</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_object_access</code></td>
      <td>「誰がこのオブジェクトにアクセスできますか？」という問いに答えます。テーブル、ビュー、シーケンス、関数、スキーマ、またはデータベースに対して、オプションで列単位まで指定可能です。</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_role_access</code></td>
      <td>「このロールは何にアクセスできますか？」という問いに答えます。1つの論理データベース全体で、スキーマ、オブジェクトタイプ、名前、および権限フィルターをオプションで指定できます。</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>explain_datadog_database_access</code></td>
      <td>「なぜこのロールはこのオブジェクトにアクセスできるのですか？」という問いに答えます。そのアクセスを可能にしている権限付与と、それぞれの権限付与に至るメンバーシップ経路を返します。監査のために、代わりに完全な証明グラフを返すこともできます。</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>list_datadog_database_default_privileges</code></td>
      <td>デフォルト権限ルール (<code>ALTER DEFAULT PRIVILEGES</code>)、すなわち将来作成されるオブジェクトに付与される権限を決定するルールを一覧表示します。</td>
    </tr>
  </tbody>
</table>

平易な言葉で質問できます。例：

- 「なぜ `reporting_svc` には `analytics.daily_revenue` に対する `permission denied` が付与されているのですか？」
- 「`orders-db-primary` 上の `analytics.daily_revenue` を読み取れるのは誰で、どのロールを通じてアクセスできますか？」
- 「`bi_readers` グループは実際に読み取り専用ですか？」
- 「`analytics` スキーマに新しく作成されるテーブルにアクセスできるロールはどれですか？」

{{< img src="database_monitoring/database_monitoring_role_observability/role_observability_mcp_example.png" alt="AI エージェントは「bigfoot ロールはこのインスタンスで何にアクセスできますか？どのようにアクセスできますか？」という質問に、Datadog MCP server を使用して回答します。ロールの属性とメンバーシップを要約し、各オブジェクト、権限、アクセス権の付与方法 (ロールの連鎖を通じて継承された order_payment への書き込みアクセス権を含む) を表に一覧表示します。" >}}

### APIの使用 {#using-the-api}

Role Observability API を使用し、定期的なアクセスレビューに向けたスケジュール済みエクスポートなど、スクリプトや自動化からアクセスに関する疑問に答えます。すべてのエンドポイントは`/api/unstable/databases/postgres/`配下の`GET`リクエストであり、`/access/instances`を除くすべてのリクエストには`filter[database_instance]`が必要です。これは、Database Monitoring に表示されるインスタンス名です (`database_instance` タグと同じ値)。利用可能な値を検索するには、`GET /access/instances`を呼び出します。

例えば、テーブルにアクセスできるすべてのロールを一覧表示するには、次のようにします。

```shell
curl -G "{{< region-param key="dd_api" >}}/api/unstable/databases/postgres/objects/access" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>" \
  --data-urlencode "filter[database_instance]=orders-db-primary" \
  --data-urlencode "filter[database]=shop" \
  --data-urlencode "filter[schema]=billing" \
  --data-urlencode "filter[object]=invoices" \
  --data-urlencode "filter[object_type]=table"
```

アプリケーションキーは、[**Database Monitoring Read**][1] 権限を持つユーザーまたはサービスアカウントに属している必要があります。

| エンドポイント | 回答する質問 | 追加要件 |
| -------- | ------- | ------------- |
| `GET /access/instances` | どのインスタンスがロールデータを送信していますか？| なし。オプションで、`filter[search]`を使用して名前で絞り込むことができます。|
| `GET /access/status` | ロールデータは収集され、利用可能になっていますか？| |
| `GET /roles` | どのようなロールが存在しますか？| |
| `GET /roles/{role_oid}` | このロールの属性とメンバーシップは何ですか？| |
| `GET /objects/access` | 誰がこのオブジェクトにアクセスできますか？ | `filter[database]`、`filter[schema]`、`filter[object]`、`filter[object_type]` |
| `GET /roles/{role_oid}/access` | このロールは何にアクセスできますか？| `filter[database]` |
| `GET /access/explain` | なぜこのロールはこのオブジェクトにアクセスできるのですか？| `/objects/access`と同じですが、`filter[role_oid]` |が追加されます。
| `GET /default-privileges` | 新しいオブジェクトにはどの権限が付与されますか？| `filter[database]` |

ほとんどのエンドポイントは `filter[privilege]` や `filter[column]` といったオプションのフィルターも受け付け、`page[size]` および `page[cursor]` でページ分割されます。

各結果には、2つのモードでのアクセス状況が示されます。
- `without_set_role`：ロールが直接、またはメンバーシップを通じて持つアクセス権を示すモード
- `via_set_role`：`SET ROLE` の後にのみ得られるアクセス権を示すモード

各モードは以下のいずれかです。
- `usable`
- `blocked` (権限付与は存在しますが、データベースの `CONNECT` またはスキーマの `USAGE` のチェックに失敗します)
- `unknown` (収集されたデータでは、アクセスできるかどうかを判断できません)
- `not_applicable` (権限はこのオブジェクトタイプには適用されません。例: 関数に対する `INSERT`)

レスポンスには、ロールから権限付与までの代表的なパスも含まれます。

`meta.resolution_status` が `partial` の場合、一部のアクセスを解決できず、`meta.warnings` がその理由を説明します。その場合、結果が空であっても、誰もアクセス権を持っていないとは限りません。`role_data_not_collected` を伴う `404` は、まだデータが収集されていないことを意味するため、`/access/status` を確認します。

## 制限事項 {#limitations}

Role Observability は、誰が PostgreSQL データにアクセスできるかという疑問に答えます。他のエンジン、行フィルタリングポリシー、またはデータの機密性は対象外です。

- **PostgreSQL only.**他のデータベースエンジンは対象外です。
- **スコープは監視対象のデータベースごとです。**各ビューの対象範囲は、Database Monitoring によって監視される単一のデータベースに限られます。インスタンス間でロールや権限を比較するための単一の API 呼び出しはありません。2 つのインスタンスを比較するには、MCP サーバーを使用し、コーディングエージェントにデータの取得と差分の確認を依頼します。
- **データは 10 分ごとに更新されます。**更新サイクルの間に行われたロールおよび権限の変更は、次回の更新まで表示されません。
- **行レベルのセキュリティは表示されません。**`CREATE POLICY`で定義されたポリシーは含まれません。Role Observability は、付与レベルのアクセス権のみを反映します。
- **データの機密性は分類されません。**Role Observability は、データベースオブジェクトへのアクセス権を表示します。それらのオブジェクトに含まれるデータの機密性については記述していません。データ分類ツールと組み合わせて、誰が機密性の高い列やテーブルを読み取ることができるかを特定します。
- **API は変更される可能性があります。**この機能はオープンプレビュー版であるため、一般提供開始までにエンドポイントの構造、パラメータ名、レスポンス形式が変更される可能性があります。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/rbac/permissions/#database-monitoring
[2]: /ja/mcp_server/
[3]: /ja/database_monitoring/
[4]: /ja/mcp_server/setup/