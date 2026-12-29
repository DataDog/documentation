---
further_reading:
- link: /logs/guide/logs-rbac
  tag: ドキュメント
  text: ログのRBACを設定する方法
- link: account_management/rbac/permissions
  tag: ドキュメント
  text: RBAC 権限の詳細
title: ログのRBAC権限
---
## 概要 {#overview}

[ログの RBAC ロール][1]を作成したら、そのロールに[権限][2]を割り当てるか、ロールから削除します。

{{< tabs >}}
{{% tab "UI" %}}

[Datadog サイトでロールを更新][1]して、ロールに権限を直接割り当てるか、ロールから削除します。


[1]: https://app.datadoghq.com/access/roles

{{% /tab %}}
{{% tab "API" %}}

[Datadog Permission API][1]を使用して、ロールに権限を直接割り当てるか、ロールから削除します。

[1]: /ja/api/v2/roles/
{{% /tab %}}
{{< /tabs >}}

個々の権限に関する詳細は以下を参照してください。

## ログ設定へのアクセス {#log-configuration-access}

### `logs_generate_metrics` {#logs-generate-metrics}

ロールに [Generate Metrics][3] 機能を使用する権限を付与します。

この権限はグローバルであり、新しいメトリクスの作成、および既存のメトリクスの編集や削除を可能にします。

### `logs_write_facets`{#logs-write-facets}

ロールに [Create, Edit, and Delete facets][4] 機能を使用する権限を付与します。

この権限はグローバルであり、新しいファセットの作成、および既存のファセットの編集や削除を可能にします。

### `logs_modify_indexes`{#logs-modify-indexes}

ロールに[ログインデックス][5]を作成および変更する権限を付与します。これには以下が含まれます。

- どのログをインデックスにルーティングするかを決定する[インデックスフィルター][6]の設定。
- インデックスの[ログ保持期間][7]の設定。
- 特定のインデックスに限定して、別のロールに [Logs Read Index Data](#logs_read_index_data) と [Logs Write Exclusion Filters](#logs_write_exclusion_filters) の権限を付与します。

この権限はグローバルであり、新しいインデックスの作成と既存のインデックスの編集の両方を可能にします。

### `logs_write_exclusion_filters`{#logs-write-exclusion-filters}

インデックス内の[除外フィルター][8]を作成または変更する権限をロールに付与します。

この権限は、グローバルに割り当てることも、インデックスのサブセットに制限することもできます。

**インデックスのサブセット**:

{{< tabs >}}
{{% tab "UI" %}}

1. ロールに対するグローバル権限を削除します。
2. [Datadog サイトのインデックスページ][1]でインデックスを編集し、[Grant editing Exclusion Filters of this index to](このインデックスの除外フィルターの編集を許可するロール) フィールドにロールを追加して、この権限をロールに付与します。

[1]: /ja/logs/log_configuration/indexes/
{{% /tab %}}
{{% tab "API" %}}

この設定は UI でのみサポートされています。

{{% /tab %}}
{{< /tabs >}}

### `logs_write_pipelines` {#logs-write-pipelines}

[ログ処理パイプライン][9]を作成および変更する権限をロールに付与します。これには以下が含まれます。

- パイプライン名の設定
- どのログを処理パイプラインに取り込むかを決定するパイプラインフィルターの設定
- パイプラインの並べ替え
- [標準属性][10]または[エイリアスファセット][11]の管理
- パイプライン内のプロセッサ (ネストされたパイプラインを含む) の作成、編集、削除

**注**: 編集が制限されたパイプラインでは、パイプラインの制限リストに記載されたユーザー、チーム、ロールのみが、そのパイプラインとプロセッサを編集できます。[パイプラインの権限][19]セクション（パイプラインページ内）を参照してください。

### `logs_write_archives`{#logs-write-archives}

[ログアーカイブ][12]を作成、編集、または削除する権限を付与します。これには以下が含まれます。

- どのログをアーカイブにルーティングするかを決定するアーカイブフィルターの設定
- アーカイブ名の設定
- アーカイブの並べ替え
- [Logs Read Archives](#logs_read_archives)権限の一部のロールへの制限

この権限はグローバルであり、新しいアーカイブの作成、および既存のアーカイブの編集と削除を可能にします。

### `logs_read_archives`{#logs-read-archives}

アーカイブ構成の詳細にアクセスする権限を付与します。[`logs_archive_search`](#logs_archive_search)または[`logs_write_historical_view`](#logs_write_historical_view)と組み合わせて、この権限は[Archive Search][18]を実行したり、アーカイブから[Rehydration][13]をトリガーしたりする権限も付与します。

この権限は、アーカイブのサブセットにスコープを設定できます。制限のないアーカイブには、`logs_read_archives`権限を持つロールに属するすべてのユーザーがアクセスできます。制限のあるアーカイブには、登録済みのロールのいずれかに属し、そのロールが `logs_read_archives` 権限を持つユーザーのみがアクセスできます。

次の例では、`Guest`を除くすべてのロールが`logs_read_archive`権限を持っていると仮定します。

* Stagingには、`Guest`ロールに**のみ**属するユーザーを除き、すべてのユーザーがアクセスできます。
* Prodには、`Customer Support`に属するすべてのユーザーがアクセスできます。
* Security-Auditには、`Audit & Security`にも属していない限り、`Customer Support`に属するユーザーはアクセスできません。

{{< img src="account_management/rbac/logs_archives_list.png" alt="カスタムロールを作成する" style="width:90%;">}}

{{< tabs >}}
{{% tab "UI" %}}

アーカイブの作成に進むか、アーカイブの編集中にいつでも更新します。

{{< img src="account_management/rbac/logs_archive_restriction.png" alt="カスタムロールを作成する" style="width:90%;">}}

{{% /tab %}}
{{% tab "API" %}}

Logs Archive API を使用して、特定のアーカイブにロールを[割り当て][1]るか、ロールの割り当てを[取り消し][2]ます。


[1]: /ja/api/v2/logs-archives/#grant-role-to-an-archive
[2]: /ja/api/v2/logs-archives/#revoke-role-from-an-archive
{{% /tab %}}
{{< /tabs >}}

### `logs_archive_search` {#logs-archive-search}

[**Search mode**](検索モード) でのみ [Archive Search][18] を実行する権限を付与します。結果はリアルタイムでストリーミングされ、24 時間保持されます。この権限では、[Rehydrate](リハイドレーション) オプションは使用できません。

この権限はグローバルです。ユーザーには、検索する各アーカイブに対する [Logs Read Archives](#logs_read_archives) 権限も必要です。

[**Search & Rehydration**](検索とリハイドレーション) モードも許可するには、[`logs_write_historical_view`](#logs_write_historical_view) を付与します。

### `logs_write_historical_view`{#logs-write-historical-view}

[**Search**](検索) モードと [**Search & Rehydration**] モードの両方で [Archive Search][18] を実行し、[Log Rehydration*][13] (Historical Views) をトリガーする権限を付与します。

この権限はグローバルです。これにより、ユーザーは[Logs Read Archives](#logs_read_archives)権限を持つアーカイブに対してリハイドレーションをトリガーできるようになります。

{{< img src="account_management/rbac/logs_hv_roles_combination.png" alt="履歴ビューの書き込み" style="width:70%;">}}

上記の例では、

* `ADMIN`ロールのメンバーは、Write Historical View (Rehydrate) 権限とそのアーカイブに対する Read Archive 権限を持つため、`Audit Archive` からリハイドレーション**できます**。
* `AUDIT`ロールのメンバーは Write Historical View (Rehydrate) 権限を持たないため、`Audit Archive` からリハイドレーション**できません**。
* `PROD`ロールのメンバーは Read Archive 権限を持たないため、`Audit Archive` からリハイドレーション**できません**。


`Audit Archive`からリハイドレーションされたすべてのログに`team:audit`タグを割り当てる際は、`team:audit`ログの読み取りに制限されている`Audit`ロールメンバーが、リハイドレーションされたコンテンツにのみアクセスできるようにしてください。タグの追加とリハイドレーションの詳細については、[ログアーカイブ設定セクション][12]を参照してください。

`Prod Archive`からリハイドレーションされた`service:ci-cd`ログについては、以下に注意してください。

* [Log Read Index Data](#logs_read_index_data) レガシー権限を使用**しない**場合、`CI-CD` ロールのメンバーはこれらのログにアクセスできます。
* [Log Read Index Data](#logs_read_index_data) レガシー権限を使用**する**場合、作成される履歴ビューは `PROD` と `ADMIN` のロールのメンバーに制限されるため、`CI-CD` ロールのメンバーはこれらのログにアクセスできません。

### 削除済み: `logs_public_config_api` {#removed-logs-public-config-api}

Datadogは`logs_public_config_api`権限を削除しました。

Datadog API を通じてログ設定を表示、作成、変更する権限は、次の 5 つの個別の権限によって制御されます:
* [`logs_generate_metrics`](#logs_generate_metrics)
* [`logs_modify_indexes`](#logs_modify_indexes)
* [`logs_write_archives`](#logs_write_archives)
* [`logs_write_pipelines`](#logs_write_pipelines)
* [`user_access_manage`][14]

## ログデータへのアクセス {#log-data-access}

ログデータのサブセットに対する読み取りアクセスを管理するには、以下の権限を付与します: 

* [Logs Read Data](#logs_read_data) (推奨) は、ログ制限クエリに一致するログへのロールのアクセスを制限することで、よりきめ細かなアクセス制御を提供します。
* [Logs Read Index Data](#logs_read_index_data) は、インデックスごとにインデックス付きログデータへのアクセスを制限する従来の方法です (インデックス付きデータにアクセスするには、引き続きこの権限を有効にする必要があります)。

### `logs_read_data`{#logs-read-data}

ログデータへの読み取りアクセス。権限が付与されると、`logs_read_index_data` や[制限クエリ][15]など、ほかの制限も適用されます。

ロールの権限は累積的に適用されます。ユーザーが複数のロールに属している場合、そのユーザーがアクセスできるデータは、各ロールの権限によってアクセス可能なデータを合わせたものになります。

**例**: 

* ユーザーがログデータの読み取り権限を持つロールと、持たないロールの両方に属している場合、そのユーザーはデータを読み取ることができます。
* ユーザーがあるロールを通じて `service:sandbox` に制限され、別のロールを通じて `env:prod` に制限されている場合、そのユーザーはすべての `env:prod` と `service:sandbox` のログにアクセスできます。

{{< img src="account_management/rbac/logs_rq_roles_combination.png" alt="データ読み取りアクセス" style="width:70%;">}}


{{< tabs >}}
{{% tab "UI" %}}

ユーザーに制限クエリに一致するログだけを表示させるには、[Data Access page][1](データアクセスページ)を使用します: 

1. [制限クエリを作成](#create-a-restriction-query)します。
2. [その制限クエリに 1 つまたは複数のロールを割り当て](#assign-a-role-to-a-restriction-query)ます。
3. [どのロールとユーザーがどの制限クエリに割り当てられているかを確認](#check-restriction-queries)します。

このビューには以下が一覧表示されます。

* **`Restricted Access` セクション**: すべての制限クエリと、それぞれに関連付けられたロール、
* **`Unrestricted Access` セクション**: 追加の制限なしで `log_read_data` 権限を持つすべてのロール、
* **`No Access` セクション**: `log_read_data` 権限を持たないすべてのロール。

## 制限クエリの作成 {#create-a-restriction-query}

クエリフィルターを定義して、新しい制限クエリを作成します。新しいクエリは、ロールが割り当てられていない状態で制限リストに表示されます。

{{< img src="account_management/rbac/logs_rq-create.mp4" alt="制限クエリの作成" video=true style="width:70%;">}}

### 制限クエリへのロールの割り当て {#assign-a-role-to-a-restriction-query}

ロールがどのセクションにあっても、そのロールを選択して対象の制限クエリに割り当てます。

**注**: 1 つのロールに割り当てられる制限クエリは 1 つだけであることに留意してください。つまり、ロールを制限クエリに割り当てると、以前に関連付けられていた制限クエリとの関連付けが解除されます。

{{< img src="account_management/rbac/logs_rq-assign_roles.mp4" alt="制限クエリへのロールの割り当て" video=true style="width:70%;">}}

同様に、[Move](移動) 操作を使用してロールに `Unrestricted Access` を付与するか、逆に `No Access` ロールに変更します。

### 制限クエリの確認 {#check-restriction-queries}

[Data Access page] には最大 50 件の制限クエリと、セクションごとに最大 50 件のロールが表示されます。ページに表示できる数よりも多くのロールや制限クエリがある場合は、フィルターを使用してこのビューの範囲を絞り込みます: 

* 制限クエリフィルターを使用する場合: 

{{< img src="account_management/rbac/logs_rq-filter.png" alt="制限クエリをフィルタリング" style="width:70%;">}}

* ロールフィルターを使用する場合: 

{{< img src="account_management/rbac/logs_rq-view_as_role.png" alt="ロールとして表示" style="width:70%;">}}

* ユーザーフィルターを使用する場合: 複数のロールに属する特定のユーザーが実際にアクセスできる対象を確認するのに便利です。

{{< img src="account_management/rbac/logs_rq-view_as_user.png" alt="ロールとして表示" style="width:70%;">}}

[1]: https://app.datadoghq.com/logs/pipelines/data-access
{{% /tab %}}
{{% tab "API" %}}

[Roles API][1]を使用して、ロールに対するこの権限の付与を取り消すか、権限を付与します。
[制限クエリ][2]を使用して、権限をログデータのサブセットに限定します。

[1]: /ja/api/#roles
[2]: /ja/api/?lang=bash#roles-restriction-queries-for-logs
{{% /tab %}}
{{< /tabs >}}

## レガシー権限 {#legacy-permissions}

これらの権限は、すべてのユーザーに対してデフォルトでグローバルに有効になっているか、以前にアクセス権を付与されたユーザーのみが利用できます（既存の権限が維持されます）。

[Logs Read Data](#logs_read_data) 権限は、これらのレガシー権限に追加されます。例えば、ユーザーがクエリ`service:api`に制限されているとします。

* このユーザーに `audit` と `errors` のインデックスに限定された [Read Index Data](#logs_read_index_data) 権限がある場合、このユーザーが表示できるのは、これらのインデックス内の `service:api` ログのみです。
* このユーザーに [livetail](#logs_live_tail) 権限がある場合、このユーザーは livetail の `service:api` ログのみを表示できます。

{{% collapse-content title="logs_read_index_data" level="h3" expanded=false %}}

ロールに、いくつかのログインデックスに対する読み取りアクセス権を付与します。グローバルに設定することも、ログインデックスのサブセットに限定することもできます。

この権限をインデックスのサブセットに限定するには、まずロールから `logs_read_index_data` と `logs_modify_indexes` の権限を削除します。次に、以下を実行します。

{{< tabs >}}
{{% tab "UI" %}}

[Configuration page][1](設定ページ)で、このロールにインデックスへのアクセス権を付与します。

{{< img src="account_management/rbac/logs_read_index_data.png" alt="特定のロールへのインデックスの読み取りアクセス権の付与" style="width:75%;" >}}


[1]: https://app.datadoghq.com/logs/pipelines/indexes
{{% /tab %}}
{{% tab "API" %}}

* 特定のパイプラインに割り当てるロールの[ロール ID を取得][1]します。
* お使いのリージョンの `logs_write_processors` 権限 API の[権限 ID を取得][2]します。
* 次の呼び出しを使用して、そのロールに権限を付与します。

```bash
curl -X POST \
        https://app.datadoghq.com/api/v2/roles/<ROLE_UUID>/permissions \
        -H "Content-Type: application/json" \
        -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
        -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>" \
        -d '{
                "id": "<PERMISSION_UUID>",
                "type": "permissions"
            }'
```


[1]: /ja/api/v2/roles/#list-roles
[2]: /ja/api/v2/roles/#list-permissions
{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}

{{% collapse-content title="logs_live_tail" level="h3" expanded=false %}}

ロールに[Live Tail][16]機能を使用する権限を付与します。

この権限はグローバルであり、[Log Read Index Data](#logs_read_index_data) 権限に関係なく、livetail へのアクセスを許可します。

{{% /collapse-content %}}

{{% collapse-content title="logs_write_processors" level="h3" expanded=false %}}


この権限を利用できるのは、以前にアクセス権を付与され、その権限が維持されているユーザーのみです。

ロールに、プロセッサおよびネストされたパイプラインを作成、編集、または削除する権限を付与します。

この権限は、グローバルに割り当てることも、パイプラインのサブセットに制限することもできます。

{{< tabs >}}
{{% tab "UI" %}}

特定のパイプラインの`Edit`モーダルでロールを割り当てます。

{{% /tab %}}
{{% tab "API" %}}

1. 特定のパイプラインに割り当てるロールの[ロール ID を取得][1]します。
2. お使いのリージョンの `logs_write_processors` 権限 API の[権限 ID を取得][2]します。
3. 次の呼び出しを使用して、そのロールに権限を付与します。

```sh
curl -X POST \
        https://app.datadoghq.com/api/v2/roles/<ROLE_UUID>/permissions \
        -H "Content-Type: application/json" \
        -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
        -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>" \
        -d '{
                "id": "<PERMISSION_UUID>",
                "type": "permissions"
            }'
```

[1]: /ja/api/v2/roles/#list-roles
[2]: /ja/api/v2/roles/#list-permissions
{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<br>
*Log Rehydration は Datadog, Inc. の商標です。

[1]: /ja/logs/guide/logs-rbac/
[2]: /ja/account_management/rbac/permissions
[3]: /ja/logs/logs_to_metrics/
[4]: /ja/logs/explorer/facets/#overview
[5]: /ja/logs/indexes
[6]: /ja/logs/indexes#indexes-filters
[7]: /ja/logs/indexes#update-log-retention
[8]: /ja/logs/indexes#exclusion-filters
[9]: /ja/logs/log_configuration/pipelines
[10]: /ja/logs/log_configuration/attributes_naming_convention/#standard-attributes
[11]: /ja/logs/explorer/facets/#alias-facets
[12]: /ja/logs/archives
[13]: /ja/logs/archives/rehydrating
[14]: /ja/account_management/rbac/permissions/#access-management
[15]: /ja/api/v2/logs-restriction-queries/
[16]: /ja/logs/explorer/live_tail/
[18]: /ja/logs/explorer/archive_search/
[19]: /ja/logs/log_configuration/pipelines/#pipeline-permissions