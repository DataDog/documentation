---
aliases:
- /ja/continuous_integration/setup_pipelines/custom
- /ja/continuous_integration/pipelines/custom/
further_reading:
- link: /continuous_integration/pipelines
  tag: ドキュメント
  text: パイプラインの実行結果とパフォーマンスの調査
- link: /continuous_integration/guides/pipeline_data_model
  tag: ドキュメント
  text: パイプラインデータモデルと実行タイプの概要
- link: /continuous_integration/troubleshooting/
  tag: ドキュメント
  text: CI 可視性のトラブルシューティング
title: カスタムパイプラインの Datadog への送信
---
## 概要 {#overview}

お使いの CI プロバイダーがサポートされていない場合は、[パブリック API エンドポイント][1] を使用して HTTP 経由でカスタムパイプラインを送信できます。パイプラインの実行がどのようにモデル化されるかについての詳細は、[パイプラインデータモデルと実行タイプ][2] を参照してください。

### 互換性 {#compatibility}

| パイプラインの可視性 | プラットフォーム | 定義 |
|---|---|---|
| [ログ分析][21] | ログ分析 | 関連するログに LLM モデルを使用して、失敗した CI ジョブの根本原因を分析します。|
| ログの相関付け | ログの相関付け | パイプラインとジョブのスパンをログに関連付けます。[ログストレージ](#logs-storage)が必要です。|
| [実行中のパイプライン][15] | 実行中のパイプライン | 実行中のパイプラインの実行状況を表示します。|
| [カスタムタグ][5] [と実行時のメジャー][6] | 実行時のカスタムタグとメジャー | 実行時に [カスタムタグとメジャー][7] を設定します。|
| [手動ステップ][8] | 手動ステップ | 手動でトリガーされたパイプラインを表示します。|
| [パラメータ][9] | パラメータ | パイプラインがトリガーされたときにカスタムパラメータを設定します。|
| [部分的な再試行][10] | 部分的に再試行されたパイプライン | 部分的に再試行されたパイプラインの実行状況を表示します。|
| [パイプラインの失敗理由][11] | パイプラインの失敗理由 | エラーメッセージからパイプラインの失敗理由を特定します。|
| [キュー時間][12] | キュー時間 | パイプラインジョブが処理されるまでキューで待機する時間を確認します。|
| [クリティカルパス上の CI ジョブをフィルタリング][16] | クリティカルパス上の CI ジョブをフィルタリング | クリティカルパス上のジョブでフィルタリングします。|
| [実行時間][17] | 実行時間  | パイプラインがジョブを実行した時間を表示します。|


## CI Visibility の設定 {#configure-ci-visibility}

パイプラインイベントをプログラムで Datadog に送信するには、[`DD_API_KEY`][14] が設定されていることを確認してください。

1. HTTP リクエストのヘッダーを設定します:

   - `DD-API-KEY`: [Datadog API キー][14]。
   - `Content-Type`: `application/json`.

2. cURL コマンドで [パイプライン実行][2] に関する情報を入力し、ペイロード本文を準備します:

   | パラメータ名 | 説明 | 値の例 |
   |---|---|---|
   | 一意の ID | パイプライン実行の UUID です。ID は、部分的な再試行を含め、再試行やパイプライン全体で一意である必要があります。| `b3262537-a573-44eb-b777-4c0f37912b05` |
   | 名前 | パイプラインの名前です。ビルドのすべてのパイプライン実行には、同じ名前を付ける必要があります。| `Documentation Build` |
   | Git リポジトリ | パイプラインをトリガーした Git リポジトリの URL です。| `https://github.com/Datadog/documentation` |
   | コミット作成者 | パイプラインをトリガーしたコミット作成者のメールアドレスです。| `contributor@github.com` |
   | コミット SHA | パイプラインをトリガーしたコミットハッシュです。| `cf852e17dea14008ac83036430843a1c` |
   | ステータス | パイプラインの最終ステータスです。許可される列挙値: `success`、`error`、`canceled`、`skipped`、`blocked`、または `running` です。| `success` |
   | 部分的な再試行 | パイプラインが以前の試行の部分的な再試行であったかどうかを示します。このフィールドにはブール値 (`true` または `false`) が必要です。部分的な再試行とは、元のジョブの一部のみを実行するものです。| `false` |
   | 開始 | パイプラインの実行が開始された時刻 ([キュー時間][12] は含みません)。時刻の形式は RFC3339 である必要があります。 | `2024-08-22T11:36:29-07:00` |
   | 終了 | パイプラインの実行が終了した時刻。時刻の形式は RFC3339 である必要があります。終了時刻は、開始時刻から 1 年を超えた時刻にすることはできません。| `2024-08-22T14:36:00-07:00` |
   | URL | CI プロバイダーの UI でパイプラインを確認するための URL。| `http://your-ci-provider.com/pipeline/{pipeline-id}` |

   例えば、このペイロードは CI パイプラインイベントを Datadog に送信します。

   {{< code-block lang="bash" >}}
   curl -X POST "https://api.datadoghq.com/api/v2/ci/pipeline" \
   -H "Content-Type: application/json" \
   -H "DD-API-KEY: <YOUR_API_KEY>" \
   -d @- << EOF
   {
     "data": {
       "attributes": {
         "provider_name": "<YOUR_CI_PROVIDER>",
         "resource": {
           "level": "pipeline",
           "unique_id": "b3262537-a573-44eb-b777-4c0f37912b05",
           "name": "Documentation Build",
           "git": {
             "repository_url": "https://github.com/Datadog/documentation",
             "author_email": "contributor@github.com",
             "sha": "cf852e17dea14008ac83036430843a1c"
           },
           "status": "success",
           "start": "2024-08-22T11:36:29-07:00",
           "end": "2024-08-22T14:36:00-07:00",
           "partial_retry": false,
           "url": ""
         }
       },
       "type": "cipipeline_resource_request"
     }
   }
   EOF
   {{< /code-block >}}

3. パイプラインイベントを Datadog に送信した後、`stage`、`job`、`step` などの追加のイベントタイプを統合できます。詳細については、[Send Pipeline Event endpoint][1] を参照してください。

## 実行中のパイプライン {#running-pipelines}

`status` が `running` に設定されて送信されたパイプラインイベントは、最終的なパイプラインイベントと同じ `unique_id` を持ちます。実行中のパイプラインは、実行中に情報を追加することで更新できます。実行中のパイプラインは、以下のイベントで構成されます。

1. `status` が `running` に設定された、最初の実行中パイプラインイベント。
2. オプションとして、同じ `unique_id` を持ち、`status` が `running` に設定された、パイプラインに情報を追加して更新する `N` 実行中パイプラインイベント。
3. 同じ `unique_id` を持ち、`running` ステータスを **持たない** 最終パイプラインイベント。

**注**: フィールドが更新された際、最新の値が常に UI に表示されるとは限りません。例えば、最初の実行中パイプラインでタグ `my_tag` が `value1` に設定され、その後 `value2` に更新された場合、UI には `value2` ではなく `value1` が表示されることがあります。実行中のパイプラインは、既存のフィールドを変更するのではなく、フィールドを追加することによってのみ更新することをお勧めします。

## 実行中のジョブ {#running-jobs}

`status` を `running` に設定することで、ジョブの実行中にもジョブイベントを送信できます。実行中のパイプラインと同様に、同じジョブのすべてのイベントは、同じ `id` と `pipeline_unique_id` を共有します。実行中のジョブは、以下のイベントで構成されます。

1. `status` を `running` に設定した、最初の実行中ジョブイベント。
2. 終了ステータス (`success` や `error` など) を持ち、同じ `id` と `pipeline_unique_id` を持つ、最後のジョブイベント。

実行中のジョブイベントには、`end` 時刻は必要ありません。`end` 時刻は、最後のジョブイベントが送信されたときに設定されます。

## ジョブログの管理 {#manage-job-logs}

### ログ分析 {#logs-analysis}

Logs Analysis は、LLM モデルを使用して、CI プロバイダーから送信される関連ログに基づき、ジョブの失敗を根本原因別に分類します。
詳細については、[Logs Analysis guide][21] を参照してください。

Logs Analysis は Datadog でデフォルトで有効になっていますが、以下に説明するように、ジョブログの転送を設定する必要があります。以下の
[CI/CD Optimization Repository settings][22] では、組織または
個々のリポジトリに対して Logs Analysis を有効または無効にできます。

カスタム CI ジョブのログ行を [CI job logs intake API][19] に送信します。送信するパイプラインイベントと
[CI Visibility Pipelines API][1] を通じて送信するジョブイベントに一致する識別子を使用します。各ログオブジェクトには、3つの必須フィールドがあります。

- `message`: ログ行の空ではないテキスト。
- `pipeline_unique_id`: パイプラインイベントの `resource.unique_id` とジョブイベントの
  `resource.pipeline_unique_id`.
- `job_id`: ジョブイベントの `resource.id` と一致する必要があります。

他のすべてのログフィールドはオプションです。指定する場合、`provider_name` はパイプラインイベントの `provider_name` と一致する必要があります。
パイプラインイベントとログ行の両方でこのフィールドが省略されている場合、Datadog は `custom` を使用します。

ジョブの実行中にログ行をバッチで送信するか、ジョブの終了時にバッチを送信します。Datadog は、完了したジョブイベントを送信する前に、
すべてのバッチを送信することを推奨しています。そのイベントを送信した後、Datadog は新しいログ行がない状態が
20 秒続くとジョブログを閉じます。クローズ後に受信した行は、ジョブの [Logs](ログ) タブに表示されない場合があります。

以下のリクエストは、ジョブのログ行を 1 行送信します。この例では US1 サイトを使用していますが、必要に応じて `datadoghq.com` を
ご利用の Datadog サイトに置き換えます。

{{< code-block lang="bash" >}}
curl -X POST "https://http-intake.logs.datadoghq.com/api/v2/cilogs" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: <YOUR_API_KEY>" \
-d @- << EOF
{
  "message": "Running go test ./...",
  "pipeline_unique_id": "b3262537-a573-44eb-b777-4c0f37912b05",
  "job_id": "job-456",
  "provider_name": "<YOUR_CI_PROVIDER>"
}
EOF
{{< /code-block >}}

1 つのリクエストには、1 つのログオブジェクト、または最大 1,000 個のログオブジェクトの配列を含めることができ、非圧縮時のボディサイズは最大 5.1 MiB です。
圧縮、再試行のガイダンス、オプションの属性、ジョブごとの制限については、[Send CI job logs API reference][19] を参照してください。

### Logs Storage {#logs-storage}

[Logs Analysis](#logs-analysis) の説明に従ってジョブログの配信を設定した後、
[CI/CD Optimization Repository settings][22] に移動し、組織または個々のリポジトリに対して Logs Storage を有効にします。
保存されたログは、ジョブの {{< ui >}}Logs{{< /ui >}} タブに表示されます。

Logs Storage は CI Visibility とは別に課金されます。ログの保持期間、除外フィルター、インデックスを設定するには、
[Log Management][20] で設定します。

## Datadog でパイプラインデータを可視化する {#visualize-pipeline-data-in-datadog}

[**CI Pipeline List**][3] ページと [**Executions**][4] ページには、パイプラインが処理対象として受け付けられた後にデータが表示されます。

**CI Pipeline List** ページには、各リポジトリのデフォルトブランチのデータのみが表示されます。詳細については、[Search and Manage CI Pipelines][13] を参照してください。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/api/latest/ci-visibility-pipelines/#send-pipeline-event
[2]: /ja/continuous_integration/guides/pipeline_data_model/
[3]: https://app.datadoghq.com/ci/pipelines
[4]: https://app.datadoghq.com/ci/pipeline-executions
[5]: /ja/glossary/#custom-tag
[6]: /ja/glossary/#custom-measure
[7]: /ja/continuous_integration/pipelines/custom_tags_and_measures/?tab=linux
[8]: /ja/glossary/#manual-step
[9]: /ja/glossary/#parameter
[10]: /ja/glossary/#partial-retry
[11]: /ja/glossary/#pipeline-failure
[12]: /ja/glossary/#queue-time
[13]: /ja/continuous_integration/search/#search-for-pipelines
[14]: https://app.datadoghq.com/organization-settings/api-keys
[15]: /ja/glossary/#running-pipeline
[16]: /ja/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
[17]: /ja/glossary/#pipeline-execution-time
[19]: /ja/api/latest/ci-visibility-logs/send-ci-job-logs/
[20]: /ja/logs/
[21]: /ja/continuous_integration/guides/use_ci_jobs_failure_analysis/
[22]: https://app.datadoghq.com/ci/settings/ci-cd/repositories