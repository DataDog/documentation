---
aliases:
- /ja/llm_observability/guide/experiments_api/
- /ja/llm_observability/improve/experiments/api/
- /ja/llm_observability/experiments/api/
description: Agent Observability Offline Experiments HTTP API を参照します。
title: Offline Experiments API
---
[Python SDK で Agent Observability Offline Experiments を使用する][1]代わりに、Offline Experiments HTTP API を使用してオフライン実験を作成および実行できます。

### Postman クイックスタート {#postman-quickstart}

Datadog では、[Offline Experiments Postman コレクション][2]を [Postman][3] にインポートすることを強く推奨しています。Postman の {{< ui >}}View documentation{{< /ui >}} 機能は、この API をより深く理解するのに役立ちます。

### リクエスト形式 {#request-format}

| フィールド | 型 | 説明 |
| --------- | ---- | ----------- |
| `data`    | [オブジェクト: Data](#object-data) | リクエストボディは、最上位の `data` フィールド内にネストされています。|

**例**: データセットの作成

```json
{
  "data": {
    "type": "datasets",  # request type
    "attributes": {
        "name": "Dataset example",
        "description": "Description example"
    }
  }
}
```

### レスポンス形式 {#response-format}

| フィールド | 型 | 説明 |
| --------- | ---- | ----------- |
| `data`    | [オブジェクト: Data](#object-data) | 実験 API のリクエストボディは、最上位の `data` フィールド内にネストされています。|
| `meta`    | [オブジェクト: Page](#object-page) | ページネーション属性。|

**例**: データセットの取得

```json
{
    "data": [
        {
            "id": "4ac5b6b2-dcdb-40a9-ab29-f98463f73b4z",
            "type": "datasets",
            "attributes": {
                "created_at": "2025-02-19T18:53:03.157337Z",
                "description": "Description example",
                "name": "Dataset example",
                "updated_at": "2025-02-19T18:53:03.157337Z"
            }
        }
    ],
    "meta": {
        "after": ""
    }
}
```

#### オブジェクト: Data {#object-data}

| フィールド | 型 | 説明 |
| --------- | ---- | ----------- |
| `id`    | string | 実験エンティティの ID。<br/>**注**: このレベルで ID フィールド参照を設定します。|
| `type`    | string | オブジェクトが表すリソースの種類を識別します。例: `experiments`、`datasets` など。|
| `attributes` | json | ID を除くリソースのすべてのデータが含まれます。 |

#### オブジェクト: Page {#object-page}

| フィールド | 型 | 説明 |
| ----- | ---- | ----------- |
| `after` | string | 次の結果を取得するために使用するカーソル（存在する場合）。次の結果を取得するには、リクエストに `page[cursor]` クエリパラメータを指定します。|


### Projects API {#projects-api}

**リクエストタイプ**: `projects`

{{% collapse-content title="GET /api/v2/llm-obs/v1/projects" level="h4" expanded=false id="api-projects-get" %}}

作成日でソートされたすべてのプロジェクトを一覧表示します。最も新しく作成されたプロジェクトが最初に表示されます。

**クエリパラメータ**

| パラメータ | 型 | 説明 |
| ---- | ---- | --- |
| `filter[id]` | string | 検索するプロジェクトの ID。|
| `filter[name]` | string | 検索するプロジェクトの名前。|
| `page[cursor]` | string | 前のクエリで提供されたカーソルを使用して結果を一覧表示します。|
| `page[limit]` | int | 結果の数を制限します。|

**レスポンス**

| フィールド | 型 | 説明 |
| ---- | ---- | --- |
| _内 [Data](#object-data)_ | [][Project](#object-project) | プロジェクトのリスト。|

#### オブジェクト: Project {#object-project}

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `id` | UUID | 一意のプロジェクト ID。最上位の `id` フィールド ([Data](#object-data) オブジェクト内) に設定されます。|
| `name` | string | 一意のプロジェクト名。|
| `description` | string | プロジェクトの説明。|
| `created_at` | timestamp | リソースが作成された日時を示すタイムスタンプ。|
| `updated_at` | timestamp | リソースが最後に更新された日時を示すタイムスタンプ。|

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/projects" level="h4" expanded=false id="api-projects-post" %}}

プロジェクトを作成します。同じ名前のプロジェクトが既に存在する場合、API は既存のプロジェクトをそのまま返します。

**リクエスト**

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `name` (_必須_) | string | 一意のプロジェクト名。|
| `description` | string | プロジェクトの説明。|

**レスポンス**

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `id` | UUID | 一意のプロジェクト ID。最上位の `id` フィールド ([Data](#object-data) オブジェクト内) に設定されます。|
| `name` | string | 一意のプロジェクト名。|
| `description` | string | プロジェクトの説明。|
| `created_at` | timestamp | リソースが作成された日時を示すタイムスタンプ。|
| `updated_at` | timestamp | リソースが最後に更新された日時を示すタイムスタンプ。 |

{{% /collapse-content %}}

{{% collapse-content title="PATCH /api/v2/llm-obs/v1/projects/{project_id}" level="h4" expanded=false id="api-projects-patch" %}}

プロジェクトオブジェクトを部分的に更新します。更新するフィールドをペイロードで指定します。

**リクエスト**

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `name` | string | 一意のプロジェクト名。|
| `description` | string | プロジェクトの説明。|

**レスポンス**

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `id` | UUID | 一意のプロジェクト ID。最上位の `id` フィールド ([Data](#object-data) オブジェクト内) に設定されます。|
| `name` | string | 一意のプロジェクト名。|
| `description` | string | プロジェクトの説明。|
| `created_at` | timestamp | リソースが作成された日時を示すタイムスタンプ。|
| `updated_at` | timestamp | リソースが最後に更新された日時を示すタイムスタンプ。 |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/projects/delete" level="h4" expanded=false id="api-projects-delete" %}}

1 つ以上のプロジェクトを削除します。

**リクエスト**

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `project_ids` (_必須_) | []UUID | 削除するプロジェクト ID のリスト。|

**レスポンス**

成功時は空のボディが返されます。

{{% /collapse-content %}}

### Datasets API {#datasets-api}

**リクエストタイプ**: `datasets`

{{% collapse-content title="GET /api/v2/llm-obs/v1/{project_id}/datasets" level="h4" expanded=false id="api-datasets-get" %}}

作成日でソートされた、すべてのデータセットを一覧表示します。最も新しく作成されたデータセットが最初に表示されます。

**クエリパラメータ**

| パラメータ | 型 | 説明 |
| ---- | ---- | --- |
| `filter[name]` | string | 検索対象のデータセット名。|
| `filter[id]` | string | 検索対象のデータセット ID。|
| `page[cursor]` | string | 前のクエリで提供されたカーソルを使用して結果を一覧表示します。|
| `page[limit]` | int | 結果の数を制限します。|

**レスポンス**

| フィールド | 型 | 説明 |
| ---- | ---- | --- |
| _内 [Data](#object-data)_ | [][Dataset](#object-dataset) | データセットのリスト。|

#### オブジェクト: Dataset {#object-dataset}

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `id` | string | 一意のデータセット ID。最上位の `id` フィールド ([Data](#object-data) オブジェクト内) に設定されます。|
| `name` | string | 一意のデータセット名。|
| `description` | string | データセットの説明。|
| `metadata` | json | データセットに関連付けられた任意のキーと値のペアからなるメタデータ。|
| `current_version` | int | データセットの現在のバージョン番号。バージョンは 0 から始まり、レコードが追加または変更されるたびに増加します。|
| `created_at` | timestamp | リソースが作成された日時を示すタイムスタンプ。|
| `updated_at` | timestamp | リソースが最後に更新された日時を示すタイムスタンプ。 |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/{project_id}/datasets" level="h4" expanded=false id="api-datasets-post" %}}

データセットを作成します。同じ名前のデータセットが既に存在する場合、API(アプリケーションプログラミングインターフェース) は既存のデータセットをそのまま返します。

**リクエスト**

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `name` (_必須_) | string | 一意のデータセット名。|
| `description` | string | データセットの説明。|
| `metadata` | json | データセットに関連付けられた任意のキーと値のペアからなるメタデータ。|

**レスポンス**

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `id` | UUID | データセットの一意の ID(識別子)。[Data](#object-data) オブジェクト内の最上位の `id` フィールドに設定します。|
| `name` | string | 一意のデータセット名。|
| `description` | string | データセットの説明。|
| `metadata` | json | データセットに関連付けられた任意のキーと値のペアからなるメタデータ。|
| `current_version` | int | データセットの現在のバージョン番号。新規データセットの場合は 0 から始まります。|
| `created_at` | timestamp | リソースが作成された日時を示すタイムスタンプ。|
| `updated_at` | timestamp | リソースが最後に更新された日時を示すタイムスタンプ。 |

{{% /collapse-content %}}

{{% collapse-content title="GET /api/v2/llm-obs/v1/{project_id}/datasets/{dataset_id}/records" level="h4" expanded=false id="api-datasets-list-records" %}}

すべてのデータセットレコードを作成日順に一覧表示します。最も新しく作成されたレコードが最初に表示されます。

**クエリパラメータ**

| パラメータ | 型 | 説明 |
| ---- | ---- | --- |
| `filter[version]` | int | 指定されたデータセットバージョンの結果を一覧表示します。指定がない場合、デフォルトでデータセットの現在のバージョンになります。バージョン番号は 0 から始まります。 |
| `page[cursor]` | string | 前回のクエリで提供されたカーソルを使用して結果を一覧表示します。|
| `page[limit]` | int | 結果の数を制限します。|

**注記**: 
- `filter[version]`を指定しない場合、すべてのバージョンではなく、**現在のバージョンのみ**のレコードが取得されます。
- 特定の過去のバージョンからレコードを取得するには、`filter[version]=N` を使用します (N はバージョン番号です)。
- バージョン番号は、データセットが作成されたときに 0 から始まります。

**レスポンス**

| フィールド | 型 | 説明 |
| ---- | ---- | --- |
| _[Data](#object-data)_ | [] 内の [Record](#object-record) |  データセットレコードのリスト。|

#### Object: Record {#object-record}

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `id` | string | 一意のレコード ID。 |
| `dataset_id` | string | 一意のデータセット ID。 |
| `input` | any (string, number, Boolean, object, array) | 実験の開始点となるデータ。|
| `expected_output` | any (string, number, Boolean, object, array) | 期待される出力。|
| `metadata` | json | レコードに関連付けられた任意のキーと値のペアからなるメタデータ。|
| `created_at` | timestamp | リソースが作成された日時を示すタイムスタンプ。|
| `updated_at` | timestamp | リソースが最後に更新された日時を示すタイムスタンプ。 |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/{project_id}/datasets/{dataset_id}/records" level="h4" expanded=false id="api-datasets-append-records" %}}

指定されたデータセットにレコードを追加します。

**リクエスト**

| フィールド | 型 | 説明 |
| ---- | ---- | --- |
| `records` (_必須_) | [][RecordReq](#object-recordreq) | 作成するレコードのリスト。|

#### Object: RecordReq {#object-recordreq}

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `id` | string | ユーザーが指定する任意のレコード ID。128 文字以内で、`^[a-zA-Z0-9_\-\.]+$` と一致する必要があります。指定されない場合、システムが自動的に生成します。ID が既存のレコードと一致する場合、その既存のレコードが更新されます (アップサートの動作)。|
| `input` (_必須_) | any (string, number, Boolean, object, array) | 実験の開始点となるデータ。|
| `expected_output` | any (string, number, Boolean, object, array) | 期待される出力。|
| `metadata` | json | レコードに関連付けられた任意のキーと値のペアからなるメタデータ。|

**レスポンス**

| フィールド | 型 | 説明 |
| ---- | ---- | --- |
| `records` | [][Record](#object-record) | 作成されたレコードのリスト。 |

{{% /collapse-content %}}

{{% collapse-content title="PATCH /api/v2/llm-obs/v1/{project_id}/datasets/{dataset_id}" level="h4" expanded=false id="api-datasets-patch" %}}

データセットオブジェクトを部分的に更新します。更新するフィールドをペイロードで指定します。

**リクエスト**

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `name` | string | 一意のデータセット名。|
| `description` | string | データセットの説明。|
| `metadata` | json | データセットに関連付けられた任意のキーと値のペアからなるメタデータ。|

**レスポンス**

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `id` | UUID | データセットの一意の ID。[Data](#object-data) オブジェクト内の最上位の `id` フィールドに設定します。|
| `name` | string | 一意のデータセット名。|
| `description` | string | データセットの説明。|
| `metadata` | json | データセットに関連付けられた任意のキーと値のペアからなるメタデータ。|
| `current_version` | int | データセットの現在のバージョン番号。メタデータのみを更新しても、バージョンは増加しません。|
| `created_at` | timestamp | リソースが作成された日時を示すタイムスタンプ。|
| `updated_at` | timestamp | リソースが最後に更新された日時を示すタイムスタンプ。 |

{{% /collapse-content %}}

{{% collapse-content title="PATCH /api/v2/llm-obs/v1/{project_id}/datasets/{dataset_id}/records" level="h4" expanded=false id="api-datasets-update-records" %}}

1 つ以上のデータセットレコードオブジェクトを部分的に更新します。更新するフィールドをペイロードで指定します。

**リクエスト**

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `records` (_必須_) | [][RecordUpdate](#object-recordupdate) | 更新するレコードのリスト。|

#### Object: RecordUpdate {#object-recordupdate}

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `id` (_必須_) | string | 一意のレコード ID です。 |
| `input` | any (string, number, Boolean, object, array) | 更新された入力です。|
| `expected_output` | any (string, number, Boolean, object, array) | 更新された期待される出力です。|
| `metadata` | json | 更新されたメタデータです。|

**レスポンス**

| フィールド | 型 | 説明 |
| ---- | ---- | --- |
| `records` | [][Record](#object-record) | 更新されたレコードのリスト。 |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/{project_id}/datasets/delete" level="h4" expanded=false id="api-datasets-delete" %}}

1 つ以上のデータセットを削除します。

**リクエスト**

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `dataset_ids` (_必須_) | []UUID | 削除するデータセット ID のリスト。|

**レスポンス**

成功時は空のボディが返されます。

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/{project_id}/datasets/{dataset_id}/records/delete" level="h4" expanded=false id="api-datasets-delete-records" %}}

1 つ以上のデータセットレコードを削除します。

**リクエスト**

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `record_ids` (_必須_) | []string | 削除するレコード ID のリスト。|

**レスポンス**

成功時は空のボディが返されます。

{{% /collapse-content %}}

### オフライン実験 API {#offline-experiments-api}

**リクエストタイプ**: `experiments`

{{% collapse-content title="GET /api/v2/llm-obs/v1/experiments" level="h4" expanded=false id="api-experiments-get" %}}

すべてのオフライン実験を作成日順に一覧表示します。最も新しく作成されたオフライン実験が最初に表示されます。

**クエリパラメータ**

| パラメータ | 型 | 説明 |
| ---- | ---- | --- |
| `filter[project_id]` (データセットが指定されていない場合は_必須_) | string | オフライン実験を取得するプロジェクトの ID。|
| `filter[dataset_id]` | string | オフライン実験を取得するデータセットの ID。|
| `filter[id]` | string | 検索する実験の ID (複数可)。複数のオフライン実験をクエリするには、`?filter[id]=<>&filter[id]=<>` を使用します。|
| `filter[experiment]` | string | 論理実験名（同じパイプラインのすべての実行にわたって設定された共有パイプライン名）でフィルタリングします。`filter[project_id]` および `filter[dataset_id]` と組み合わせて使用します。|
| `filter[metadata]` | json (string) | 指定されたすべてのキーと値のペアを含むメタデータを持つオフライン実験をフィルタリングします。有効な JSON オブジェクト文字列である必要があります (例: `{"commit":"abc123","branch":"main"}`)。`filter[experiment]` および他のフィルターと組み合わせます。|
| `filter[parent_experiment_id]` | string (UUID) | 親 (ベースライン) 実験の ID でオフライン実験をフィルタリングします。指定されたベースラインに対して実行されたすべてのオフライン実験を返します。複数回指定できます: `?filter[parent_experiment_id]=<uuid1>&filter[parent_experiment_id]=<uuid2>`。|
| `page[cursor]` | string | 前のクエリで提供されたカーソルを使用して結果を一覧表示します。|
| `page[limit]` | int | 結果の数を制限します。|

**レスポンス**

| フィールド | 型 | 説明 |
| ---- | ---- | --- |
| _within [Data](#object-data)_ | [][Experiment](#object-experiment) | オフライン実験のリスト。|

#### オブジェクト: Experiment {#object-experiment}

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `id` | UUID | 一意の実験 ID。[Data](#object-data) オブジェクト内の最上位レベルの `id` フィールドに設定されます。|
| `project_id` | string | 一意のプロジェクト ID。 |
| `dataset_id` | string | 一意のデータセット ID。 |
| `name` | string | 一意の実験名。|
| `description` | string | 実験の説明。|
| `metadata` | json | 実験に関連付けられた、任意のキーと値のペアからなるメタデータ。|
| `config` | json | 実験の作成時に使用された構成。|
| `created_at` | timestamp | リソースが作成された日時を表すタイムスタンプ。|
| `updated_at` | timestamp | リソースが最後に更新された日時を表すタイムスタンプ。|
| `aggregate_data` | json | この実験の実行について事前計算された集計メトリクス (評価スコア分布、トークンコスト、エラー率)。利用可能な場合は常に設定されます。|

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/experiments" level="h4" expanded=false id="api-experiments-post" %}}

実験を作成します。同じ名前の実験が既に存在する場合、API は既存の実験をそのまま返します。

**リクエスト**

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `project_id` (_必須_) | string | 一意のプロジェクト ID。|
| `dataset_id` (_必須_) | string | 一意のデータセット ID。 |
| `dataset_version` | int | データセットのバージョン。|
| `name` (_必須_) | string | 一意の実験名。|
| `description` | string | 実験の説明。|
| `ensure_unique` | bool | `true` の場合、競合が発生した際に Datadog が一意の名前を持つ新しい実験を生成します。デフォルトは `true` です。|
| `metadata` | json | 実験に関連付けられた任意のキーと値のメタデータ。|
| `config` | json | 実験の作成時に使用される構成。|

**レスポンス**

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `id` | UUID | 一意の実験 ID。[Data](#object-data) オブジェクト内の最上位レベルの `id` フィールドに設定されます。|
| `project_id` | string | 一意のプロジェクト ID。 |
| `dataset_id` | string | 一意のデータセット ID。 |
| `name` | string | 一意の実験名。|
| `description` | string | 実験の説明。|
| `metadata` | json | 実験に関連付けられた任意のキーと値のメタデータ。|
| `config` | json | 実験の作成時に使用された構成。|
| `created_at` | timestamp | リソースが作成された日時を表すタイムスタンプ。|
| `updated_at` | timestamp | リソースが最後に更新された日時を表すタイムスタンプ。|

{{% /collapse-content %}}

{{% collapse-content title="PATCH /api/v2/llm-obs/v1/experiments/{experiment_id}" level="h4" expanded=false id="api-experiments-patch" %}}

実験オブジェクトを部分的に更新します。更新するフィールドをペイロードで指定します。

**リクエスト**

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `name` | string | 一意の実験名。|
| `description` | string | 実験の説明。|

**レスポンス**

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `id` | UUID | 一意の実験 ID。`id` フィールドを [Data](#object-data) オブジェクトの最上位に設定します。|
| `project_id` | string | 一意のプロジェクト ID。|
| `dataset_id` | string | 一意のデータセット ID。|
| `name` | string | 一意の実験名。|
| `description` | string | 実験の説明。|
| `metadata` | json | 実験に関連付けられた任意のキーと値のメタデータ。|
| `config` | json | 実験の作成時に使用された構成。|
| `created_at` | timestamp | リソースが作成された日時を表すタイムスタンプです。|
| `updated_at` | timestamp | リソースが最後に更新された日時を表すタイムスタンプです。 |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/experiments/delete" level="h4" expanded=false id="api-experiments-delete" %}}

1 つ以上のオフライン実験を削除します。

**リクエスト**

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `experiment_ids` (_必須_) | []UUID | 削除する実験 ID のリスト。|

**レスポンス**

成功時は空のボディが返されます。

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/experiments/{experiment_id}/events" level="h4" expanded=false id="api-experiments-events" %}}

実験のイベント (スパンおよびメトリクス) をプッシュします。

**リクエスト**

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `spans` | [][Span](#object-span) | 実験タスクの実行をキャプチャするスパンのリスト。|
| `metrics` | [][Metric](#object-metric) | スパンに関連付けられた評価メトリクスのリスト。|

#### オブジェクト: Span {#object-span}

| フィールド | 型 | 説明 |
| ---- | ---- | ---- |
| `trace_id` | string | トレース ID。`span_id`の値とは異なる必要があります。|
| `span_id` | string | スパン ID。`trace_id`の値とは異なる必要があります。|
| `project_id` | string | Project ID. |
| `dataset_id` | string | データセット ID。|
| `name` | string | スパン名 (例: タスク名)。|
| `start_ns` | number | ナノ秒単位のスパン開始時刻。|
| `duration` | number | ナノ秒単位のスパンの継続時間。|
| `tags` | []string | スパンに関連付けるタグ (例: モデル)。|
| `status` | string | スパンのステータス (例: `ok`)。|
| `meta.input` | json | スパンに関連付けられた入力ペイロード。|
| `meta.output` | json | スパンに関連付けられた出力ペイロード。|
| `meta.expected_output` | json | スパンの期待される出力。|
| `meta.error` | object | エラーの詳細: `message`、`stack`、`type`。|

#### オブジェクト: Metric {#object-metric}

| フィールド               | 型     | 説明                                              |
|---------------------|----------|----------------------------------------------------------|
| `span_id`           | string   | 関連付けられたスパン ID。                                      |
| `metric_type`       | string   | メトリクスの種類。`score`、`categorical`、`boolean`、`json`のいずれか。|
| `timestamp_ms`      | number   | ミリ秒単位の UNIX タイムスタンプ。                         |
| `label`             | string   | メトリクスのラベル (評価者名)。                          |
| `score_value`       | number   | スコア値 (`metric_type` が `score` の場合)。            |
| `higher_is_better`  | boolean  | 省略可能なスコアの方向 (`metric_type` が `score` の場合)。低い値の方が良い場合は`false`に、高い値の方が良い場合は`true`に設定します。|
| `categorical_value` | string   | カテゴリ値 (`metric_type` が `categorical` の場合)。|
| `boolean_value`     | boolean  | ブール値 (`metric_type` が `boolean` の場合)。        |
| `json_value`        | json     | JSON 値 (`metric_type` が `json` の場合)。              |
| `metadata`          | json     | メトリックに関連付けられた任意のキーと値のペアからなるメタデータ。|
| `metric_source`     | string   | 省略可能なメトリックのソース。次のいずれか: `custom`、`summary` (デフォルトは `custom`)。|
| `error.message`     | string   | 省略可能なメトリックのエラーメッセージ。                  |
| `reasoning`         | string   | 省略可能なメトリックの説明。                    |
| `assessment`        | string   | 省略可能な評価。次のいずれか: `pass`、`fail`。             |
| `tags`              | []string | メトリックに関連付けるタグ。                      |

**レスポンス**

成功時は空のボディ。

{{% /collapse-content %}}

[1]: /ja/llm_observability/guide/offline_experiments
[2]: https://github.com/DataDog/llm-observability/tree/main/experiments
[3]: https://www.postman.com/