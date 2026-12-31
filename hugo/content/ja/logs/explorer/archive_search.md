---
aliases:
- /ja/logs/log_configuration/archive_search/
description: 再インデックス化なしで、長期アーカイブからログを即座に検索して分析します。
further_reading:
- link: /logs/explorer/
  tag: ドキュメント
  text: Datadog でログを調査する
- link: /logs/log_configuration/archives/
  tag: ドキュメント
  text: Log Archives を構成する
- link: /logs/indexes/
  tag: ドキュメント
  text: ログの保持とインデックス化を管理する
title: Archive Search
---
## 概要 {#overview}

Archive Search では、事前にリハイドレートすることなく、長期オブジェクトストレージアーカイブのログを直接クエリできます。Archive Search を使用すると、**アーカイブされたログに即座にアクセス**することができ、インデックス保持期間を超えた調査、監査、トラブルシューティングが可能です。

Archive Search は、データがスキャンされたときにリアルタイムで結果をストリーミングする点で、リハイドレートとは異なります。バックグラウンドバッチジョブとして実行されるわけではありません。最初の 100,000 件のログは一時的に無料で保持され、スキャン自体の料金しかかからないため、コスト効率が高く、より迅速です。

検索を起動すると、次のようになります。

* ログが専用の結果ページにストリーミングされます。
* 最大 **100,000 件のログ**が **24 時間**保持されます。
* 必要に応じて、検索の前後に**結果をリハイドレート**できます。これにより、結果を長く保持し、Datadog 全体で利用可能にすることができます。

この機能は、次の方法でアーカイブされたログをサポートします。

- [Datadog Log Management アーカイブ][1]
- [Observability Pipelines アーカイブ][2]

### 典型的な使用例 {#typical-use-cases}

Archive Search は、外部アーカイブに保存されているログをクエリする必要がある場合に最適です。
一般的な使用例には次のものがあります。

- **インシデント調査:** インデックス保持期間を超える `transaction_id`、`user_id`、または `session_id` に関連するログを取得します。<br>
  *例: 特定の `user_id` を使用して、インデックス保持期間が 15 日間であっても、3 週間前のログを検索します。*

- **セキュリティ分析:** IP またはユーザーによるログイン試行やその他の活動を調査するために、アーカイブされたログを確認します。<br>
  *例: 過去 12 か月間の特定の IP アドレスからのすべてのログイン試行を取得します。*

- **コンプライアンスおよび監査サポート:** 大量のデータを永続的に再インデックス化することなく、監査のためにアーカイブされた顧客または請求ログにアクセスします。<br>
  *例: 税務監査のために、過去 18 か月間の請求書関連のログ (`customer_id:12345`、`service:billing`) をクエリします。*

## 前提条件 {#prerequisites}

Archive Search を使用する前に

1. 外部アーカイブ (Amazon S3、Azure Storage、または Google Cloud Storage) を構成します。[Log Archives][3] を参照してください。Observability Pipelines については、代わりに [Observability Pipelines アーカイブ][11]を参照してください。
1. アーカイブからの読み取り権限が Datadog に割り当てられていることを確認してください。[クラウド特有の権限](#cloud-specific-permissions)を参照してください。
   * **Amazon S3:** IAM ロールの委任
   * **Azure Storage:** *Storage Blob Data Contributor* ロールを持つ Azure AD
   * **Google Cloud Storage:** *Storage Object Viewer* ロールを持つサービスアカウント

### 権限 {#permissions}

2 つの権限が Archive Search へのアクセスを制御します。どちらもグローバルに適用され、ユーザーは検索する各アーカイブに対して **`logs_read_archives`** 権限も必要です。

| 権限 | [Search] モード | [Search & Rehydration] モード|
|---|---|---|
| **`logs_archive_search`** | ✅ | ❌ |
| **`logs_write_historical_view`** | ✅ | ✅ |

- **`logs_archive_search`**: [**Search**] (検索) モードでのみ Archive Search を実行する権限を付与します。結果はリアルタイムでストリーミングされ、24 時間保持されます。この権限では [**Rehydrate**] (リハイドレート) オプションは使用できません。
- **`logs_write_historical_view`**: [**Search**] モードと [**Search & Rehydration**] モードの両方で Archive Search を実行する権限を付与します。

Archive Search の結果は、Archive Search 機能にアクセスできる組織内のすべてのユーザーに表示されます。ただし、**制限クエリ** (Datadog で構成されたログセキュリティフィルターやデータ制限など) は、結果ページでも引き続き適用され、すべてのユーザーに適用されます。これは、各ユーザーが組織全体の権限とフィルターに基づいて表示を許可されたログのみを確認できることを意味します。

アクセス制御とログセキュリティに関する詳細は、[ログ用に RBAC を設定する方法][6]を参照してください。

## 検索を起動する {#launching-a-search}

1. [{{< ui >}}Logs{{< /ui >}} > {{< ui >}}Archive Search{{< /ui >}} > {{< ui >}}New Search{{< /ui >}}][4] の順に移動します。
2. アーカイブとタイムレンジを選択します。
3. `user_id:abc123` のようなクエリを入力します。
4. (オプション) 検索の名前を変更します。
5. {{< ui >}}Mode{{< /ui >}} の下で、実行する検索の種類を選択します。
   - リアルタイムで結果を取得するには、{{< ui >}}Search{{< /ui >}} を選択します。最大 100,000 件のログが 24 時間保持されます。
   - 完全なプラットフォームアクセスとカスタム保持のために結果をリハイドレートするには、{{< ui >}}Search & Rehydration{{< /ui >}} を選択します。
6. {{< ui >}}Search{{< /ui >}} をクリックします。

ログがリアルタイムで結果ページにストリーミングされます。進行状況バーにスキャンのステータスが表示され、いつでも検索をキャンセルできます。

### 動的パスを使用した Observability Pipelines アーカイブの検索 {#search-observability-pipelines-archives-with-dynamic-paths}

動的パスを使用した Observability Pipelines アーカイブの検索はプレビュー版です。

動的パスを持つ Observability Pipelines の Datadog Archives (Amazon S3、Azure Storage、Google Cloud Storage) 送信先は、`logs/{{team}}/{{service}}/ などがあり、単一のアーカイブに同期されます。これを設定するには、[Observability Pipelines のアーカイブ][11]を参照してください。

{{< img src="observability_pipelines/destinations/datadog_archives_dynamic_prefix.png" alt="[Prefix] (プレフィックス) フィールドが logs/{{team}}/{{service}}/ に設定された Datadog Archives 送信先。" style="width:60%;" >}}

アーカイブを検索するには、パス内の各属性の値を指定します。Archive Search では、アーカイブを選択すると必要な属性が一覧表示されます。例:

```text
@team:payments service:checkout status:error
```

このクエリは `logs/payments/checkout/` 内のログを検索し、`status:error` でフィルタリングします。クエリのプレビューは、必要な属性をすべて追加した後に読み込まれます。

## クエリのプレビュー {#query-preview}

検索を実行すると、Datadog は選択されたアーカイブとタイムレンジから小さなサンプル (最大 1,000 件のログ) をダウンロードします。
このプレビューを使用して、クエリの構文を確認し、ログの構造を調べ、フィルターを調整します。

**注**: プレビューサンプルには、クエリに一致するログが含まれない場合があります。検証と調査のみを目的としています。

## 結果を表示および保持する {#view-and-retain-results}

デフォルトでは、スキャンに対してのみ料金が発生します。最初の 100,000 件のログは一時的に (24 時間) 無料で保存され、Archive Search 結果ページから直接アクセスすることができ、任意のログをクリックしてその詳細とコンテキストを確認できます。24 時間後に結果は自動的に期限切れになります。

より多くのデータを保持したり、他の Datadog 製品でログにアクセスしたりするには、次のいずれかを選択します。

- **起動前にリハイドレートする**:
  100,000 件を超えるログを保持し、カスタム保持期間 (たとえば、7 日、15 日、30 日) を設定し、プラットフォーム全体で結果にすぐにアクセスできます。
- **完了後にリハイドレートする**:
  24 時間のウィンドウ内で、結果をリハイドレートして保持期間を延長し、Log Explorer、Dashboards、Notebooks で利用できるようにすることができます。

結果をリハイドレートする際は、Standard Indexing に保存できます。また、組織で [Flex Logs][10] を使用している場合は、Flex storage に保存することもできます。Flex ストレージを使用するには、検索を開始するとき、または検索完了後に結果をリハイドレートするときに、保持期間として {{< ui >}}30 days (flex){{< /ui >}} を選択します。Flex ストレージにリハイドレートされたログは、Flex Logs インデックスでより長い保持期間が設定されている場合でも、30 日間保持されます。

## 結果を分析する {#analyze-results}

検索の起動後、ログは {{< ui >}}Archive Search Results{{< /ui >}} ページにストリーミングされます。このページから、フィルターを使用して結果を絞り込み、特定のログの詳細を開いて問題を調査することができます。

### 制限事項 {#limitations}

Archive Search はアーカイブされたログへのアクセスを提供しますが、インデックス化されたログと比較して分析機能は限られています。

- **集計や分析なし**: Archive Search 結果に対して直接集計を実行したり、視覚化を作成したり、高度な分析を行ったりすることはできません。
- **結果ページのみ**: Archive Search 結果は専用の結果ページでのみ利用可能で、Datadog プラットフォームの他の部分 (Dashboards、Notebooks、Log Explorer など) からクエリを実行することはできません。

完全な分析とプラットフォーム全体の可視性を有効にするには、検索結果をリハイドレートする必要があります (検索の起動前または完了後の 24 時間のウィンドウ内に行います)。リハイドレートすると、ログがすべての Datadog 製品で利用可能になり、完全な集計、視覚化、および分析機能が提供されます。

## 検索を管理する {#manage-searches}

<!-- {{< img src="path/to/your/image-name-here.png" alt="画像の説明" style="width:100%;" >}} -->

[{{< ui >}}Archive Search list view{{< /ui >}}][5] から、次のことができます。

- **実行中の検索をキャンセルする**: すでに取得されたログは保持されます。
- **検索を複製する**: 効率的な再実行のために同じパラメーターで Archive Search 作成フォームを開きます。

## 検索のパフォーマンスと最適化 {#search-performance-and-optimization}

Archive Search では、選択したタイムレンジ内のアーカイブされたログファイルがスキャンされます。**スキャンボリューム**は、クエリ中に読み取られたファイルの合計サイズを指します。スキャンボリュームが大きいと、検索時間とクラウドのエグレスコストの両方が増大する可能性があります。

次の方法で、パフォーマンスを最適化してコストを削減できます。
* **タイムレンジを狭める:** 検索を可能な限り小さなウィンドウに制限します。
* **スキャン制限を設定する:** `Logs Write Archives` 権限を持つ管理者は、[{{< ui >}}Settings{{< /ui >}}] でアーカイブごとの最大スキャンサイズを設定できます。
* **パーティション属性を使用する:** `service`、`env`、`status` のような低カーディナリティデータの検索を高速化する最も効果的な方法です。Datadog は、クエリに一致しないパーティション全体をスキップします。アーカイブごとに最大 2 つまで設定できます。
* **ルックアップ属性を使用する:** `trace_id` や `user_id` のような高カーディナリティデータの検索を高速化する最も効果的な方法です。アーカイブごとに最大 2 つまで設定できます。
* **zstd 圧縮を使用する:** アーカイブには、デフォルトでは zstd 圧縮が使用されます。gzip と比較してスキャンボリュームとクラウドのエグレスコストが削減されます。アーカイブに gzip を使用している場合は、[Log Archives][9] を参照して zstd に切り替えてください。

**注**: パーティション属性またはルックアップ属性を構成する場合、検索が速くなるのは構成後にアーカイブされたログのみです。この構成前にアーカイブされたログには効果がありません。


### パーティション属性で検索を加速する {#accelerate-searches-with-partition-attributes}

アーカイブに**パーティション属性**を構成して、書き込み時に低カーディナリティフィールドの値でログをグループ化できます。`service`、`source`、`env`、または `status` のような属性を使用してください。

同じパーティションの値を共有するログは、ストレージ内で同じ場所に配置されます。検索時に、Datadog はクエリをパーティションメタデータに対して評価し、一致しないパーティションをスキップすることで、スキャンするデータ量を削減します。

これを設定するには、[Log Archives][8] のドキュメントを参照してください。

### ルックアップ属性で検索を加速する {#accelerate-searches-with-lookup-attributes}

アーカイブに**ルックアップ属性**を構成して、ストレージバケット内の無関係なデータブロックをスキップできます。たとえば、`trace_id` または `user_id` を構成すると、スキャンされるデータの量が大幅に減少し、クラウドプロバイダーのエグレス料金が少なくなります。

これを設定するには、[Log Archives][7] のドキュメントを参照してください。

### パーティション属性とルックアップ属性の違い {#partition-vs-lookup-attributes}

| | パーティション | ルックアップ |
|---|---|---|
| カーディナリティ | 低 (数十から数百) | 高 (数百万) |
| 典型的な属性 | `service`、`source`、`env`、`status` | `trace_id`、`container_id`、`user_id`、`transaction_id` |
| どのように役立つか | スキャン対象からパーティション全体を除外できる | 個々のログエントリを特定できる |
| 最適な用途 | 環境/サービスによる広範なフィルタリング | 特定の識別子に対するアドホック調査 |

最大の検索パフォーマンスを得るために、両方を組み合わせて使用します。パーティション属性は検索スコープを関連するデータセグメントに絞り込み、ルックアップ属性はそれらのセグメント内の特定のログを瞬時に見つけることができます。

### 結果のリハイドレートのためのデフォルトの制限 {#default-limit-for-rehydration-of-results}

`Logs Write Archives` 権限を持つ管理者は、チーム間での {{< ui >}}Archive Search{{< /ui >}} の効率的な使用を確保するためにデフォルトの制御を構成できます。[{{< ui >}}Settings{{< /ui >}}] をクリックして、以下を構成します。

- {{< ui >}}Default Rehydration volume limit{{< /ui >}}: {{< ui >}}Search & Rehydration{{< /ui >}} モードで Archive Search ごとにリハイドレートできるログのデフォルト数 (百万単位) を定義します。制限に達した場合、Archive Search は自動的に停止しますが、すでにリハイドレートされたログには引き続きアクセスできます。管理者は、Archive Search の作成中にこの制限をオーバーライドすることも許可できます。

- {{< ui >}}Rehydration retention periods{{< /ui >}}: 結果をリハイドレートする際に利用可能な保持期間を選択します。選択された期間 (たとえば、3、7、15、30、45、60、90、または 180 日) のみが、Datadog でログを検索可能な期間を選択する際のドロップダウンメニューに表示されます。組織で Flex Logs を使用している場合は、{{< ui >}}30 days (flex){{< /ui >}} オプションを利用できるかどうかも選択できます。

[{{< ui >}}Search & Rehydration{{< /ui >}}] モードでの Archive Search がボリューム制限に達すると、ステータスが {{< ui >}}Limit reached{{< /ui >}} (制限に到達) に変わり、クエリとタイムレンジに一致するすべてのログがリハイドレートされたわけではないことを示します。残りのログをリハイドレートするには、ボリューム制限を引き上げるか、クエリまたはタイムレンジを絞り込んで、新しい Archive Search を実行します。

## クラウド特有の権限 {#cloud-specific-permissions}

Datadog は、アーカイブからコンテンツを検索するためにアーカイブを読み取る権限を必要とします。この権限はいつでも変更できます。

{{< tabs >}}
{{% tab "Amazon S3" %}}

ログイベントをアーカイブからリハイドレートするために、Datadog は [AWS インテグレーション][1]で構成する AWS アカウントの IAM ロールを使用します。このロールをまだ作成していない場合は、[こちらの手順に従って作成してください][2]。このロールに対してアーカイブからのログイベントのリハイドレートを許可するには、下記のアクセス許可ステートメントを IAM ポリシーに追加する必要があります。バケット名を編集し、必要であればログアーカイブへのパスを指定してください。

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DatadogUploadAndRehydrateLogArchives",
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject"],
      "Resource": [
        "arn:aws:s3:::<MY_BUCKET_NAME_1_/_MY_OPTIONAL_BUCKET_PATH_1>/*",
        "arn:aws:s3:::<MY_BUCKET_NAME_2_/_MY_OPTIONAL_BUCKET_PATH_2>/*"
      ]
    },
    {
      "Sid": "DatadogRehydrateLogArchivesListBucket",
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": [
        "arn:aws:s3:::<MY_BUCKET_NAME_1>",
        "arn:aws:s3:::<MY_BUCKET_NAME_2>"
      ]
    }
  ]
}
```

### ロールの委任を S3 アーカイブに追加する {#adding-role-delegation-to-s3-archives}

Datadog では、ロールの委任を使用してアクセスを許可するように構成されたアーカイブからの検索のみをサポートしています。Datadog IAM ロールに先ほどの IAM ポリシーを含めた後で、[アーカイブコンフィギュレーションのページ][3]にある各アーカイブが、AWS アカウントとロールの正しい組み合わせで構成されていることを確認してください。

[1]: https://app.datadoghq.com/account/settings#integrations/amazon-web-services
[2]: /ja/integrations/amazon-web-services/#aws-iam-permissions
[3]: https://app.datadoghq.com/logs/pipelines/archives
{{% /tab %}}

{{% tab "Azure Storage" %}}

Datadog は、アーカイブのストレージアカウントのスコープを持つ Storage Blob Data Contributor ロールが割り当てられた Azure AD グループを使用して、ログイベントを検索します。このロールを Datadog のサービスアカウントに付与するには、ストレージアカウントの [Access Control (IAM)] (アクセス制御) ページで、[Storage Blob Data Contributor ロールを Datadog インテグレーションアプリに割り当て][1]ます。

[1]: /ja/logs/archives/?tab=azurestorage#create-and-configure-a-storage-bucket
{{% /tab %}}

{{% tab "Google Cloud Storage" %}}

アーカイブからログイベントを検索するために、Datadog は Storage Object Viewer ロールが割り当てられたサービスアカウントを使用します。このロールを Datadog のサービスアカウントに付与するには、[Google Cloud IAM 管理者ページ][1]でサービスアカウントの権限を編集し、ロールを 1 つ追加してから [{{< ui >}}Storage{{< /ui >}}] > [{{< ui >}}Storage Object Viewer{{< /ui >}}] の順に選択します。

[1]: https://console.cloud.google.com/iam-admin/iam
{{% /tab %}}
{{< /tabs >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/logs/log_configuration/archives/?tab=awss3
[2]: /ja/observability_pipelines/destinations/datadog_archives/?tab=docker
[3]: /ja/logs/log_configuration/archives/?tab=awss3
[4]: https://app.datadoghq.com/logs/archive-search/new
[5]: https://app.datadoghq.com/logs/archive-search/
[6]: /ja/logs/guide/logs-rbac/?tab=ui#restrict-access-to-logs
[7]: /ja/logs/log_configuration/archives/?tab=awss3#archive-lookup-attribute
[8]: /ja/logs/log_configuration/archives/?tab=awss3#archive-partition-attribute
[9]: /ja/logs/log_configuration/archives/?tab=awss3#compression
[10]: /ja/logs/log_configuration/flex_logs/
[11]: /ja/logs/log_configuration/archives/#observability-pipelines-archives